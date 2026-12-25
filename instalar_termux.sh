#!/data/data/com.termux/files/usr/bin/bash
# Instala o J.A.R.V.I.S. no Termux. Uso: bash instalar_termux.sh   (dentro da pasta do Jarvis)
set -eu
AQUI="$(cd "$(dirname "$0")" && pwd)"
pergunta() { read -r -p "$1 [s/N] " r; [ "$r" = "s" ] || [ "$r" = "S" ]; }

echo "== Pacotes (python, git, nodejs, termux-api)"
pkg update -y
pkg install -y python git nodejs termux-api

if [ "$AQUI" != "$HOME/jarvis" ] && [ ! -e "$HOME/jarvis" ]; then
  ln -s "$AQUI" "$HOME/jarvis"
  echo "Atalho criado: ~/jarvis -> $AQUI"
fi

echo "== Comando 'jarvis'"
printf '#!/data/data/com.termux/files/usr/bin/sh\nexec bash "%s/start.sh"\n' "$AQUI" > "$PREFIX/bin/jarvis"
chmod +x "$PREFIX/bin/jarvis"

echo "== Atalho do widget (app Termux:Widget)"
mkdir -p "$HOME/.shortcuts"
cp "$PREFIX/bin/jarvis" "$HOME/.shortcuts/Jarvis"

if pergunta "Ligar o Jarvis sozinho quando o celular ligar? (precisa do app Termux:Boot)"; then
  mkdir -p "$HOME/.termux/boot"
  cp "$PREFIX/bin/jarvis" "$HOME/.termux/boot/jarvis"
fi

echo
echo "O app Android pode iniciar o servidor por voce. Isso exige 'allow-external-apps',"
echo "que deixa apps com a permissao RUN_COMMAND (concedida por voce) rodarem comandos no Termux."
if pergunta "Ativar?"; then
  mkdir -p "$HOME/.termux"
  grep -qs '^allow-external-apps *= *true' "$HOME/.termux/termux.properties" || echo 'allow-external-apps = true' >> "$HOME/.termux/termux.properties"
  termux-reload-settings 2>/dev/null || true
fi

if pergunta "Instalar tambem a ponte do WhatsApp agora? (nao oficial; risco de bloqueio do numero)"; then
  (cd "$AQUI/ponte" && npm install)
fi

echo
echo "Pronto. Digite: jarvis"
echo "Depois abra o app J.A.R.V.I.S. ou http://127.0.0.1:8765, crie a senha e cole a chave em SISTEMA > CHAVES."
