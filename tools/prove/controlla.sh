#!/bin/bash
# Costruisce index.html e controlla la sintassi. Uso: bash tools/prove/controlla.sh   (deve finire con «sintassi ok»)
cd "$(dirname "$0")/../.." && python3 tools/build.py && node -e '
const s = require("fs").readFileSync("index.html", "utf8"), a = s.indexOf("<script>") + 8;
try { new Function(s.slice(a, s.lastIndexOf("</script>"))); console.log("sintassi ok"); } catch (e) { console.log("ERRORE:", e.message); process.exit(1); }'
