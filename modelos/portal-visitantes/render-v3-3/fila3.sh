cd /home/user/filme;B=/home/user/cine/v/bin/python
A="ext-suite ext-cinema sala-cinema";Z="ext-cozinha suite-cozinha cinema-cozinha"
g(){ grep -a --line-buffered '^Q\|FIM\|Error\|NAO' | grep -a --line-buffered -v CUEW >> fila3.log; }
for x in "" 1;do for f in p l;do for s in "$A" "$Z";do for m in prof cor;do EXTRA=$x SO="$s" $B filme33.py $f $m 2>&1 | g;done;done;done;done
echo ACABOU >> fila3.log
