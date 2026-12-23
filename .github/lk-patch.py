import re
from pathlib import Path


def patch(path_name, patterns):
    path = Path(path_name)
    text = path.read_text(encoding='utf-8')
    original = text
    for new, pattern in patterns:
        if new in text:
            print(f'{path_name}: already has {new[:50]!r}')
            continue
        text, count = re.subn(pattern, new, text, count=1)
        if count != 1:
            raise SystemExit(f'{path_name}: pattern not found: {pattern[:80]!r}')
        print(f'{path_name}: replaced {pattern[:60]!r}')
    if text != original:
        path.write_text(text, encoding='utf-8')


patch('.github/release-notes-12.5.0.md', [
    ('The public 12.4.0 check runs on real Windows Server 2022 and 2025 GitHub runners. '
     'The new Windows 12.5.0 packages are built and checked on a real Windows Server 2025 runner.',
     r'Checks\s+run\s+on\s+real\s+Windows\s+Server\s+2022\s+and\s+2025\s+GitHub\s+runners\.'),
    ('- Built and checked on GitHub Actions runners: Windows Server 2022 and 2025 for the public 12.4.0 check, '
     'Windows Server 2025 for the new Windows packages, Ubuntu 24.04 for the Linux and Chromebook packages, '
     'and macOS for the universal packages.',
     r'-\s+Built\s+and\s+checked\s+on\s+GitHub\s+Actions\s+Windows\s+Server\s+2022\s+and\s+2025\s+runners\.'),
])

patch('TESTING-DEMO.md', [
    ('On `windows-2022` and `windows-2025` the workflow downloads and verifies the public 12.4.0 zip. '
     'On `windows-2025` it builds the current Windows MSI, setup and zip, and runs the full app check on each package.',
     r'On\s+`windows-2022`\s+and\s+`windows-2025`\s+the\s+workflow\s+downloads\s+and\s+verifies\s+the\s+public\s+12\.4\.0\s+zip,\s+builds\s+the\s+current\s+Windows\s+MSI,\s+setup\s+and\s+zip,\s+and\s+runs\s+the\s+full\s+app\s+check\s+on\s+each\s+package\.'),
    ('On `macos-15-intel` it builds the universal DMG and zip',
     r'On\s+`macos-latest`\s+it\s+builds\s+the\s+universal\s+DMG\s+and\s+zip'),
    ('Real Windows runners: the public 12.4.0 zip on Windows Server 2022 and 2025, and the current '
     '12.5.0 MSI, setup and zip on Windows Server 2025,',
     r'Real\s+Windows\s+runners\s+\(Windows\s+Server\s+2022\s+and\s+2025\):\s+the\s+public\s+12\.4\.0\s+zip,\s+the\s+current\s+12\.5\.0\s+MSI,\s+setup\s+and\s+zip,'),
    ('The Windows checks use real Windows Server 2022 and 2025 runners for the public 12.4.0 zip and Windows Server 2025 for the new Windows packages.',
     r'The\s+Windows\s+checks\s+use\s+real\s+Windows\s+Server\s+2022\s+and\s+2025\s+runners\.'),
])

patch('desktop/README.md', [
    ('runs on `windows-2022` and `windows-2025` for the public 12.4.0 check, `windows-2025` for the new Windows packages, `ubuntu-24.04` and `macos-15-intel`',
     r'runs\s+on\s+`windows-2022`,\s+`windows-2025`,\s+`ubuntu-24\.04`\s+and\s+`macos-latest`'),
    ('The new MSI, setup and zip are built and checked on `windows-2025`. The publish job writes one `SHA256SUMS.txt` for all release files.',
     r'The\s+publish\s+job\s+writes\s+one\s+`SHA256SUMS\.txt`\s+for\s+all\s+release\s+files\.'),
])

patch('README.md', [
    ('The public 12.4.0 Windows zip passed the native packaged-app check on Windows Server 2022 and 2025. '
     'The 12.5.0 Windows MSI, setup and zip passed on Windows Server 2025 in the final run and on Windows Server 2022 in an earlier run.',
     r'The\s+public\s+12\.4\.0\s+Windows\s+zip\s+and\s+the\s+12\.5\.0\s+Windows\s+MSI,\s+setup\s+and\s+zip\s+passed\s+the\s+native\s+packaged-app\s+checks\s+on\s+real\s+Windows\s+runners\s+\(Windows\s+Server\s+2022\s+and\s+2025\)\.'),
])

print('docs patch complete')
