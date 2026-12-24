cd /home/user/filme;B=/home/user/cine/v/bin/python;export EXTRA=1
g(){ grep -a --line-buffered 'TEMPO\|^Q\|FIM\|Error\|NAO' | grep -a --line-buffered -v CUEW >> fila.log; }
while ! grep -q '^TUDO' fila.log;do sleep 5;done
for f in p l;do for m in prof cor;do $B filme33.py $f $m 2>&1 | g;done;done
echo ACABOU >> fila.log
