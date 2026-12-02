"""Assemble the Huanglou website and verify the original bytes of large assets."""
import hashlib
import json
import shutil
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
media = root / ".github/media"
target = Path(sys.argv[1]).resolve()
shutil.copytree(root / "site", target)
manifest = json.loads((media / "manifest.json").read_text(encoding="utf-8"))

for name, asset in manifest.items():
    destination = target / name
    destination.parent.mkdir(parents=True, exist_ok=True)
    digest = hashlib.sha256()
    with destination.open("wb") as output:
        for part_name in asset["parts"]:
            with (media / part_name).open("rb") as part:
                for block in iter(lambda: part.read(1024**2), b""):
                    output.write(block)
                    digest.update(block)
    if destination.stat().st_size != asset["bytes"] or digest.hexdigest() != asset["sha256"]:
        raise SystemExit(f"Checksum or size mismatch for {name}")

config = json.loads((target / "config（工程配置）/site.config.json").read_text(encoding="utf-8"))
opening = config["introVideo"]
if manifest[opening["path"]]["sha256"] != opening["sha256"].lower():
    raise SystemExit("Opening video differs from the selected exhibition version.")
print(f"Verified {len(manifest)} files, including opening video {opening['sha256']}")

