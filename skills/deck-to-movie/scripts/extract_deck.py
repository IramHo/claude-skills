#!/usr/bin/env python3
"""Read a .pptx: text, speaker notes and images of every slide, in slide order.

    python3 extract_deck.py deck.pptx MOVIE_DIR

Writes MOVIE_DIR/deck.json and copies images to MOVIE_DIR/public/assets/sNN-K.ext.
Images that repeat on more than half of the slides (logos, corner decorations) are copied once, as common-K.ext.
Needs only the Python standard library.
"""
import json
import posixpath
import sys
import zipfile
from collections import Counter
from pathlib import Path
from xml.etree import ElementTree as ET

A = '{http://schemas.openxmlformats.org/drawingml/2006/main}'
P = '{http://schemas.openxmlformats.org/presentationml/2006/main}'
R = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}'
SVG = '{http://schemas.microsoft.com/office/drawing/2016/SVG/main}svgBlip'
USABLE = {'.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp'}


def rels(z, part):
    """Relationship id -> (type, target path) of a part."""
    path = posixpath.join(posixpath.dirname(part), '_rels', posixpath.basename(part) + '.rels')
    if path not in z.namelist():
        return {}
    out = {}
    for r in ET.fromstring(z.read(path)):
        if r.get('TargetMode') != 'External':
            target = posixpath.normpath(posixpath.join('/', posixpath.dirname(part), r.get('Target'))).lstrip('/')
            out[r.get('Id')] = (r.get('Type').rsplit('/', 1)[1], target)
    return out


def paragraphs(el):
    texts = (''.join(t.text or '' for t in p.iter(A + 't')).strip() for p in el.iter(A + 'p'))
    return [t for t in texts if t]


def placeholder(sp):
    ph = sp.find(f'{P}nvSpPr/{P}nvPr/{P}ph')
    return None if ph is None else ph.get('type', 'body')


def read_slide(z, part):
    root, rel = ET.fromstring(z.read(part)), rels(z, part)
    title, text = '', []
    for el in root.iter():
        if el.tag == P + 'sp':
            if placeholder(el) in ('title', 'ctrTitle') and not title:
                title = ' '.join(paragraphs(el))
            else:
                text += paragraphs(el)
        elif el.tag == A + 'tbl':
            text += [' | '.join(' '.join(paragraphs(c)) for c in row.iter(A + 'tc')) for row in el.iter(A + 'tr')]
    images = []
    for blip in root.iter(A + 'blip'):
        svg = next(blip.iter(SVG), None)  # the sharp original, when PowerPoint kept one
        rid = (svg if svg is not None else blip).get(R + 'embed')
        if rid in rel and rel[rid][1] not in images:
            images.append(rel[rid][1])
    notes = []
    for kind, target in rel.values():
        if kind == 'notesSlide':
            for sp in ET.fromstring(z.read(target)).iter(P + 'sp'):
                if placeholder(sp) == 'body':
                    notes += paragraphs(sp)
    return {'title': title, 'text': text, 'notes': notes, 'images': images, 'hidden': root.get('show') == '0'}


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    movie = Path(sys.argv[2])
    assets = movie / 'public' / 'assets'
    assets.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(sys.argv[1]) as z:
        main_part = 'ppt/presentation.xml'
        rel = rels(z, main_part)
        order = [rel[s.get(R + 'id')][1] for s in ET.fromstring(z.read(main_part)).iter(P + 'sldId')]
        slides = [read_slide(z, part) for part in order]
        uses = Counter(i for s in slides for i in s['images'])
        common = [i for i, n in uses.items() if n > 2 and n > len(slides) / 2]
        copied = {}

        def copy(src, name):
            ext = posixpath.splitext(src)[1].lower()
            if ext not in USABLE:
                print(f'warning: skipped {src} ({ext} cannot be shown in the movie; export it as PNG)', file=sys.stderr)
                return None
            if src not in copied:
                (assets / (name + ext)).write_bytes(z.read(src))
                copied[src] = name + ext
            return copied[src]

        for k, src in enumerate(common, 1):
            copy(src, f'common-{k}')
        for n, s in enumerate(slides, 1):
            own = [i for i in s['images'] if i not in common]
            s['images'] = [f for k, i in enumerate(own, 1) if (f := copy(i, f's{n:02d}-{k}'))]
    deck = [{'slide': n, **s} for n, s in enumerate(slides, 1)]
    (movie / 'deck.json').write_text(json.dumps(deck, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
    print(f'{len(deck)} slides, {len(copied)} images, notes on {sum(bool(s["notes"]) for s in deck)} slides -> {movie / "deck.json"}')


if __name__ == '__main__':
    main()
