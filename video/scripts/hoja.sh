#!/bin/sh
# Hoja de cuadros para revisar: sh scripts/hoja.sh Composicion salida.png 1.5 9 30.2 ...   (segundos)
id=$1; out=$2; shift 2; rm -rf out/hoja out/bundle; mkdir -p out/hoja
npx remotion bundle --out-dir out/bundle --log=error >/dev/null 2>&1
for s in "$@"; do python -c "print(round($s*30))"; done | tr -d '\r' | xargs -P 4 -I{} sh -c 'npx remotion still out/bundle '"$id"' out/hoja/$(printf %05d {}).png --frame={} --scale=0.36 --log=error >/dev/null 2>&1'
python -c "
import sys,glob
from PIL import Image
i=[Image.open(f).convert('RGB') for f in sorted(glob.glob('out/hoja/*.png'))]; c=min(5,len(i)); w,h=i[0].size
o=Image.new('RGB',(w*c,h*-(-len(i)//c)))
for k,im in enumerate(i): o.paste(im,(k%c*w,k//c*h))
o.save(sys.argv[1]); print(len(i),'cuadros')" "$out"
