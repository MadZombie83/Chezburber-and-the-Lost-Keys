; Rollback protection for the Windows setup program.
; Before an upgrade removes the installed version, copy the current files and
; registry entries aside. If the new version fails to install, put them back.

!include LogicLib.nsh
!include getProcessInfo.nsh

!ifndef BUILD_UNINSTALLER

; customCheckAppRunning below replaces electron-builder's check hook, so it
; must provide the process-check helper and variable that the hook would
; normally add.
Var pid

; These match the defaults in electron-builder's multiUser.nsh. They are
; declared here because this include is read before multiUser.nsh.
!ifndef INSTALL_REGISTRY_KEY
  !define INSTALL_REGISTRY_KEY "Software\${APP_GUID}"
!endif
!ifndef UNINSTALL_REGISTRY_KEY
  !define UNINSTALL_REGISTRY_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\${UNINSTALL_APP_KEY}"
!endif
!define LK_APP_EXE "${PRODUCT_FILENAME}.exe"

Var /GLOBAL lkRollbackState
Var /GLOBAL lkRollbackOldDir
Var /GLOBAL lkRollbackBackupDir
Var /GLOBAL lkRollbackNewDir
Var /GLOBAL lkRollbackNewDirExisted
Var /GLOBAL lkRollbackHive
Var /GLOBAL lkRollbackHadDesktop
Var /GLOBAL lkRollbackHadStart
Var /GLOBAL lkRollbackDesktopLink
Var /GLOBAL lkRollbackStartLink
Var /GLOBAL lkRollbackRecoveryDir

!macro customInit
  StrCpy $lkRollbackState ""
  StrCpy $lkRollbackOldDir ""
  StrCpy $lkRollbackBackupDir ""
  StrCpy $lkRollbackNewDir ""
  StrCpy $lkRollbackNewDirExisted "0"
  StrCpy $lkRollbackHive ""
  StrCpy $lkRollbackHadDesktop "0"
  StrCpy $lkRollbackHadStart "0"
  StrCpy $lkRollbackDesktopLink ""
  StrCpy $lkRollbackStartLink ""
  StrCpy $lkRollbackRecoveryDir ""
!macroend

; The default app-running check runs first, then this hook prepares the backup.
; It only runs when the install section starts, after the user confirms the
; install pages, so cancelling the pages never changes the current install.
!macro customCheckAppRunning
  !insertmacro IS_POWERSHELL_AVAILABLE
  !insertmacro _CHECK_APP_RUNNING
  Call lkPrepareRollback
!macroend

Function lkPrepareRollback
  Push $0
  Push $1
  Push $2

  ; Find a registered installation in either scope.
  StrCpy $0 ""
  ReadRegStr $0 HKCU "${INSTALL_REGISTRY_KEY}" InstallLocation
  ${If} $0 != ""
    StrCpy $lkRollbackHive "HKCU"
    StrCpy $lkRollbackOldDir "$0"
  ${Else}
    ReadRegStr $0 HKLM "${INSTALL_REGISTRY_KEY}" InstallLocation
    ${If} $0 != ""
      StrCpy $lkRollbackHive "HKLM"
      StrCpy $lkRollbackOldDir "$0"
    ${EndIf}
  ${EndIf}

  StrCpy $lkRollbackNewDir "$INSTDIR"

  ${If} $lkRollbackOldDir == ""
    Pop $2
    Pop $1
    Pop $0
    Return
  ${EndIf}

  ${IfNot} ${FileExists} "$lkRollbackOldDir\${LK_APP_EXE}"
    Pop $2
    Pop $1
    Pop $0
    Return
  ${EndIf}

  StrCpy $lkRollbackBackupDir "$lkRollbackOldDir.lk-rollback"

  ; Remember whether the destination for the new version already existed.
  ${If} $lkRollbackNewDir == $lkRollbackOldDir
    StrCpy $lkRollbackNewDirExisted "1"
  ${ElseIf} ${FileExists} "$lkRollbackNewDir\*.*"
    StrCpy $lkRollbackNewDirExisted "1"
  ${Else}
    StrCpy $lkRollbackNewDirExisted "0"
  ${EndIf}

  ${If} $lkRollbackHive == "HKLM"
    ReadRegStr $1 HKLM "${INSTALL_REGISTRY_KEY}" ShortcutName
    ReadRegStr $2 HKLM "${INSTALL_REGISTRY_KEY}" MenuDirectory
  ${Else}
    ReadRegStr $1 HKCU "${INSTALL_REGISTRY_KEY}" ShortcutName
    ReadRegStr $2 HKCU "${INSTALL_REGISTRY_KEY}" MenuDirectory
  ${EndIf}
  ${If} $1 == ""
    StrCpy $1 "${PRODUCT_FILENAME}"
  ${EndIf}
  StrCpy $lkRollbackDesktopLink "$DESKTOP\$1.lnk"
  ${If} $2 == ""
    StrCpy $lkRollbackStartLink "$SMPROGRAMS\$1.lnk"
  ${Else}
    StrCpy $lkRollbackStartLink "$SMPROGRAMS\$2\$1.lnk"
  ${EndIf}
  ${If} ${FileExists} "$lkRollbackDesktopLink"
    StrCpy $lkRollbackHadDesktop "1"
  ${EndIf}
  ${If} ${FileExists} "$lkRollbackStartLink"
    StrCpy $lkRollbackHadStart "1"
  ${EndIf}

  ; Copy the current files to a sibling folder on the same drive.
  ${If} ${FileExists} "$lkRollbackBackupDir\*.*"
    RMDir /r "$lkRollbackBackupDir"
  ${EndIf}
  nsExec::ExecToStack 'robocopy "$lkRollbackOldDir" "$lkRollbackBackupDir" /E /COPY:DAT /R:2 /W:1 /NFL /NDL /NJH /NJS /NP'
  Pop $0
  Pop $1
  ${If} $0 >= 8
    DetailPrint "Previous-version backup failed (robocopy exit $0)."
    RMDir /r "$lkRollbackBackupDir"
    ${IfNot} ${Silent}
      MessageBox MB_OK|MB_ICONSTOP "Setup could not back up the current version. The current installation was not changed. Close the game and retry, or check free disk space." /SD IDOK
    ${EndIf}
    SetErrorLevel 2
    Quit
  ${EndIf}

  ; Save the registry entries that the old uninstaller will remove.
  nsExec::ExecToStack '"$SYSDIR\reg.exe" export "$lkRollbackHive\${INSTALL_REGISTRY_KEY}" "$lkRollbackBackupDir\lk-install.reg" /y /reg:64'
  Pop $0
  Pop $1
  ${If} $0 != 0
    DetailPrint "Previous-version install registry backup failed (reg exit $0)."
    RMDir /r "$lkRollbackBackupDir"
    ${IfNot} ${Silent}
      MessageBox MB_OK|MB_ICONSTOP "Setup could not save the current install details. The current installation was not changed." /SD IDOK
    ${EndIf}
    SetErrorLevel 2
    Quit
  ${EndIf}
  nsExec::ExecToStack '"$SYSDIR\reg.exe" export "$lkRollbackHive\${UNINSTALL_REGISTRY_KEY}" "$lkRollbackBackupDir\lk-uninstall.reg" /y /reg:64'
  Pop $0
  Pop $1
  ${If} $0 != 0
    DetailPrint "Previous-version uninstall registry backup failed (reg exit $0)."
    RMDir /r "$lkRollbackBackupDir"
    ${IfNot} ${Silent}
      MessageBox MB_OK|MB_ICONSTOP "Setup could not save the current uninstall details. The current installation was not changed." /SD IDOK
    ${EndIf}
    SetErrorLevel 2
    Quit
  ${EndIf}

  StrCpy $lkRollbackState "active"
  DetailPrint "Previous version backed up to $lkRollbackBackupDir"

  Pop $2
  Pop $1
  Pop $0
FunctionEnd

Function lkRestorePrevious
  Push $0
  Push $1
  Push $2
  Push $3
  Push $4

  DetailPrint "Rolling back to the previous version."
  SetOutPath "$TEMP"
  StrCpy $4 ""

  ; Remove registry entries written by the failed new version.
  DeleteRegKey SHELL_CONTEXT "${UNINSTALL_REGISTRY_KEY}"
  DeleteRegKey SHELL_CONTEXT "${INSTALL_REGISTRY_KEY}"

  ; Remove a new install folder if setup created it and it is not the old folder.
  ${If} $lkRollbackNewDir != ""
  ${AndIf} $lkRollbackNewDir != $lkRollbackOldDir
  ${AndIf} $lkRollbackNewDirExisted != "1"
    RMDir /r "$lkRollbackNewDir"
  ${EndIf}

  ; Without the old folder and a complete backup, there is nothing to restore.
  ${If} $lkRollbackOldDir == ""
  ${OrIf} $lkRollbackBackupDir == ""
  ${OrIfNot} ${FileExists} "$lkRollbackBackupDir\${LK_APP_EXE}"
    StrCpy $4 "backup-missing"
    Goto lkRestoreFailed
  ${EndIf}

  ; Move the partial new install aside before putting the backup in its place.
  StrCpy $2 "$lkRollbackOldDir.lk-failed"
  RMDir /r "$2"
  ${If} ${FileExists} "$2\*.*"
    StrCpy $4 "failed-folder-removal"
    Goto lkRestoreFailed
  ${EndIf}
  ${If} ${FileExists} "$lkRollbackOldDir\*.*"
    ClearErrors
    Rename "$lkRollbackOldDir" "$2"
    ${If} ${Errors}
      StrCpy $4 "old-folder-move"
      Goto lkRestoreFailed
    ${EndIf}
  ${EndIf}

  ; Move the backup into place. If the move fails, copy the saved files.
  ClearErrors
  Rename "$lkRollbackBackupDir" "$lkRollbackOldDir"
  ${If} ${Errors}
    DetailPrint "Could not move the backup into place. Copying the saved files."
    nsExec::ExecToStack 'robocopy "$lkRollbackBackupDir" "$lkRollbackOldDir" /E /COPY:DAT /R:1 /W:1 /NFL /NDL /NJH /NJS /NP'
    Pop $0
    Pop $1
    ${If} $0 >= 8
      StrCpy $4 "file-copy"
      Goto lkRestoreFailed
    ${EndIf}
    ${IfNot} ${FileExists} "$lkRollbackOldDir\${LK_APP_EXE}"
      StrCpy $4 "restored-exe-missing"
      Goto lkRestoreFailed
    ${EndIf}
  ${EndIf}

  ; Find the saved registry files and require both imports to succeed.
  ${If} ${FileExists} "$lkRollbackOldDir\lk-install.reg"
  ${AndIf} ${FileExists} "$lkRollbackOldDir\lk-uninstall.reg"
    StrCpy $3 "$lkRollbackOldDir"
  ${ElseIf} ${FileExists} "$lkRollbackBackupDir\lk-install.reg"
  ${AndIf} ${FileExists} "$lkRollbackBackupDir\lk-uninstall.reg"
    StrCpy $3 "$lkRollbackBackupDir"
  ${Else}
    StrCpy $4 "registry-files-missing"
    Goto lkRestoreFailed
  ${EndIf}
!ifdef LK_TEST_FAIL_RESTORE
  ; Test-only hook: force the install registry restore step to fail.
  DetailPrint "Forced restore failure for the rollback test."
  StrCpy $0 "1"
!else
  nsExec::ExecToStack '"$SYSDIR\reg.exe" import "$3\lk-install.reg" /reg:64'
  Pop $0
  Pop $1
!endif
  ${If} $0 != 0
    DetailPrint "Install registry restore failed (reg exit $0)."
    StrCpy $4 "install-registry"
    Goto lkRestoreFailed
  ${EndIf}
  nsExec::ExecToStack '"$SYSDIR\reg.exe" import "$3\lk-uninstall.reg" /reg:64'
  Pop $0
  Pop $1
  ${If} $0 != 0
    DetailPrint "Uninstall registry restore failed (reg exit $0)."
    StrCpy $4 "uninstall-registry"
    Goto lkRestoreFailed
  ${EndIf}

  ; Put back the old shortcuts if they existed before the upgrade.
  ${If} $lkRollbackHadDesktop == "1"
    Delete "$lkRollbackDesktopLink"
    ClearErrors
    CreateShortCut "$lkRollbackDesktopLink" "$lkRollbackOldDir\${LK_APP_EXE}" "" "$lkRollbackOldDir\${LK_APP_EXE}" 0 "" "" "${APP_DESCRIPTION}"
    ${If} ${Errors}
      StrCpy $4 "desktop-shortcut"
      Goto lkRestoreFailed
    ${EndIf}
    ${IfNot} ${FileExists} "$lkRollbackDesktopLink"
      StrCpy $4 "desktop-shortcut"
      Goto lkRestoreFailed
    ${EndIf}
  ${EndIf}
  ${If} $lkRollbackHadStart == "1"
    Delete "$lkRollbackStartLink"
    ClearErrors
    CreateShortCut "$lkRollbackStartLink" "$lkRollbackOldDir\${LK_APP_EXE}" "" "$lkRollbackOldDir\${LK_APP_EXE}" 0 "" "" "${APP_DESCRIPTION}"
    ${If} ${Errors}
      StrCpy $4 "start-menu-shortcut"
      Goto lkRestoreFailed
    ${EndIf}
    ${IfNot} ${FileExists} "$lkRollbackStartLink"
      StrCpy $4 "start-menu-shortcut"
      Goto lkRestoreFailed
    ${EndIf}
  ${EndIf}
  System::Call 'shell32::SHChangeNotify(i, i, i, i) v (0x08000000, 0, 0, 0)'

  ; Remove temporary files. A restore is complete only when cleanup succeeds.
  Delete "$lkRollbackOldDir\lk-install.reg"
  Delete "$lkRollbackOldDir\lk-uninstall.reg"
  ${If} ${FileExists} "$lkRollbackBackupDir\*.*"
    RMDir /r "$lkRollbackBackupDir"
    ${If} ${FileExists} "$lkRollbackBackupDir\*.*"
      StrCpy $4 "backup-removal"
      Goto lkRestoreFailed
    ${EndIf}
  ${EndIf}
  ${If} ${FileExists} "$2\*.*"
    RMDir /r "$2"
    ${If} ${FileExists} "$2\*.*"
      StrCpy $4 "failed-folder-removal"
      Goto lkRestoreFailed
    ${EndIf}
  ${EndIf}

  StrCpy $lkRollbackState "restored"
  DetailPrint "Previous version restored."
  Pop $4
  Pop $3
  Pop $2
  Pop $1
  Pop $0
  Return

lkRestoreFailed:
  StrCpy $lkRollbackState "restore-failed"
  ${If} ${FileExists} "$lkRollbackBackupDir\*.*"
    StrCpy $lkRollbackRecoveryDir "$lkRollbackBackupDir"
  ${ElseIf} ${FileExists} "$lkRollbackOldDir\*.*"
    StrCpy $lkRollbackRecoveryDir "$lkRollbackOldDir"
  ${Else}
    StrCpy $lkRollbackRecoveryDir ""
  ${EndIf}
  DetailPrint "Previous-version restore failed: $4"
  DetailPrint "Saved files kept at: $lkRollbackRecoveryDir"
  Pop $4
  Pop $3
  Pop $2
  Pop $1
  Pop $0
FunctionEnd

Function lkRollbackOnInstallFailure
  ${If} $lkRollbackState == "active"
    Call lkRestorePrevious
  ${EndIf}
FunctionEnd

Function lkFinishRollback
  ${If} $lkRollbackState == "active"
    ; Mark done first so closing the window can never restore the old version.
    StrCpy $lkRollbackState "done"
    RMDir /r "$lkRollbackBackupDir"
  ${EndIf}
FunctionEnd

Function .onInstFailed
  SetErrorLevel 2
  ${If} $lkRollbackState == "active"
    Call lkRestorePrevious
  ${EndIf}
  ${If} $lkRollbackState == "restored"
    !ifdef LK_TEST_FAIL_RESTORE
      ClearErrors
      FileOpen $0 "$TEMP\lk-test-restore-message.txt" w
      FileWrite $0 "restored: Setup could not finish installing the new version. The previous version was restored.$\r$\n"
      FileClose $0
    !endif
    ${IfNot} ${Silent}
      MessageBox MB_OK|MB_ICONEXCLAMATION "Setup could not finish installing the new version. The previous version was restored." /SD IDOK
    ${EndIf}
  ${ElseIf} $lkRollbackState == "restore-failed"
    !ifdef LK_TEST_FAIL_RESTORE
      ClearErrors
      FileOpen $0 "$TEMP\lk-test-restore-message.txt" w
      FileWrite $0 "restore-failed: Setup could not finish installing the new version and could not complete the previous-version restore. Reinstall the game to repair it. Saved files: $lkRollbackRecoveryDir$\r$\n"
      FileClose $0
    !endif
    ${IfNot} ${Silent}
      ${If} $lkRollbackRecoveryDir == ""
        MessageBox MB_OK|MB_ICONSTOP "Setup could not finish installing the new version and could not complete the previous-version restore. Reinstall the game to repair it." /SD IDOK
      ${Else}
        MessageBox MB_OK|MB_ICONSTOP "Setup could not finish installing the new version and could not complete the previous-version restore. Reinstall the game to repair it. Saved files: $lkRollbackRecoveryDir" /SD IDOK
      ${EndIf}
    ${EndIf}
  ${EndIf}
FunctionEnd

Function .onGUIEnd
  ${If} $lkRollbackState == "active"
    Call lkRestorePrevious
  ${EndIf}
  ${If} $lkRollbackState == "restore-failed"
    SetErrorLevel 2
  ${EndIf}
FunctionEnd

!macro customInstall
  !ifdef LK_TEST_FAIL_INSTALL
    DetailPrint "Forced install failure for the rollback test."
    SetErrorLevel 2
    Abort
  !endif
  ${IfNot} ${FileExists} "$INSTDIR\${LK_APP_EXE}"
  ${OrIfNot} ${FileExists} "$INSTDIR\resources\app.asar"
    DetailPrint "Install check failed: the game files are missing."
    Call lkRollbackOnInstallFailure
    SetErrorLevel 2
    Abort
  ${EndIf}
  Call lkFinishRollback
!macroend

!endif
