"""Cut LXGW WenKai (SIL OFL 1.1) down to the characters used in headings and room notes.
Run after changing titles: python3 scripts/art/subset-font.py <LXGWWenKai-Medium.ttf>"""
import json, pathlib, re, string, subprocess, sys
root = pathlib.Path(__file__).resolve().parents[2]
text = ''.join(p.read_text() for p in (root / 'site' / 'i18n').glob('*.json'))
text += ''.join(re.findall(r'^\| \[([^\]]+)\]', (root / 'README.md').read_text(), re.M))
text += string.printable + ''.join(map(chr, [*range(0xA0, 0x180), *range(0x400, 0x460)])) + '，。、；：？！「」（）《》·—…’“”'
chars = ''.join(sorted({c for c in text if c.isprintable() and not '\u0600' <= c <= '\u06ff'}))
out = root / 'design-system' / 'fonts' / 'house-kai.woff2'
subprocess.run([sys.executable, '-m', 'fontTools.subset', sys.argv[1], f'--text={chars}', '--flavor=woff2', f'--output-file={out}', '--layout-features=*'], check=True)
print(len(chars), 'characters', out.stat().st_size // 1024, 'KB')
