$ErrorActionPreference = 'Stop'
$install = Join-Path $env:RUNNER_TEMP 'lk-upgrade-pace-installed'
if (Test-Path -LiteralPath $install) { Remove-Item -LiteralPath $install -Recurse -Force }
$saveDir = Join-Path $env:APPDATA 'Chezburber'
if (Test-Path -LiteralPath $saveDir) {
  throw "This check needs a clean Windows profile: $saveDir already exists. Run it on a fresh CI runner or a new Windows user."
}
$release = 'https://github.com/MadZombie83/Chezburber-and-the-Lost-Keys/releases/download'
$zip = Join-Path $env:RUNNER_TEMP 'Chezburber-and-the-Lost-Keys-12.4.0-win-x64.zip'
$setup = Join-Path $env:RUNNER_TEMP 'Chezburber-and-the-Lost-Keys-12.5.0-win-x64-setup.exe'

Write-Host 'STEP 1/4: Download and verify the public 12.4.0 build and the rebuilt 12.5.0 setup.'
Invoke-WebRequest -Uri "${release}/12.4.0/Chezburber-and-the-Lost-Keys-12.4.0-win-x64.zip" -OutFile $zip
$zipHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $zip).Hash.ToLowerInvariant()
if ($zipHash -ne '4abaca864e949b2f6f561d86659e48905f216ffbd0b93c31734326a5158c140f') {
  throw "12.4.0 zip hash mismatch: $zipHash"
}
Invoke-WebRequest -Uri "${release}/12.5.0/Chezburber-and-the-Lost-Keys-12.5.0-win-x64-setup.exe" -OutFile $setup
$setupHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $setup).Hash.ToLowerInvariant()
if ($setupHash -ne '19dc56a459b91e41804451973cf836058a5064e41eb8f73e72caf6b3fb755a2e') {
  throw "12.5.0 setup hash mismatch: $setupHash"
}

Write-Host 'STEP 2/4: Put the public 12.4.0 build in the install folder and save a bad typing pace with it.'
New-Item -ItemType Directory -Force -Path $install | Out-Null
Expand-Archive -LiteralPath $zip -DestinationPath $install -Force
$oldExe = Join-Path $install 'Chezburber and the Lost Keys.exe'
$oldAsar = Join-Path $install 'resources\app.asar'
if (-not (Test-Path -LiteralPath $oldExe)) { throw 'The 12.4.0 game exe was not found in the zip.' }
if (-not (Test-Path -LiteralPath $oldAsar)) { throw 'The 12.4.0 app.asar was not found in the zip.' }
$oldAsarHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $oldAsar).Hash
& node desktop/ci/windows-upgrade-pace-check.cjs seed $oldExe
if ($LASTEXITCODE -ne 0) { throw "The 12.4.0 saved-pace seed check failed with exit code $LASTEXITCODE." }
if (-not (Test-Path -LiteralPath $saveDir)) { throw "The 12.4.0 app did not create the save folder: $saveDir" }
$localStorage = Join-Path $saveDir 'Local Storage'
if (-not (Test-Path -LiteralPath $localStorage)) { throw "The 12.4.0 app did not write its Local Storage folder: $localStorage" }
Start-Sleep -Seconds 2

Write-Host 'STEP 3/4: Upgrade the install folder with the rebuilt 12.5.0 setup.'
$p = Start-Process -FilePath $setup -ArgumentList '/S', "/D=$install" -Wait -PassThru
if ($p.ExitCode -ne 0) { throw "The rebuilt 12.5.0 setup exited with code $($p.ExitCode)." }
$exe = Join-Path $install 'Chezburber and the Lost Keys.exe'
$newAsar = Join-Path $install 'resources\app.asar'
if (-not (Test-Path -LiteralPath $exe)) { throw 'The upgraded game exe was not found.' }
if (-not (Test-Path -LiteralPath $newAsar)) { throw 'The upgraded app.asar was not found.' }
$newAsarHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $newAsar).Hash
if ($newAsarHash -eq $oldAsarHash) { throw 'The setup did not replace the 12.4.0 app files.' }
if (-not (Test-Path -LiteralPath $saveDir)) { throw 'The setup removed the player save folder.' }
if (-not (Test-Path -LiteralPath $localStorage)) { throw 'The setup removed the saved game data.' }

Write-Host 'STEP 4/4: Check the upgraded app on the same save folder.'
& node desktop/ci/windows-upgrade-pace-check.cjs verify $exe
if ($LASTEXITCODE -ne 0) { throw "The upgraded app check failed with exit code $LASTEXITCODE." }
Write-Host 'Pass: public 12.4.0 bad pace upgraded by the rebuilt 12.5.0 setup; the save stayed, the pace healed to 6 WPM and the reset note showed once'
