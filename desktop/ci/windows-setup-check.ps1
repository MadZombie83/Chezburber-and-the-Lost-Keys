$ErrorActionPreference = 'Stop'
$setup = Get-ChildItem desktop/dist -Filter '*-setup.exe' | Select-Object -First 1
if (-not $setup) { throw 'The Windows setup was not built.' }
$testSetup = Get-ChildItem desktop/dist-test -Filter '*-setup.exe' | Select-Object -First 1
if (-not $testSetup) { throw 'The forced-failure setup was not built.' }
$install = Join-Path $env:RUNNER_TEMP 'lk-installed'
if (Test-Path $install) { Remove-Item $install -Recurse -Force }
$desktopLink = Join-Path ([Environment]::GetFolderPath('Desktop')) 'Chezburber and the Lost Keys.lnk'
$startLink = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\Chezburber and the Lost Keys.lnk'
$backup = "$install.lk-rollback"
$failed = "$install.lk-failed"

$p = Start-Process -FilePath $setup.FullName -ArgumentList '/S', "/D=$install" -Wait -PassThru
if ($p.ExitCode -ne 0) { throw "The setup exited with code $($p.ExitCode)." }
$exe = Join-Path $install 'Chezburber and the Lost Keys.exe'
if (-not (Test-Path $exe)) { throw 'The installed game exe was not found.' }
if (-not (Test-Path $desktopLink)) { throw "Desktop shortcut missing: $desktopLink" }
if (-not (Test-Path $startLink)) { throw "Start menu shortcut missing: $startLink" }
if (Test-Path $backup) { throw 'The setup left a rollback backup after a fresh install.' }
node desktop/app-check.cjs $exe

# A failed upgrade must restore the previous files, shortcuts and uninstall entry.
$marker = Join-Path $install 'lk-old-version-marker.txt'
Set-Content -LiteralPath $marker -Value 'old version' -Encoding ascii
$oldExeHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $exe).Hash
$r = Start-Process -FilePath $testSetup.FullName -ArgumentList '/S' -Wait -PassThru
if ($r.ExitCode -eq 0) { throw 'The forced-failure setup unexpectedly succeeded.' }
if (-not (Test-Path $exe)) { throw 'The failed upgrade did not restore the old game exe.' }
if (-not (Test-Path $marker)) { throw 'The failed upgrade did not restore the old installation files.' }
if ((Get-FileHash -Algorithm SHA256 -LiteralPath $exe).Hash -ne $oldExeHash) {
  throw 'The failed upgrade changed the restored game exe.'
}
if (-not (Test-Path $desktopLink)) { throw 'The failed upgrade did not restore the desktop shortcut.' }
if (-not (Test-Path $startLink)) { throw 'The failed upgrade did not restore the Start menu shortcut.' }
if (Test-Path $backup) { throw 'The failed upgrade left the rollback backup folder behind.' }
if (Test-Path $failed) { throw 'The failed upgrade left a partial install folder behind.' }
$arp = @()
foreach ($root in @(
  'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*',
  'HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*',
  'HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*'
)) {
  $arp += @(Get-ItemProperty -Path $root -ErrorAction SilentlyContinue | Where-Object { $_.DisplayName -like 'Chezburber and the Lost Keys*' })
}
$oldEntry = @($arp | Where-Object {
  $_.DisplayName -like 'Chezburber and the Lost Keys*' -and
  $_.DisplayVersion -eq '12.5.0' -and
  $_.UninstallString -like "*$install*"
})
if ($oldEntry.Count -ne 1) {
  throw "The old uninstall entry was not restored: $($arp | ForEach-Object { $_.DisplayName + ' ' + $_.DisplayVersion + ' ' + $_.UninstallString })"
}
$installKey = @(Get-ChildItem 'HKCU:\Software' -ErrorAction SilentlyContinue | Where-Object {
  $value = Get-ItemProperty -Path $_.PSPath -Name InstallLocation -ErrorAction SilentlyContinue
  $value -and $value.InstallLocation -eq $install
})
if ($installKey.Count -ne 1) {
  throw 'The old install registry key was not restored.'
}
node desktop/app-check.cjs $exe

# A normal reinstall must replace the old files and remove the backup.
$p2 = Start-Process -FilePath $setup.FullName -ArgumentList '/S', "/D=$install" -Wait -PassThru
if ($p2.ExitCode -ne 0) { throw "The reinstall exited with code $($p2.ExitCode)." }
if (Test-Path $marker) { throw 'The successful reinstall did not replace the old files.' }
if (Test-Path $backup) { throw 'The reinstall left a rollback backup after success.' }
if (-not (Test-Path $exe)) { throw 'The reinstalled game exe was not found.' }
if (-not (Test-Path $desktopLink)) { throw 'The reinstall did not restore the desktop shortcut.' }
if (-not (Test-Path $startLink)) { throw 'The reinstall did not restore the Start menu shortcut.' }
node desktop/app-check.cjs $exe

$saveDir = Join-Path $env:APPDATA 'Chezburber'
$saveMarker = Join-Path $saveDir 'uninstall-save-check.txt'
New-Item -ItemType Directory -Force -Path $saveDir | Out-Null
Set-Content -LiteralPath $saveMarker -Value 'keep player saves' -Encoding ascii
$uninstaller = Get-ChildItem $install -Filter 'Uninstall*.exe' | Select-Object -First 1
if (-not $uninstaller) { throw 'The uninstaller was not found.' }
$u = Start-Process -FilePath $uninstaller.FullName -ArgumentList '/S' -Wait -PassThru
if ($u.ExitCode -ne 0) { throw "The uninstaller exited with code $($u.ExitCode)." }
Start-Sleep -Seconds 2
if (Test-Path $exe) { throw 'The game exe still exists after uninstall.' }
if (-not (Test-Path $saveMarker)) { throw 'Uninstall removed the player save folder.' }
if (Test-Path $desktopLink) { throw 'The desktop shortcut still exists after uninstall.' }
if (Test-Path $startLink) { throw 'The Start menu shortcut still exists after uninstall.' }
Write-Host 'Pass: silent install, failed-upgrade rollback, reinstall, shortcuts, app check, uninstall, shortcut removal and save marker retention'
