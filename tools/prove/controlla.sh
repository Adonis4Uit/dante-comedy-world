#!/bin/bash
# Costruisce index.html e gestore.html e controlla la sintassi. Uso: bash tools/prove/controlla.sh   (deve finire con «sintassi ok»)
cd "$(dirname "$0")/../.." && python3 tools/build.py && node -e '
const fs = require("fs"); let ok = true;
for (const f of ["index.html", "gestore.html"]) for (const m of fs.readFileSync(f, "utf8").matchAll(/<script>([^]*?)<\/script>/g)) { try { new Function(m[1]); } catch (e) { ok = false; console.log("ERRORE in " + f + ":", e.message); } }
if (ok) console.log("sintassi ok"); else process.exit(1);'
