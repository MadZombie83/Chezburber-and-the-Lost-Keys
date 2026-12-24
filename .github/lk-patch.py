import sys

EDITS = {
    "README.md": [
        (
            "The public 12.4.0 zip and the 12.5.0 MSI, setup (`Chezburber-and-the-Lost-Keys-12.5.0-win-x64-setup.exe`) and zip pass `desktop/app-check.cjs` on real GitHub Windows runners (Windows Server 2022 and 2025). Checks cover",
            "The public 12.4.0 zip passes `desktop/app-check.cjs` on real GitHub Windows runners (Windows Server 2022 and 2025). The 12.5.0 MSI, setup (`Chezburber-and-the-Lost-Keys-12.5.0-win-x64-setup.exe`) and zip passed on Windows Server 2025 in the final run and on Windows Server 2022 in an earlier run. Checks cover",
        ),
    ],
    "FEATURES.md": [
        (
            "The public 12.4.0 zip and the 12.5.0 MSI, setup and zip pass the packaged-app checks on real Windows runners (Windows Server 2022 and 2025). Checks cover",
            "The public 12.4.0 zip passes the packaged-app check on real Windows runners (Windows Server 2022 and 2025). The 12.5.0 MSI, setup and zip passed on Windows Server 2025 in the final run and on Windows Server 2022 in an earlier run. Checks cover",
        ),
        (
            "Windows packages checked on real Windows Server 2022 and 2025 runners;",
            "Windows packages checked on real Windows runners (Windows Server 2022 and 2025; the final 12.5.0 run used Windows Server 2025);",
        ),
    ],
    "SUPPORT.md": [
        (
            "**Windows desktop:** the public 12.4.0 zip and the 12.5.0 MSI, setup and zip pass the full packaged-app check on real Windows runners (Windows Server 2022 and 2025). Checks cover",
            "**Windows desktop:** the public 12.4.0 zip passes the full packaged-app check on real Windows runners (Windows Server 2022 and 2025). The 12.5.0 MSI, setup and zip passed on Windows Server 2025 in the final run and on Windows Server 2022 in an earlier run. Checks cover",
        ),
    ],
    "LostKeys-Help-12.5.0.md": [
        (
            "The public 12.4.0 Windows zip and the 12.5.0 MSI, setup and zip pass the packaged-app checks on real Windows runners (Windows Server 2022 and 2025). The Linux",
            "The public 12.4.0 Windows zip passes the packaged-app check on real Windows runners (Windows Server 2022 and 2025). The 12.5.0 MSI, setup and zip passed on Windows Server 2025 in the final run and on Windows Server 2022 in an earlier run. The Linux",
        ),
        (
            "- The public Windows 12.4.0 zip and the 12.5.0 MSI, setup and zip pass the packaged-app checks on real Windows runners (Windows Server 2022 and 2025). The checks include",
            "- The public Windows 12.4.0 zip passes the packaged-app check on real Windows runners (Windows Server 2022 and 2025). The 12.5.0 MSI, setup and zip passed on Windows Server 2025 in the final run and on Windows Server 2022 in an earlier run. The checks include",
        ),
    ],
    "CHANGELOG.md": [
        (
            "The Windows Server 2022 job writes `SHA256SUMS.txt` and uploads the tested MSI, setup, zip and checksums.",
            "At first, the Windows Server 2022 job wrote `SHA256SUMS.txt` and uploaded the tested MSI, setup, zip and checksums; the final workflow uploads the tested Windows packages on `windows-2025` only and the publish job writes one `SHA256SUMS.txt` for all release files.",
        ),
    ],
}

changed = 0
for name, edits in EDITS.items():
    with open(name, "r", encoding="utf-8", newline="") as f:
        text = f.read()
    for old, new in edits:
        if text.count(old) != 1:
            sys.exit(f"{name}: expected exactly one match for: {old[:60]}")
        text = text.replace(old, new)
        changed += 1
    with open(name, "w", encoding="utf-8", newline="") as f:
        f.write(text)
print(f"Applied {changed} edits")
