cd /home/user/filme;B=/home/user/cine/v/bin/python
g(){ grep -a --line-buffered 'TEMPO\|^Q\|FIM\|Error\|NAO' | grep -a --line-buffered -v CUEW >> fila.log; }
for f in p l;do
[ -f s33/ext$f.json ] || $B rende33.py ext $f 88 2>&1 | g
[ -f s33/ext${f}c.json ] || $B rende33.py ext $f 48 --cortina 2>&1 | g
for t in sala cozinha suite cinema;do [ -f s33/$t$f.json ] || $B rende33.py $t $f 72 2>&1 | g;done
$B filme33.py $f prof 2>&1 | g
$B filme33.py $f cor 2>&1 | g
done
echo TUDO >> fila.log
