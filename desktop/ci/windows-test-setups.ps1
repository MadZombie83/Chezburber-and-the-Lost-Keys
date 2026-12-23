$ErrorActionPreference = 'Stop'
$rollbackInclude = (Resolve-Path 'build/installer.nsh').Path
function Build-TestSetup {
  param([string]$Name, [string[]]$Defines, [string]$OutDir)
  $includePath = "build/$Name.nsh"
  $lines = @($Defines) + @('!include "' + $rollbackInclude + '"')
  $lines | Set-Content -LiteralPath $includePath -Encoding ascii
  try {
    npx electron-builder --win nsis "--config.nsis.include=$Name.nsh" "--config.directories.output=$OutDir"
    if ($LASTEXITCODE -ne 0) { throw "The $Name setup build failed with exit code $LASTEXITCODE." }
  } finally {
    Remove-Item -LiteralPath $includePath -Force -ErrorAction SilentlyContinue
  }
}
Build-TestSetup -Name 'rollback-test' -Defines @('!define LK_TEST_FAIL_INSTALL') -OutDir 'dist-test'
Build-TestSetup -Name 'rollback-restore-test' -Defines @('!define LK_TEST_FAIL_INSTALL', '!define LK_TEST_FAIL_RESTORE') -OutDir 'dist-test-restore'
