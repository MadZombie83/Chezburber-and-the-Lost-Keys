from pathlib import Path
from base64 import b64encode
import shutil

root = Path(__file__).resolve().parent
s = (root / 'index.html').read_text(encoding='utf-8')
for f in ['art.js','crew.js','hands.js','midi.js','guard.js','profiles.js','audio.js','voice-manifest.js','voices.js','adventure.js','workshop.js','kingdom.js','rewards.js','learn.js','race.js','game.js']:
 s = s.replace('<script src="' + f + '"></script>', '<script>' + (root / f).read_text(encoding='utf-8') + '</script>')
s = s.replace('duo.jpg', 'data:image/jpeg;base64,' + b64encode((root / 'duo.jpg').read_bytes()).decode())
s = s.replace('url(title.jpg)', 'url(data:image/jpeg;base64,' + b64encode((root / 'title.jpg').read_bytes()).decode() + ')')
s = s.replace('src="coach.mp4"', 'src="data:video/mp4;base64,' + b64encode((root / 'coach.mp4').read_bytes()).decode() + '"')
(root / 'LostKeys.html').write_text(s, encoding='utf-8')
desktop = root / 'desktop' / 'app'
desktop.mkdir(parents=True, exist_ok=True)
shutil.copyfile(root / 'LostKeys.html', desktop / 'LostKeys.html')
