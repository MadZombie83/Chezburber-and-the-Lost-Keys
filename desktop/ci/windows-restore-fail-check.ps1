$ErrorActionPreference = 'Stop'
$setup = Get-ChildItem desktop/dist -Filter '*-setup.exe' | Select-Object -First 1
if (-not $setup) { throw 'The Windows setup was not built.' }
$restoreSetup = Get-ChildItem desktop/dist-test-restore -Filter '*-setup.exe' | Select-Object -First 1
if (-not $restoreSetup) { throw 'The forced restore-failure setup was not built.' }
$install = Join-Path $env:RUNNER_TEMP 'lk-restore-fail-installed'
$backup = "$install.lk-rollback"
$failed = "$install.lk-failed"
foreach ($path in @($install, $backup, $failed)) {
  if (Test-Path $path) { Remove-Item $path -Recurse -Force }
}
$messageLog = Join-Path ([System.IO.Path]::GetTempPath()) 'lk-test-restore-message.txt'
Remove-Item -LiteralPath $messageLog -Force -ErrorAction SilentlyContinue

$p = Start-Process -FilePath $setup.FullName -ArgumentList '/S', "/D=$install" -Wait -PassThru
if ($p.ExitCode -ne 0) { throw "The fresh setup install exited with code $($p.ExitCode)." }
$exe = Join-Path $install 'Chezburber and the Lost Keys.exe'
if (-not (Test-Path $exe)) { throw 'The installed game exe was not found.' }
$marker = Join-Path $install 'lk-restore-failure-marker.txt'
Set-Content -LiteralPath $marker -Value 'keep for recovery' -Encoding ascii
$oldExeHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $exe).Hash

$r = Start-Process -FilePath $restoreSetup.FullName -ArgumentList '/S' -Wait -PassThru
if ($r.ExitCode -ne 2) {
  if (Test-Path -LiteralPath $messageLog) { Get-Content -LiteralPath $messageLog }
  throw "The forced restore-failure setup exited with code $($r.ExitCode); expected 2."
}
if (-not (Test-Path -LiteralPath $messageLog)) { throw 'The restore-failure test did not record a result message.' }
$message = Get-Content -LiteralPath $messageLog -Raw
Write-Host "Restore failure message: $message"
if ($message -match 'The previous version was restored') {
  throw 'The failed restore reported that the previous version was restored.'
}
if ($message -notmatch 'could not complete the previous-version restore') {
  throw 'The failed restore did not record the restore-failure message.'
}
if ($message -notmatch [regex]::Escape("Saved files: $install")) {
  throw "The failed restore did not keep the recovery folder: $message"
}
if (-not (Test-Path $exe)) { throw 'The failed restore did not keep the restored game exe.' }
if (-not (Test-Path $marker)) { throw 'The failed restore did not keep the restored installation files.' }
if ((Get-FileHash -Algorithm SHA256 -LiteralPath $exe).Hash -ne $oldExeHash) {
  throw 'The failed restore changed the restored game exe.'
}
if (-not (Test-Path (Join-Path $install 'lk-install.reg'))) { throw 'The failed restore did not keep lk-install.reg.' }
if (-not (Test-Path (Join-Path $install 'lk-uninstall.reg'))) { throw 'The failed restore did not keep lk-uninstall.reg.' }
Write-Host 'Pass: forced restore failure exited with code 2, showed no success message and kept recovery files'
