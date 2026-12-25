"""Builds the small lettering files. Needs fonttools and brotli, and the original fonts in one folder:

  python fonts/subset.py ORIGINALS

  PlayfairDisplay-Cyrillic-BlackItalic.woff2   @fontsource/playfair-display, cyrillic 900 italic
  MaShanZheng-Regular.ttf, ShipporiMinchoB1-ExtraBold.ttf, Rakkas-Regular.ttf, RozhaOne-Regular.ttf
                                               github.com/google/fonts

The files are renamed: an SIL OFL font that was changed may not carry a reserved name.
fonts/characters.json lists the Chinese characters that get in; the build puts the same list into the script.
"""
import json, os, sys
from fontTools import subset
from fontTools.ttLib import TTFont

here = os.path.dirname(os.path.abspath(__file__))
chars = json.load(open(os.path.join(here, 'characters.json'), encoding='utf8'))
span = lambda *r: ''.join(chr(c) for a, b in r for c in range(a, b + 1))
digits = '0123456789 !.,-'

JOBS = {
    'cyrl': ('PlayfairDisplay-Cyrillic-BlackItalic.woff2', span((0x400, 0x45f)) + '\u0490\u0491', ['kern', 'liga', 'ccmp', 'mark', 'locl']),
    'hans': ('MaShanZheng-Regular.ttf', chars['hans'] + digits + '，。！', ['kern', 'liga']),
    'jpan': ('ShipporiMinchoB1-ExtraBold.ttf', chars['jpan'] + span((0x3041, 0x3096), (0x309b, 0x309f), (0x30a1, 0x30fe)) + '、。！', ['kern', 'liga', 'ccmp']),
    'arab': ('Rakkas-Regular.ttf', span((0x621, 0x63a), (0x640, 0x652), (0x660, 0x669), (0x6f0, 0x6f9)) + 'پچژگکی،؟ !', ['*']),
    'deva': ('RozhaOne-Regular.ttf', span((0x900, 0x97f)) + ' !\u200c\u200d', ['*']),
}
for key, (path, text, features) in JOBS.items():
    font = TTFont(os.path.join(sys.argv[1], path))
    o = subset.Options()
    o.hinting, o.layout_features, o.name_IDs, o.notdef_outline, o.drop_tables = False, features, ['*'], False, o.drop_tables + ['FFTM', 'STAT']
    s = subset.Subsetter(o)
    s.populate(text=text)
    s.subset(font)
    name = 'LF Display ' + key.title()
    for n in list(font['name'].names):
        if n.nameID in (1, 4): n.string = name
        elif n.nameID in (3, 6): n.string = name.replace(' ', '')
        elif n.nameID not in (0, 2, 5, 13, 14): font['name'].names.remove(n)
    font.flavor = 'woff2'
    out = os.path.join(here, 'lf-%s.woff2' % key)
    font.save(out)
    print(key, os.path.getsize(out), 'bytes', len(font.getBestCmap()), 'characters')
