# Builds the store upload artifacts and drops each one in its store folder.
#
#   pod-item-links-<version>.zip  -> store/chrome, store/edge, store/opera
#   pod-item-links-<version>.xpi  -> store/firefox   (byte-identical copy)
#
# Version comes from manifest.json. Entries use forward slashes with no
# directory records and manifest.json at the root, which is what the store
# uploaders expect. Each store/<name>/listing.md is hand-written and is left
# alone; only the artifacts are (re)generated.
import json, shutil, zipfile
from pathlib import Path

FILES = ['manifest.json', 'content.js', 'card.js', 'tooltip.css',
         'shared/item-codec.js', 'icons/16.png', 'icons/48.png', 'icons/128.png']
ZIP_STORES = ['chrome', 'edge', 'opera']   # Chromium: identical zip
XPI_STORES = ['firefox']                   # AMO wants the .xpi extension

root = Path(__file__).parent
version = json.loads((root / 'manifest.json').read_text(encoding='utf-8'))['version']
zip_path = root / f'pod-item-links-{version}.zip'
xpi_path = zip_path.with_suffix('.xpi')

with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as z:
    for f in FILES:
        z.write(root / f, f)
shutil.copyfile(zip_path, xpi_path)

with zipfile.ZipFile(zip_path) as z:
    assert z.namelist()[0] == 'manifest.json', z.namelist()
    assert not z.testzip(), 'corrupt archive'

shots = sorted((root / 'store' / 'chrome' / 'screenshots').glob('*.png'))

for store, art in [(s, zip_path) for s in ZIP_STORES] + [(s, xpi_path) for s in XPI_STORES]:
    d = root / 'store' / store
    (d / 'screenshots').mkdir(parents=True, exist_ok=True)
    for stale in d.glob('pod-item-links-*'):          # drop superseded versions
        if stale.name != art.name:
            stale.unlink()
    shutil.copyfile(art, d / art.name)
    if store != 'chrome':   # every store takes the same 1280x800 shots
        for s in shots:
            shutil.copyfile(s, d / 'screenshots' / s.name)
    print(f'store/{store}/{art.name}  (+{len(shots)} screenshots)')
