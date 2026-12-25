# J.A.R.V.I.S. v6 · modo horizontal

HUD holográfico para Android (Termux + app próprio ou navegador) com servidor Python local e **Groq** como único provedor de IA (`openai/gpt-oss-120b`).
Só funciona **na horizontal** (em retrato aparece "GIRE O APARELHO").

## Instalar (Termux)
Use o Termux do **F-Droid** (a versão da Play Store é antiga).
```bash
# copie a pasta do ZIP para o Termux e entre nela
termux-setup-storage
cp -r ~/storage/downloads/jarvis-visual-v6 ~/jarvis   # ajuste se extraiu em outro lugar
cd ~/jarvis
bash instalar_termux.sh      # pacotes, comando "jarvis", widget e (se quiser) início no boot
jarvis                       # sobe o servidor
```
Abra `http://127.0.0.1:8765`. Na primeira tela **você cria a senha** (mín. 6). Depois cole a chave da Groq em **SISTEMA › CHAVES**.

## Virar aplicativo
**A) APK (app de verdade)**
1. Crie um repositório **privado** no seu GitHub e envie a pasta:
   ```bash
   cd ~/jarvis
   git init && git add . && git commit -m "jarvis v6" && git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/SEU_REPO.git
   git push -u origin main     # senha = token pessoal do GitHub
   ```
   O `.gitignore` já deixa de fora `.env`, `dados/` e projetos. Para enviar a pasta `.github/`, o token precisa também da permissão **workflow**.
2. No GitHub: **Actions › Construir APK › Run workflow**. Baixe o artefato `jarvis-debug-apk`, extraia e instale o `app-debug.apk`.
3. O app abre em tela cheia horizontal, com câmera, microfone, escuta e fala nativas do Android, e salva o backup exportado em Downloads. Se o servidor estiver desligado, ele oferece **INICIAR PELO APP** (exige a opção `allow-external-apps` do instalador).

**O APK não foi compilado nem testado** (não havia Android SDK no ambiente onde foi escrito). Se o workflow falhar, me mande o log.

**B) Sem APK:** no Chrome, menu ⋮ › **Instalar app** / **Adicionar à tela inicial**.

## Voz do Jarvis
O Jarvis fala pelo motor de voz do sistema. Para uma voz offline melhor:
1. Instale o **SherpaTTS** pelo F-Droid (https://f-droid.org/packages/org.woheller69.ttsengine/, Android 10+).
2. Abra-o e escolha uma voz **Piper** em português (`pt_BR` faber). Ele baixa uma vez (~63 MB) e depois funciona sem internet.
3. Android › Configurações › busque "texto para fala" › **motor preferencial: SherpaTTS**.
4. No Jarvis: **SISTEMA › VOZ E TELA**: ajuste gravidade (0,7 a 0,85) e velocidade, toque em **TESTAR VOZ**.

Alternativa: com Termux:API, ligue **VOZ DO TERMUX (OFFLINE)**. A voz do dublador do filme não vem incluída (é a voz de uma pessoa real).

## Trocar a chave quando quiser
**SISTEMA › CHAVES**: digite a senha do Jarvis, cole a chave nova, **SALVAR CHAVE** e **TESTAR**. Vale na hora. A chave fica só no `.env` (permissão 600); a tela mostra apenas os 4 últimos caracteres. Se uma chave já apareceu em chat ou print, revogue em https://console.groq.com/keys.

## Seções (menu à esquerda)
| Seção | O que tem |
|---|---|
| 01 INÍCIO | Reator com estados e telemetria |
| 02 HOLO | 23 hologramas embutidos + os seus, por mãos (câmera), toque ou voz |
| 03 FORJA | Criar holograma descrevendo (IA), no editor JSON com primitivas, ou importando; atribuir aos dedos |
| 04 CHAT | Chat com streaming, aprende fatos sobre você |
| 05 CÓDIGO | Projetos, gerar código e prompts, melhorar arquivo com versão e desfazer |
| 06 BIBLIOT. | 55 receitas, trechos e prompts embutidos + os seus, com busca |
| 07 SENSORES | Bateria, rede, movimento, orientação, luz, microfone, localização, Termux:API |
| 08 WHATSAPP | Conexão por código, modo por contato, fila de aprovação, análise |
| 09 FERRAM. | Notas, tarefas, timer, calculadora, gerador de senhas |
| 10 CÉREBRO | Agente (objetivo → plano → execução), objetivos, fatos, memória de conversas, auto-reflexão, módulos |
| 11 SISTEMA | Chaves, backup, senha, voz e teclado, atualizar, app |

## Como ele aprende e se melhora
- **Aprende:** fatos sobre você, resumo das conversas e seus objetivos entram como contexto (nunca nas respostas do WhatsApp).
- **Agente:** só executa ações de uma lista fixa; o servidor valida cada passo.
- **Reflexão:** 1×/dia olha erros e módulos e aplica sozinho só as mudanças seguras (desligável).
- **Módulos:** código pequeno e restrito que ele escreve, com autocorreção (até 2×) e reversão.
- **Atualizar:** SISTEMA › ATUALIZAR faz `git pull` do seu repositório, valida e reverte se falhar.
- Ele **não** reescreve sozinho o `server.py`: mudanças no núcleo passam por você, via git.

## Hologramas (como controlar)
- **1 mão**: nº de dedos escolhe o objeto (1 flor · 2 abacate · 3 caveira · 4 carro · 5 reator · punho = dissolve em poeira). O objeto paira sobre a palma. O número só troca depois de 9 quadros estáveis.
- **2 mãos**: abrir/fechar a 2ª mão = tamanho e revelação; **afastar as mãos = explodir**, aproximar = remontar; mover a mão líder gira.
- **Sem câmera**: toque nos objetos, arraste para girar, 2 dedos para zoom, sliders. O botão **DEMO** alimenta o mesmo pipeline com mãos sintéticas.
- **Voz**: "mostra o carro", "explode", "monta", "dissolve o holograma", "liga a câmera".
- O rastreador (MediaPipe Hands) vem do jsDelivr: precisa de internet na 1ª vez. Sem ele, o HOLO segue no modo manual.

## Teclado holográfico
Abre sozinho ao tocar em qualquer campo. Modelos: **ARCO** (curvo, com faixas de comandos), **DIVIDIDO**, **CÓDIGO**, **NUMÉRICO**, **PLANO** e **COMPACTO**. Troque pelo botão **◈** no teclado ou em SISTEMA › VOZ E TELA.

## WhatsApp (leia antes de usar)
1. `pkg install -y nodejs` e, uma vez, `cd ponte && npm install` (precisa de internet).
2. WHATSAPP › CONEXÃO › **INICIAR PONTE** › digite seu número com DDI+DDD › **GERAR CÓDIGO** › no celular: WhatsApp › Aparelhos conectados › Conectar com número de telefone.
3. Todo contato nasce **DESLIGADO**. Em CONTATOS escolha **RASCUNHO** (você aprova na FILA) ou **AUTO** (responde sozinho).
4. Salvaguardas: grupos/status/mídia ignorados; limite por hora (padrão 6/contato); assunto sensível (dinheiro, Pix, senha, saúde, jurídico…), baixa confiança ou "precisa de humano" viram rascunho; se **você** digitar no celular o Jarvis se cala 30 min naquela conversa; botão **PAUSAR (KILL SWITCH)**; respostas a terceiros **não** usam sua memória pessoal; a mensagem do contato é tratada como dado, não como instrução; cada envio sai no máximo 1 vez.

**Riscos reais:** a ponte usa o Baileys, biblioteca **não oficial**. Automatizar o WhatsApp contraria os termos do serviço e **o número pode ser banido** (comece com poucos contatos em RASCUNHO). O texto das conversas monitoradas é enviado à Groq. `dados/wpp_auth/` é a sessão do seu WhatsApp: trate como senha (fica fora dos backups).

## Segurança
Senha só como hash scrypt; sessão em cookie HttpOnly/SameSite=Strict que expira por inatividade; 5 erros seguidos bloqueiam por tempo crescente; **todas** as rotas `/api` e `/modulos` exigem sessão; checagem de Host/Origin; CSP; chave Groq e token GitHub só no servidor; backups nunca levam senha, `.env`, sessão nem conversas do WhatsApp; restaurar ZIP recusa caminhos fora de `dados/ projetos/ publico/modulos/`. Esqueceu a senha? Apague `dados/auth.json` e defina outra.

## Testes
```bash
python3 -I -W ignore testes/test_server.py   # servidor, senha, chaves, hologramas, agente, WhatsApp, backup, ponte Node (Baileys falso)
node testes/test_holo.js                      # lógica de mãos com mãos sintéticas
```

## O que NÃO foi verificado (sem aparelho/rede aqui)
Rastreamento real por câmera (MediaPipe), giroscópio/vibração, Groq real, **o APK**, os scripts do Termux num aparelho, **WhatsApp real** (a ponte foi testada só contra um Baileys falso; a versão `^6.7.9` e a API do Baileys podem exigir ajuste no seu Termux), desempenho em Android (no Chromium sem GPU do ambiente de teste: 60 fps na tela inicial e no HOLO demo), voz offline.

## Referências lidas (só ideias; nenhum código copiado)
Ramazanm1nd3R/hands-detect-figer-motion · VisionStack-404/HoloGraphic · Navaneeth1324/ironman-hologram-ar · samit0714/iron-man-jarvis-hud · collidingScopes/threejs-handtracking-101 · jincocodev/openclaw-jarvis-ui (ISC) · dkpython7/Modern-Hand-Tracking-HUD · CreativeInquiry/handsfree (Apache-2.0).
`LoKi-2008/jarvis-hud` não foi lido: não foi possível acessá-lo sem a conta GitHub ligada.
