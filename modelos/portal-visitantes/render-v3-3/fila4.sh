# depois da fila3: último quadro exato dos trechos cuja duração não cai num múltiplo de 6
cd /home/user/filme;while ! grep -q ACABOU fila3.log;do sleep 3;done
for f in p l;do for s in "ext-suite ext-cinema sala-cinema" "suite-cozinha";do for m in prof cor;do EXTRA=1 SO="$s" /home/user/cine/v/bin/python filme33.py $f $m 2>&1 | grep -a --line-buffered '^Q\|FIM\|Error' | grep -a --line-buffered -v CUEW >> fila3.log;done;done;done
echo TUDO4 >> fila3.log
