from pathlib import Path

path = Path('.github/release-notes-12.5.0.md')
text = path.read_text(encoding='utf-8')
old_a = 'Checks run on real Windows Server 2022 and 2025 GitHub runners.'
new_a = ('The public 12.4.0 check runs on real Windows Server 2022 and 2025 GitHub runners. '
         'The new Windows 12.5.0 packages are built and checked on a real Windows Server 2025 runner.')
old_b = '- Built and checked on GitHub Actions Windows Server 2022 and 2025 runners.'
new_b = ('- Built and checked on GitHub Actions runners: Windows Server 2022 and 2025 for the public 12.4.0 check, '
         'Windows Server 2025 for the new Windows packages, Ubuntu 24.04 for the Linux and Chromebook packages, '
         'and macOS for the universal packages.')
assert old_a in text, 'release notes text A missing'
assert old_b in text, 'release notes text B missing'
text = text.replace(old_a, new_a).replace(old_b, new_b)
path.write_text(text, encoding='utf-8')
print('release notes updated')
