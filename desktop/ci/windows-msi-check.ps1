$ErrorActionPreference = 'Stop'
$commandTimeoutSeconds = 180
$appCheckTimeoutSeconds = 180

function Show-LogTail {
  param([string]$Path, [int]$Lines = 60)
  if ($Path -and (Test-Path -LiteralPath $Path)) {
    Write-Host "--- Last $Lines lines of $Path ---"
    Get-Content -LiteralPath $Path -Tail $Lines -ErrorAction SilentlyContinue | ForEach-Object { Write-Host $_ }
    Write-Host '--- End of log ---'
  }
}

function Invoke-TimedCommand {
  param(
    [Parameter(Mandatory = $true)][string]$Name,
    [Parameter(Mandatory = $true)][string]$FilePath,
    [Parameter(Mandatory = $true)][string[]]$ArgumentList,
    [Parameter(Mandatory = $true)][int]$TimeoutSeconds,
    [string]$LogPath = ''
  )
  $safeName = ($Name -replace '[^A-Za-z0-9.-]', '-')
  $stdoutPath = Join-Path $logDir "$safeName.stdout.log"
  $stderrPath = Join-Path $logDir "$safeName.stderr.log"
  Remove-Item -LiteralPath $stdoutPath, $stderrPath -Force -ErrorAction SilentlyContinue
  Write-Host ("START: {0} at {1:HH:mm:ss} (timeout {2}s)" -f $Name, (Get-Date), $TimeoutSeconds)
  $clock = [System.Diagnostics.Stopwatch]::StartNew()
  $process = Start-Process -FilePath $FilePath -ArgumentList $ArgumentList -RedirectStandardOutput $stdoutPath -RedirectStandardError $stderrPath -PassThru
  $deadline = [DateTime]::UtcNow.AddSeconds($TimeoutSeconds)
  $lastReport = [DateTime]::UtcNow
  while (-not $process.HasExited) {
    if ([DateTime]::UtcNow -ge $deadline) {
      Write-Host ("TIMEOUT: {0} still running after {1:n1}s. Stopping process {2}." -f $Name, $clock.Elapsed.TotalSeconds, $process.Id)
      $killer = Start-Process -FilePath "$env:SystemRoot\System32\taskkill.exe" -ArgumentList @('/PID', $process.Id, '/T', '/F') -RedirectStandardOutput (Join-Path $logDir "$safeName.taskkill.out.log") -RedirectStandardError (Join-Path $logDir "$safeName.taskkill.err.log") -PassThru
      $killDeadline = [DateTime]::UtcNow.AddSeconds(10)
      while (-not $killer.HasExited -and [DateTime]::UtcNow -lt $killDeadline) {
        Start-Sleep -Milliseconds 200
      }
      if (-not $killer.HasExited) { Write-Host "WARN: taskkill is still running for $Name." }
      Show-LogTail -Path $stdoutPath -Lines 80
      Show-LogTail -Path $stderrPath -Lines 80
      Show-LogTail -Path $LogPath -Lines 80
      throw "$Name timed out after $TimeoutSeconds seconds."
    }
    if (([DateTime]::UtcNow - $lastReport).TotalSeconds -ge 15) {
      Write-Host ("WAIT: {0} still running after {1:n1}s" -f $Name, $clock.Elapsed.TotalSeconds)
      $lastReport = [DateTime]::UtcNow
    }
    Start-Sleep -Milliseconds 500
  }
  $clock.Stop()
  $process.Refresh()
  $exitCode = $process.ExitCode
  Write-Host ("DONE: {0} exit={1} elapsed={2:n1}s" -f $Name, $exitCode, $clock.Elapsed.TotalSeconds)
  Show-LogTail -Path $stdoutPath -Lines 40
  if ($exitCode -ne 0) {
    Show-LogTail -Path $stderrPath -Lines 60
    Show-LogTail -Path $LogPath -Lines 60
  }
  return $exitCode
}

Write-Host 'STEP 1/8: Check the built MSI and prepare test folders.'
$msi = Get-ChildItem desktop/dist -Filter '*-win-x64.msi' | Select-Object -First 1
if (-not $msi) { throw 'The Windows MSI was not built.' }
$msiCopy = Join-Path $env:RUNNER_TEMP 'lk-12.5.0-win-x64.msi'
Copy-Item -LiteralPath $msi.FullName -Destination $msiCopy -Force
$logDir = Join-Path $env:RUNNER_TEMP 'lk-msi-logs'
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$msiInstall = Join-Path $env:RUNNER_TEMP 'lk-msi-installed'
if (Test-Path $msiInstall) { Remove-Item $msiInstall -Recurse -Force }
$desktopLink = Join-Path ([Environment]::GetFolderPath('Desktop')) 'Chezburber and the Lost Keys.lnk'
$startLink = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\Chezburber and the Lost Keys.lnk'
$node = (Get-Command node).Source
$msiexec = Join-Path $env:SystemRoot 'System32\msiexec.exe'

Write-Host 'STEP 2/8: Install the MSI silently.'
$installLog = Join-Path $logDir 'msi-install.log'
$installExit = Invoke-TimedCommand -Name 'MSI silent install' -FilePath $msiexec -ArgumentList @('/i', $msiCopy, '/qn', '/norestart', "APPLICATIONFOLDER=$msiInstall", '/l*v', $installLog) -TimeoutSeconds $commandTimeoutSeconds -LogPath $installLog
if ($installExit -ne 0) { throw "The MSI install exited with code $installExit." }

Write-Host 'STEP 3/8: Check installed files, shortcuts and the packaged app.'
$exe = Join-Path $msiInstall 'Chezburber and the Lost Keys.exe'
if (-not (Test-Path $exe)) { throw 'The MSI game exe was not found.' }
if (-not (Test-Path $desktopLink)) { throw "MSI desktop shortcut missing: $msiInstall" }
if (-not (Test-Path $startLink)) { throw "MSI Start menu shortcut missing: $startLink" }
$appExit = Invoke-TimedCommand -Name 'MSI app check' -FilePath $node -ArgumentList @('desktop/app-check.cjs', "`"$exe`"") -TimeoutSeconds $appCheckTimeoutSeconds
if ($appExit -ne 0) { throw "The MSI app check exited with code $appExit." }
$saveDir = Join-Path $env:APPDATA 'Chezburber'
$saveMarker = Join-Path $saveDir 'msi-save-check.txt'
New-Item -ItemType Directory -Force -Path $saveDir | Out-Null
Set-Content -LiteralPath $saveMarker -Value 'keep player saves' -Encoding ascii

Write-Host 'STEP 4/8: Uninstall the MSI silently.'
$uninstallLog = Join-Path $logDir 'msi-uninstall.log'
$uninstallExit = Invoke-TimedCommand -Name 'MSI silent uninstall' -FilePath $msiexec -ArgumentList @('/x', $msiCopy, '/qn', '/norestart', '/l*v', $uninstallLog) -TimeoutSeconds $commandTimeoutSeconds -LogPath $uninstallLog
if ($uninstallExit -ne 0) { throw "The MSI uninstall exited with code $uninstallExit." }

Write-Host 'STEP 5/8: Check uninstall cleanup and save retention.'
Start-Sleep -Seconds 2
if (Test-Path $msiInstall) { throw 'The MSI install folder still exists after uninstall.' }
if (Test-Path $desktopLink) { throw 'The MSI desktop shortcut still exists after uninstall.' }
if (Test-Path $startLink) { throw 'The MSI Start menu shortcut still exists after uninstall.' }
if (-not (Test-Path $saveMarker)) { throw 'The MSI uninstall removed the player save folder.' }

Write-Host 'STEP 6/8: Run a blocked MSI install to test rollback.'
# Failed MSI install rollback: a file blocks the locales directory, so
# Windows Installer fails during file copy and rolls the install back.
$rollbackDir = Join-Path $env:RUNNER_TEMP 'lk-msi-rollback'
if (Test-Path $rollbackDir) { Remove-Item $rollbackDir -Recurse -Force }
New-Item -ItemType Directory -Force -Path $rollbackDir | Out-Null
$blocker = Join-Path $rollbackDir 'locales'
Set-Content -LiteralPath $blocker -Value 'blocker' -Encoding ascii
$rollbackLog = Join-Path $logDir 'msi-rollback.log'
$rollbackExit = Invoke-TimedCommand -Name 'MSI rollback install' -FilePath $msiexec -ArgumentList @('/i', $msiCopy, '/qn', '/norestart', "APPLICATIONFOLDER=$rollbackDir", '/l*v', $rollbackLog) -TimeoutSeconds $commandTimeoutSeconds -LogPath $rollbackLog
if ($rollbackExit -eq 0) { throw 'The MSI rollback test install unexpectedly succeeded.' }

Write-Host 'STEP 7/8: Check rollback cleanup and the rollback log.'
if (-not (Test-Path $blocker)) { throw 'The MSI rollback test blocker file was removed.' }
if (Test-Path (Join-Path $rollbackDir 'Chezburber and the Lost Keys.exe')) { throw 'The failed MSI install left the game exe behind.' }
if (Test-Path (Join-Path $rollbackDir 'resources')) { throw 'The failed MSI install left the resources folder behind.' }
if (Test-Path $desktopLink) { throw 'The failed MSI install left the desktop shortcut behind.' }
if (Test-Path $startLink) { throw 'The failed MSI install left the Start menu shortcut behind.' }
if (-not (Select-String -LiteralPath $rollbackLog -Pattern 'Rolling back' -Quiet)) {
  Show-LogTail -Path $rollbackLog -Lines 80
  throw 'The MSI rollback log does not show a rollback.'
}

Write-Host 'STEP 8/8: Check Add/Remove Programs is clean.'
$arp = @()
foreach ($root in @(
  'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*',
  'HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*',
  'HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*'
)) {
  $arp += @(Get-ItemProperty -Path $root -ErrorAction SilentlyContinue | Where-Object { $_.DisplayName -like 'Chezburber and the Lost Keys*' })
}
if ($arp.Count -ne 0) {
  throw "The failed MSI install left Add/Remove Programs entries: $($arp.DisplayName -join ', ')"
}
Write-Host 'Pass: MSI silent install, shortcuts, app check, uninstall, save marker retention, failed-install rollback and cleanup'
