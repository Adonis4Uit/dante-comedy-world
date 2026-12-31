# coda di lavori: riprende quelli a metà. riga: nome|immagine|passi|gettoni|seme
. ~/m3/prepara.sh; cd ~/m3; F0=$(date +%s)
while IFS='|' read -r n i p t s; do [ -f out/$n/forma.ply ] && continue; [ $(( $(date +%s) - F0 )) -gt 560 ] && { echo "basta per ora"; break; }; echo "== $n"; PASSI=$p TOK=$t SEME=$s FINO=256 python sg.py $n $i 2>&1 | grep --line-buffered -v Warn; done < ~/m3/coda.txt; echo fine
