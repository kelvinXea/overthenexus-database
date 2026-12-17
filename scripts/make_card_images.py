"""Resizes the rendered cards of the data repo into static/<kind>/<es|en>/<id>.webp.

Usage: python3 -I scripts/make_card_images.py <salida dir> <list|thumbs|cards>...
list: 82x120 from miniaturas/ (rows of the search, shown at 60 px high), English only. thumbs: copy of miniaturas/.
cards: 465 px wide from cartas/. Read-only on <salida dir>; skips existing files.
"""

import shutil
import sys
from pathlib import Path

from PIL import Image

KINDS = {
    "list": ("miniaturas", (82, 120)),
    "thumbs": ("miniaturas", None),
    "cards": ("cartas", (465, None)),
}
STATIC = Path(__file__).resolve().parent.parent / "static"


def convert(source: Path, target: Path, size) -> None:
    if size is None:
        shutil.copyfile(source, target)
        return
    image = Image.open(source)
    width, height = size
    if height is None:
        height = round(image.height * width / image.width)
    image.resize((width, height), Image.LANCZOS).save(target, quality=80, method=6)


def main() -> None:
    root = Path(sys.argv[1])
    for kind in sys.argv[2:]:
        folder, size = KINDS[kind]
        for lang in ("en",) if kind == "list" else ("es", "en"):
            (STATIC / kind / lang).mkdir(parents=True, exist_ok=True)
            done = 0
            for source in sorted((root / folder / lang).glob("*.webp")):
                target = STATIC / kind / lang / source.name
                if not target.exists():
                    convert(source, target, size)
                    done += 1
            print(f"{kind}/{lang}: {done} new")


main()
