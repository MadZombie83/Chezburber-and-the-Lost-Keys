import re
import urllib.request
from pathlib import Path

expected = {
    'Chezburber-and-the-Lost-Keys-12.5.0-chromebook.zip': 'aedd8dc11376c829fdf7662b479cc918b99d954bc9aeae4ebd01e783321145c2',
    'Chezburber-and-the-Lost-Keys-12.5.0-linux-amd64.deb': 'b4d246cc23c9fd51ff05462a36b2c07875263528c940ba3dba0a9f79cb270667',
    'Chezburber-and-the-Lost-Keys-12.5.0-linux-x86_64.AppImage': '9756bca70a2122c1bb57a4e67ebc45d32f891e8c5073b350963440f492b9afae',
    'Chezburber-and-the-Lost-Keys-12.5.0-linux-x86_64.flatpak': 'be4c6814355d3b23fbb3194ae25f89e2b4e8f50f2158fb135b1e7f9029f0a3b7',
    'Chezburber-and-the-Lost-Keys-12.5.0-mac-universal.dmg': 'f15ce970c0624f2533b372a6ec392b25e98be384f8a41c12a8941d7cdb9fe3c8',
    'Chezburber-and-the-Lost-Keys-12.5.0-mac-universal.zip': 'cabf8f06b778da873fdfeab385fb682b12cd165a5e6f862d99f7cee5efbe2ebf',
    'Chezburber-and-the-Lost-Keys-12.5.0-win-x64-setup.exe': 'f366d8c5a083aa2267eff1d759435abb75f85bc14d92df63469a834e0e1a52d0',
    'Chezburber-and-the-Lost-Keys-12.5.0-win-x64.msi': 'e7b932c4ad288a1a8d8ba45ee44d2b3fe7add51e68f777af24d7b89b482da513',
    'Chezburber-and-the-Lost-Keys-12.5.0-win-x64.zip': '9efddd6670be45afe8b9edc92aa34f0778a1ee8a7686760405d760050a76b7bd',
}
url = 'https://github.com/MadZombie83/Chezburber-and-the-Lost-Keys/releases/download/12.5.0/SHA256SUMS.txt'
request = urllib.request.Request(url, headers={'User-Agent': 'lk-release-check'})
data = urllib.request.urlopen(request, timeout=60).read().decode('utf-8')
entries = {}
for line in data.splitlines():
    line = line.strip()
    if not line:
        continue
    parts = line.split()
    if len(parts) != 2:
        raise SystemExit(f'bad checksum line: {line!r}')
    entries[parts[1].lstrip('*')] = parts[0]
if set(entries) != set(expected):
    raise SystemExit(f'checksum names mismatch: {sorted(entries)}')
for name, digest in expected.items():
    if entries[name] != digest:
        raise SystemExit(f'checksum mismatch for {name}: SHA256SUMS has {entries[name]}, release asset has {digest}')
print(f'SHA256SUMS.txt verified for {len(entries)} files')


def patch(path_name, replacements):
    path = Path(path_name)
    text = path.read_text(encoding='utf-8')
    original = text
    for new, pattern in replacements:
        if new in text:
            print(f'{path_name}: already has {new[:50]!r}')
            continue
        text, count = re.subn(pattern, lambda match: new, text, count=1)
        if count != 1:
            raise SystemExit(f'{path_name}: pattern not found: {pattern[:100]!r}')
        print(f'{path_name}: updated {pattern[:60]!r}')
    if text != original:
        path.write_text(text, encoding='utf-8')


changelog = Path('CHANGELOG.md')
text = changelog.read_text(encoding='utf-8')
heading = '## Forced restore test, Linux, Chromebook and macOS packages (2026-12-23)\n'
new_bullets = (
    '- Workflow fixes: the Flatpak check now uses a private D-Bus session when no session bus is present, '
    'and the Debian package check adds `--no-sandbox` for the unpacked package. The macOS package job runs on '
    '`macos-15-intel` because macOS arm64 runners had a capacity shortage. The publish script no longer includes '
    '`SHA256SUMS.txt` in its own file list.\n'
    '- The new Windows MSI, setup and zip job runs on `windows-2025` only, because Windows Server 2022 runners hung '
    'in the MSI step. The public 12.4.0 zip check still runs on `windows-2022` and `windows-2025`.\n'
    '- Final check and release on 2026-12-23: workflow run `51447355905` passed on `windows-2022` and `windows-2025` '
    'for the public 12.4.0 zip, on `windows-2025` for the new MSI, setup and zip (including the forced restore-failure '
    'check), on `ubuntu-24.04` for the AppImage, Flatpak bundle, Debian package and Chromebook zip, and on '
    '`macos-15-intel` for the universal DMG and zip.\n'
    'The publish job replaced all nine files on release 12.5.0, wrote one `SHA256SUMS.txt` for them and updated the '
    'release notes. Its checksums match the published files: setup '
    '`f366d8c5a083aa2267eff1d759435abb75f85bc14d92df63469a834e0e1a52d0`, MSI '
    '`e7b932c4ad288a1a8d8ba45ee44d2b3fe7add51e68f777af24d7b89b482da513`, Windows zip '
    '`9efddd6670be45afe8b9edc92aa34f0778a1ee8a7686760405d760050a76b7bd`, AppImage '
    '`9756bca70a2122c1bb57a4e67ebc45d32f891e8c5073b350963440f492b9afae`, Flatpak '
    '`be4c6814355d3b23fbb3194ae25f89e2b4e8f50f2158fb135b1e7f9029f0a3b7`, Debian package '
    '`b4d246cc23c9fd51ff05462a36b2c07875263528c940ba3dba0a9f79cb270667`, Chromebook zip '
    '`aedd8dc11376c829fdf7662b479cc918b99d954bc9aeae4ebd01e783321145c2`, macOS DMG '
    '`f15ce970c0624f2533b372a6ec392b25e98be384f8a41c12a8941d7cdb9fe3c8`, macOS zip '
    '`cabf8f06b778da873fdfeab385fb682b12cd165a5e6f862d99f7cee5efbe2ebf`. '
    '`SHA256SUMS.txt` has SHA-256 `6d8f49dc7acdacdd6748dccb2c24ebcfe6ad44e3f9d04701c337d35b4616a5bd`. '
    'Release 12.4.0 stays unchanged.\n'
)
if 'Final check and release on 2026-12-23: workflow run `51447355905`' not in text:
    if heading not in text:
        raise SystemExit('CHANGELOG heading not found')
    text = text.replace(heading, heading + new_bullets, 1)
if 'Earlier check and release (superseded; the files and hashes below were replaced)' not in text:
    text, count = re.subn(
        r'-\s+Final\s+check\s+and\s+release\s+on\s+2026-12-23:\s+workflow\s+run\s+`51386262290`\s+passed\s+on\s+both',
        lambda match: '- Earlier check and release (superseded; the files and hashes below were replaced): workflow run `51386262290` passed on both',
        text,
        count=1,
    )
    if count != 1:
        raise SystemExit('old final check bullet not found')
changelog.write_text(text, encoding='utf-8')
print('CHANGELOG.md updated')

patch('README.md', [
    ('- **Checksums:** `SHA256SUMS.txt` covers all the files above. The release files match this checksum file.',
     r'-\s+\*\*Checksums:\*\*\s+`SHA256SUMS\.txt`\s+covers\s+all\s+the\s+files\s+above\.'),
])

patch('TESTING-DEMO.md', [
    ('The 12.5.0 files on the GitHub release come from workflow run `51447355905` and match `SHA256SUMS.txt`.',
     r'The\s+12\.5\.0\s+files\s+on\s+the\s+GitHub\s+release\s+come\s+from\s+those\s+tested\s+artifacts\s+and\s+match\s+`SHA256SUMS\.txt`\.'),
])

patch('desktop/README.md', [
    ('The 12.5.0 release files come from run `51447355905` and match `SHA256SUMS.txt`.',
     r'The\s+workflow\s+is\s+started\s+by\s+hand\s+from\s+the\s+Actions\s+tab;\s+set\s+`publish_release`\s+to\s+publish\s+the\s+tested\s+files\s+to\s+GitHub\s+release\s+12\.5\.0\s+from\s+`main`\.'),
])

print('docs patch complete')
