from pathlib import Path
from PIL import Image,ImageChops
import cairosvg,json
root=Path(__file__).resolve().parents[1];p=root/'public'/'assets'
a=(p/'image-a.svg').read_text()
changes=['<path d="M443 162L449 168L459 157"/>','<path d="M551 370V324" stroke="#d7a54a" stroke-width="7" stroke-linecap="round"/>','<rect x="678" y="276" width="29" height="77" rx="2" fill="#0b99c4"/><rect x="685" y="289" width="15" height="29" rx="2" fill="#fff"/><circle cx="692" cy="339" r="4" fill="#d2edf4"/>']
b=a
for c in changes:
 assert b.count(c)==1
 b=b.replace(c,'')
for name,text in [('easy-a',a),('easy-b',b)]:
 (p/f'{name}.svg').write_text(text);cairosvg.svg2png(bytestring=text.encode(),write_to=str(p/f'{name}.png'))
d=ImageChops.difference(Image.open(p/'easy-a.png').convert('RGB'),Image.open(p/'easy-b.png').convert('RGB'))
regions=[(428,121,96,88),(509,312,92,94),(642,260,100,104)];counts=[0]*3;outside=0
for y in range(600):
 for x in range(800):
  if d.getpixel((x,y))!=(0,0,0):
   ids=[i for i,(rx,ry,w,h) in enumerate(regions) if rx<=x<rx+w and ry<=y<ry+h]
   if len(ids)!=1:outside+=1
   else:counts[ids[0]]+=1
assert outside==0 and all(counts)
report={'differences':3,'changed_pixels':counts,'outside_regions':outside,'result':'PASS'}
(root.parent/'design'/'easy-verification.json').write_text(json.dumps(report,indent=2));print(report)
