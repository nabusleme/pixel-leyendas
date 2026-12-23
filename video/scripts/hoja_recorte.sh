#!/bin/sh
# Cuadros con las zonas visibles marcadas (verde: celular alargado, rojo: iPad).  sh scripts/hoja_recorte.sh carpeta_bundle Composicion salida.png 1.5 9 ...
b=$1; id=$2; out=$3; shift 3; d=out/hoja-$id; mkdir -p $d
python -c "import sys;print('\n'.join(str(round(float(s)*30)) for s in sys.argv[1:]))" "$@" | tr -d '\r' > $d/lista.txt
xargs -P 3 -I{} sh -c 'npx remotion still '"$b $id $d"'/$(printf %05d {}).png --frame={} --scale=0.25 --log=error >/dev/null 2>&1' < $d/lista.txt
python -c "
import sys
from PIL import Image, ImageDraw
n=[int(x) for x in open(sys.argv[1]+'/lista.txt')]; o=Image.new('RGB',(270*8,480*-(-len(n)//8)))
for k,x in enumerate(n):
    i=Image.open(f'{sys.argv[1]}/{x:05d}.png').convert('RGB').resize((270,480)); d=ImageDraw.Draw(i)
    d.rectangle((27,0,243,479),outline=(0,255,0)); d.rectangle((0,60,269,420),outline=(255,60,60)); o.paste(i,(k%8*270,k//8*480))
o.save(sys.argv[2])" $d "$out"
