#!/usr/bin/env python3
"""Build the homepage bookshelf from the app's spine photos and ornaments.

Edit SHELVES, then run: python3 scripts/build-shelf.py
Spines come from ~/dev/bookApp/Resources/WidgetSpines, ornaments from the app's SpineAssets.
The markup goes between <!-- shelf:start --> and <!-- shelf:end --> in index.html.
"""
import hashlib, os, re
from PIL import Image

APP = os.path.expanduser('~/dev/bookApp')
SPINES = f'{APP}/Resources/WidgetSpines'
ORNAMENTS = f'{APP}/Sources/App/SpineAssets.xcassets'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = f'{ROOT}/assets/shelf'
H = 320  # stored image height (about 1.4x the largest display height)

# "o:name:scale" is an ornament; "name!" leans against its neighbour.
SHELVES = [
    "fourth-wing iron-flame onyx-storm o:bust:0.62 a-court-of-thorns-and-roses a-court-of-mist-and-fury a-court-of-wings-and-ruin "
    "a-court-of-silver-flames the-song-of-achilles circe seven-husbands daisy-jones-the-six malibu-rising carrie-soto-is-back "
    "o:fern:0.72 book-lovers beach-read happy-place funny-story people-we-meet-on-vacation the-love-hypothesis love-theoretically "
    "red-white-royal-blue one-last-stop normal-people lessons-in-chemistry!",
    "the-housemaid the-silent-patient gone-girl it-ends-with-us reminders-of-him o:candlestick:0.6 babel ninth-house addie-larue "
    "six-of-crows crooked-kingdom the-cruel-prince red-rising golden-son project-hail-mary the-martian o:cat:0.5 the-hobbit "
    "the-fellowship-of-the-ring the-two-towers the-return-of-the-king pride-and-prejudice jane-eyre the-secret-history "
    "crawdads nightingale station-eleven dune mistborn-final-empire the-name-of-the-wind educated o:vase:0.55",
]

def title(slug):
    return slug.replace('-', ' ').title().replace(' And ', ' and ').replace(' Of ', ' of ').replace(' The ', ' the ')

def height(slug):  # books differ in height; keep it stable between builds
    return 0.8 + int(hashlib.md5(slug.encode()).hexdigest()[:4], 16) % 18 / 100

def spine(slug):
    dst = f'{OUT}/{slug}.webp'
    if not os.path.exists(dst):
        im = Image.open(f'{SPINES}/{slug}-spine.jpg').convert('RGB')
        im.resize((round(im.width * H / im.height), H), Image.LANCZOS).save(dst, 'WEBP', quality=80, method=6)
    return Image.open(dst).size

def ornament(name):
    dst = f'{OUT}/o-{name}.webp'
    if not os.path.exists(dst):
        im = Image.open(f'{ORNAMENTS}/ornament-{name}.imageset/ornament.png').convert('RGBA')
        im = im.crop(im.getbbox())
        im.resize((round(im.width * H / im.height), H), Image.LANCZOS).save(dst, 'WEBP', quality=82, method=6)
    return Image.open(dst).size

os.makedirs(OUT, exist_ok=True)
rows = []
for line in SHELVES:
    items = []
    for tok in line.split():
        if tok.startswith('o:'):
            _, name, scale = tok.split(':')
            w, h = ornament(name)
            items.append(f'<span class="thing" style="--s:{scale}"><img src="assets/shelf/o-{name}.webp" width="{w}" height="{h}" alt=""></span>')
        else:
            lean = tok.endswith('!')
            slug = tok.rstrip('!')
            w, h = spine(slug)
            cls = 'book lean' if lean else 'book'
            items.append(f'<span class="{cls}" style="--s:{height(slug):.2f}"><img src="assets/shelf/{slug}.webp" width="{w}" height="{h}" alt="{title(slug)}"></span>')
    rows.append('<div class="shelf">' + ''.join(items) + '</div><div class="board"></div>')

markup = '\n'.join(rows)
p = f'{ROOT}/index.html'
s = open(p).read()
s, n = re.subn(r'(<!-- shelf:start -->).*?(<!-- shelf:end -->)', lambda m: m.group(1) + '\n' + markup + '\n' + m.group(2), s, flags=re.S)
assert n == 1, 'shelf markers not found in index.html'
open(p, 'w').write(s)
print('shelf built:', sum(l.count(' ') + 1 for l in SHELVES), 'items')
