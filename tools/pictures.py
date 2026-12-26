"""Filter output (PNG) -> website pictures. python3 tools/pictures.py <looks out> <webA out> <webB out> <webC out>"""
import json, os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); IMG = os.path.join(HERE, '..', 'public', 'img')
looks_dir, *seq = sys.argv[1:]; FACES = ['yellow', 'mic', 'peach', 'pink', 'blue', 'w1']
MIDDLE = {'yellow': (400, 440), 'mic': (350, 500), 'peach': (440, 640), 'pink': (340, 560), 'blue': (370, 590), 'w1': (385, 600)}  # of the face
LOOKS = 'original natural fair sweet doll glam bridal everyday party handsome'.split()
def save(im, name, q=80): p = os.path.join(IMG, name); os.makedirs(os.path.dirname(p), exist_ok=True); im.save(p, 'WEBP', quality=q, method=6)
grounds = {}
for f in FACES:
    for l in LOOKS: save(Image.open(f'{looks_dir}/{f}__{l}.png').convert('RGB'), f'looks/{f}-{l}.webp')
    im = Image.open(f'{looks_dir}/{f}__original.png').convert('RGB'); x, y = MIDDLE[f]; save(im.crop((x - 280, y - 280, x + 280, y + 280)).resize((160, 160), Image.LANCZOS), f'faces/{f}.webp')
    px = sorted(im.resize((72, 128)).crop((0, 0, 72, 20)).get_flattened_data(), key=sum); grounds[f] = '#%02X%02X%02X' % px[int(len(px) * .8)]
print(grounds)
for d in seq:
    for n in sorted(os.listdir(d)):
        if not n.endswith('.png'): continue
        im = Image.open(f'{d}/{n}').convert('RGB'); k = n[:-4]
        if k.startswith('f_'): save(im.crop((0, 60, 720, 960)).resize((288, 360), Image.LANCZOS), f'filters/{k[2:]}.webp', 78)
        else: save(im.crop((0, 100, 720, 1000)), f'sliders/{k[2:] if k.startswith("s_") else k}.webp', 80)
