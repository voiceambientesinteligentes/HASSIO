cd /home/user/cine
f(){ ./v/bin/python rende.py --toma $1 --fmt $2 --spp $3 --esc $4 --saida $5 $6 2>&1 | grep -a 'TEMPO\|Error' | sed "s/^/$5 /" >> lote.log; }
f ext p 128 1 extp
f ext l 128 1 extl
f sala p 80 .8334 salap
f cinema p 72 .8334 cinemap
f suite p 80 .8334 suitep
f sala l 80 .8334 salal
f cinema l 72 .8334 cinemal
f suite l 80 .8334 suitel
f ext p 64 1 extpc --cortina
f ext l 64 1 extlc --cortina
echo FIM >> lote.log
