# Mettere il gioco su un sito

## Sito qualunque (solo file)
1. Scarica `…-web.zip` dalla [Release](https://github.com/Adonis4Uit/dante-comedy-world/releases/latest).
2. Estrai tutto in una cartella del sito, per esempio `/dante/`.
3. Apri l'indirizzo. Con **https** si può anche installare come app.

Tutto funziona, tranne i salvataggi col codice, che hanno bisogno di Node.js.

```bash
V=0.1.21; D=/var/www/html/dante
curl -LO "https://github.com/Adonis4Uit/dante-comedy-world/releases/download/v$V/Dante-Comedy-World-$V-web.zip"
mkdir -p "$D" && unzip -o "Dante-Comedy-World-$V-web.zip" -d "$D"
```

**nginx**
```nginx
location /dante/ {
    alias /var/www/html/dante/;
    index index.html;
    gzip on; gzip_types text/html application/javascript application/json;
    add_header X-Content-Type-Options nosniff;
}
```
**Apache** (`.htaccess` nella cartella)
```apache
AddType application/manifest+json .webmanifest
<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE text/html application/javascript application/json
</IfModule>
```
**Caddy**
```
example.com {
    root * /var/www/html
    encode zstd gzip
    file_server
}
```

## Sito Node.js, coi salvataggi
```
sito/
├─ server.js
└─ dantecomedyworld/
   ├─ dante.js         (è sito/dante.js di questa repo)
   ├─ gioco/           (il contenuto dello zip web)
   ├─ salvataggi/      (si crea da sola)
   └─ pacchetti/       (si crea da sola)
```
Nel server bastano due righe:
```js
let DANTE = null; try { DANTE = require('./dantecomedyworld/dante.js')({ dir: path.join(__dirname, 'dantecomedyworld') }); } catch (e) { console.log(e.message); }
// dentro la funzione che risponde alle richieste, prima delle altre pagine:
if (DANTE && DANTE(req, res, reqPath)) return;
```
`reqPath` è l'indirizzo senza la parte dopo il punto di domanda. Se il modulo manca, il resto del sito va avanti lo stesso.

### Server minimo, per provare
```js
const http = require('http'), path = require('path');
const DANTE = require('./dantecomedyworld/dante.js')({ dir: path.join(__dirname, 'dantecomedyworld') });
http.createServer((q, r) => { if (DANTE(q, r, q.url.split('?')[0])) return; r.writeHead(302, { Location: '/dantecomedyworld/' }); r.end(); }).listen(8080);
```
```
node server.js      →  http://localhost:8080/dantecomedyworld/
```

## Aggiornare senza rischi
```bash
cp -r dantecomedyworld/gioco ~/backups/dante-gioco.$(date +%Y%m%d%H%M%S)   # prima la copia
unzip -oq web.zip -d dantecomedyworld/gioco                                # poi i file nuovi
cat dantecomedyworld/gioco/versione.json                                   # e si controlla
```
`salvataggi/` e `pacchetti/` non si toccano mai. Non serve riavviare, a meno che sia cambiato `dante.js`.

## Pubblicare mod per tutti
Si accende solo creando a mano `dantecomedyworld/password-gestore.txt` (una riga, almeno 10 caratteri). Vedi [sito/LEGGIMI.md](../../sito/LEGGIMI.md).
