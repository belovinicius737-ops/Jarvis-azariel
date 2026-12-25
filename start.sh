#!/data/data/com.termux/files/usr/bin/bash
# Sobe o servidor local do J.A.R.V.I.S. em http://127.0.0.1:8765 (reinicia sozinho apos uma atualizacao).
set -u
cd "$(dirname "$0")" || exit 1
[ -f publico/index.html ] || { echo "publico/index.html nao esta aqui. Copie a pasta inteira."; exit 1; }
PY="$(command -v python3 || command -v python)" || { echo "Instale: pkg install -y python"; exit 1; }
if [ ! -f .env ]; then
  cp .env.exemplo .env && chmod 600 .env
  echo "Criei .env. Voce pode colar a chave da Groq pelo HUD: SISTEMA > CHAVES."
fi
[ -d ponte/node_modules ] || echo "WhatsApp: para usar, rode UMA vez: pkg install -y nodejs && (cd ponte && npm install)"
command -v termux-wake-lock >/dev/null 2>&1 && termux-wake-lock
while true; do
  "$PY" server.py
  c=$?
  [ "$c" -eq 75 ] || exit "$c"
  echo "Reiniciando apos atualizacao..."
  sleep 1
done
