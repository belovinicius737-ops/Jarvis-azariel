/* J.A.R.V.I.S. v5 · núcleo: escala horizontal, trava por senha, navegação, laço de animação */
(function(){'use strict';
const JV=window.JV={};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const H=(t,a={},...k)=>{const e=document.createElement(t);for(const[n,v]of Object.entries(a)){if(n==='class')e.className=v;else if(n==='text')e.textContent=v;else if(n.startsWith('on'))e.addEventListener(n.slice(2),v);else e.setAttribute(n,v)}k.flat().forEach(x=>x!=null&&e.append(x.nodeType?x:document.createTextNode(x)));return e};
const mem={ler(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},grava(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
Object.assign(JV,{$,$$,H,mem,REAL:/^https?:$/.test(location.protocol),W:844,S:1,dprMax:1.5,nivel:1,secoes:{},estado:'ocioso',tokens:0,erros:[],erroMax:10});
const pad=n=>String(n).padStart(2,'0');JV.pad=pad;
const ev={};JV.on=(n,f)=>(ev[n]=ev[n]||[]).push(f);JV.emit=(n,a)=>(ev[n]||[]).forEach(f=>{try{f(a)}catch(e){console.error(e)}});
JV.vib=ms=>{try{navigator.vibrate&&navigator.vibrate(ms||8)}catch(e){}};

/* ---- api ---- */
const ETXT={previa:'SEM SERVIDOR · RODE ./start.sh',trancado:'TRANCADO',sem_chave:'SEM CHAVE GROQ NO .ENV',chave:'CHAVE GROQ RECUSADA',proibido:'CÓDIGO RECUSADO NA VALIDAÇÃO',formato:'FORMATO DE MÓDULO INVÁLIDO',sintaxe:'ERRO DE SINTAXE',tempo:'TEMPO ESGOTADO',rede:'SEM LIGAÇÃO',429:'LIMITE DA GROQ (429)',sem_git:'GIT NÃO INSTALADO',github_nao_configurado:'GITHUB NÃO CONFIGURADO NO .ENV',sem_repositorio:'ESTA PASTA NÃO É UM REPOSITÓRIO GIT',sem_upstream:'REPOSITÓRIO SEM ORIGEM (git remote)',validacao_falhou_revertido:'ATUALIZAÇÃO INVÁLIDA · REVERTIDA',chave_formato:'FORMATO DE CHAVE INVÁLIDO',repo_formato:'USE usuario/repositorio',senha_errada:'SENHA INCORRETA',bloqueado:'BLOQUEADO POR ERROS · AGUARDE',sem_termux_api:'TERMUX:API NÃO INSTALADO',holo_invalido:'DEFINIÇÃO DE HOLOGRAMA INVÁLIDA',holo_pesado:'HOLOGRAMA PESADO DEMAIS (>6000 PTS)',passo_invalido:'PASSO RECUSADO',resposta_ilegivel:'A IA NÃO RESPONDEU NO FORMATO',ja_existe:'JÁ EXISTE',nome:'NOME INVÁLIDO',url:'URL INVÁLIDA (SÓ GITHUB)',sem_versao:'SEM VERSÃO ANTERIOR',sem_repositorio:'PROJETO SEM GIT',protegido:'ARQUIVO PROTEGIDO',senha_errada:'SENHA INCORRETA',senha_curta:'SENHA CURTA (MÍN. 6)',bloqueado:'MUITAS TENTATIVAS',sem_node:'NODE NÃO INSTALADO (pkg install nodejs)',ponte_sem_modulos:'RODE: cd ponte && npm install',numero:'NÚMERO INVÁLIDO (COM DDI+DDD)',jid:'CONTATO INVÁLIDO',sem_historico:'SEM HISTÓRICO',resposta_ilegivel:'RESPOSTA ILEGÍVEL DA IA'};
JV.eTxt=e=>{const c=String(e&&e.codigo||'erro');return ETXT[c]||ETXT[c.split(':')[0]]||c.slice(0,40).toUpperCase()};
JV.api=async(c,corpo,metodo)=>{if(!JV.REAL)throw{codigo:'previa'};
  const o=corpo===undefined?{cache:'no-store'}:{method:metodo||'POST',headers:{'content-type':'application/json'},body:JSON.stringify(corpo)};
  let r;try{r=await fetch(c,o)}catch(e){JV.erroAdd('rede',c);throw{codigo:'rede'}}let j={};try{j=await r.json()}catch(e){}
  if(!r.ok){const cd=j.erro||('http_'+r.status);JV.erroAdd(cd,c);if(r.status===401&&j.erro==='trancado')JV.trava();throw Object.assign({codigo:cd},j)}return j};

/* ---- alerta e estado ---- */
let avT=0;JV.aviso=(t,ms=3500,erro)=>{const a=$('#alerta');a.textContent=t;a.className=erro?'er':'av';clearTimeout(avT);avT=setTimeout(()=>{a.textContent='';a.className=''},ms)};
JV.setEstado=e=>{JV.estado=e;document.body.dataset.estado=e;$('#estTxt').textContent=e.toUpperCase();JV.emit('estado',e)};
JV.setTokens=n=>{JV.tokens=n;$('#tok').textContent='TOK '+(n>=1000?(n/1000).toFixed(1)+'K':n)};
JV.erroAdd=(c,origem='app')=>{const t=JV.eTxt(c);const e={t,o:origem,h:new Date().toLocaleTimeString('pt-BR',{hour12:false})};JV.erros.unshift(e);if(JV.erros.length>JV.erroMax)JV.erros.length=JV.erroMax;const el=$('#erros');if(el){el.innerHTML='';JV.erros.forEach(x=>{const d=H('div',{class:'er',text:x.h+' '+x.o+': '+x.t});el.append(d)});el.hidden=false}JV.aviso('✕ '+t,4000,1);JV.emit('erro',e)};
JV.diagnostico=async()=>{const el=$('#dLista');el.innerHTML='';
  const add=(nome,ok,det)=>{const d=H('div',{class:ok?'ok':'falha',text:(ok?'✔ ':'✖ ')+nome+(det?' · '+det:'')});el.append(d)};
  let servResp=false;try{await JV.api('/api/auth/estado');servResp=true}catch(e){servResp=false}
  add('SERVIDOR',servResp,servResp?'online':'sem resposta (rode ./start.sh)');
  let serv=null;try{serv=await JV.api('/api/estado')}catch(e){serv={erro:JV.eTxt(e)}}
  if(servResp&&!serv.erro)add('SERVIDOR DETALHE',true,'chave:'+serv.chave+' · tokens:'+serv.tokens+'/'+serv.limite+' · git:'+serv.git+' · github:'+serv.github);
  else if(servResp)add('SERVIDOR DETALHE',false,'exige login · '+serv.erro);
  const SR=!!(window.SpeechRecognition||window.webkitSpeechRecognition);add('MICROFONE',SR&&!VZ.soFala,SR?'reconhecimento disponível'+(VZ.soFala?' · negado (só fala)':''):'não disponível neste navegador');
  try{const str=await navigator.mediaDevices.getUserMedia({video:true,audio:false});str.getTracks().forEach(t=>t.stop());add('CÂMERA',true,'disponível')}catch(e){add('CÂMERA',false,(e.name||'erro').toUpperCase())}
  const TTS='speechSynthesis' in window;add('VOZ',TTS,'speechSynthesis'+(TTS?' · '+speechSynthesis.getVoices().length+' vozes':'indisponível'));
  try{const w=await JV.api('/api/wpp/estado');add('WHATSAPP',w.ponte.online,'ponte:'+w.ponte.estado+' · número:'+(w.ponte.numero||'-')+' · código:'+(w.ponte.codigo||'-')+' · node:'+w.node+' · modulos:'+w.modulos)}catch(e){add('WHATSAPP',servResp?'exige login · '+JV.eTxt(e):'sem servidor',JV.eTxt(e))}
  add('GITHUB',!!(serv&&serv.github),'token:'+(serv&&serv.github?'configurado':'não configurado'));
  JV.aviso('DIAGNÓSTICO CONCLUÍDO',3000)};

/* ---- escala e orientação ---- */
const app=()=>$('#app');
function fit(){const iw=innerWidth,ih=innerHeight,land=iw>ih;document.body.classList.toggle('retrato',!land);JV.paisagem=land;
  const W=Math.max(600,Math.min(1000,Math.round(iw/ih*390))),s=Math.min(iw/W,ih/390),a=app();
  a.style.width=W+'px';a.style.height='390px';a.style.transform='scale('+s+')';a.style.left=((iw-W*s)/2)+'px';a.style.top=((ih-390*s)/2)+'px';JV.W=W;JV.S=s;JV.emit('fit');
  const kb=$('#teclado');if(kb)a.style.setProperty('--kh',(kb.offsetHeight||150)+'px')}
addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,150));
const cvs=new Set();
JV.canvas=el=>{const o={el,ctx:el.getContext('2d'),ajusta(){const k=JV.S*Math.min(window.devicePixelRatio||1,JV.dprMax);o.w=el.clientWidth||1;o.h=el.clientHeight||1;
  el.width=Math.max(1,Math.round(o.w*k));el.height=Math.max(1,Math.round(o.h*k));o.ctx.setTransform(k,0,0,k,0,0)}};cvs.add(o);o.ajusta();return o};
JV.on('fit',()=>cvs.forEach(c=>c.ajusta()));
const fsAtivo=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
JV.telaCheia=async()=>{try{if(fsAtivo())await(document.exitFullscreen||document.webkitExitFullscreen).call(document);
  else{const el=document.documentElement;await(el.requestFullscreen||el.webkitRequestFullscreen).call(el,{navigationUI:'hide'});JV.travaOrientacao()}}catch(e){JV.aviso('▲ TELA CHEIA INDISPONÍVEL AQUI',3000,1)}};
JV.travaOrientacao=()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}};
['fullscreenchange','webkitfullscreenchange'].forEach(n=>document.addEventListener(n,()=>{$('#bTela').setAttribute('aria-pressed',fsAtivo());setTimeout(fit,100)}));
addEventListener('pointerdown',()=>{if(!JV.tentouOri){JV.tentouOri=1;JV.travaOrientacao()}},{once:true});

/* ---- navegação por seções ---- */
JV.SEC=[['inicio','INÍCIO'],['holo','HOLO'],['forja','FORJA'],['chat','CHAT'],['codigo','CÓDIGO'],['biblioteca','BIBLIOT.'],['sensores','SENSORES'],['wpp','WHATSAPP'],['ferr','FERRAM.'],['cerebro','CÉREBRO'],['sistema','SISTEMA'],['mc','MINECRAFT'],['claude','CLAUDE'],['video','VÍDEO']];
JV.secao=(id,o)=>{JV.secoes[id]=o};
JV.nav=id=>{if(!JV.secoes[id]||JV.travado)return;JV.fechaTeclado&&JV.fechaTeclado();const ant=JV.atual;if(ant&&ant!==id){const o=JV.secoes[ant];o.off&&o.off();$('#s-'+ant).classList.remove('on')}
  JV.atual=id;$$('#rail button').forEach(b=>b.setAttribute('aria-current',b.dataset.id===id));$('#s-'+id).classList.add('on');JV.mem.grava('jv_sec',id);const o=JV.secoes[id];o.on&&o.on();JV.emit('nav',id);try{JSOM&&JSOM.tocar('navegacao')}catch(e){}};
function montaRail(){const r=$('#rail');JV.SEC.forEach(([id,nome],i)=>r.append(H('button',{type:'button','data-id':id,onclick:()=>{JV.vib();JV.nav(id)}},H('i',{text:pad(i+1)}),nome)))}

/* ---- laço único ---- */
let ult=0,acc=0,fr=0,baixo=0;JV.fps=60;
function laco(t){requestAnimationFrame(laco);if(document.hidden||!JV.paisagem||JV.travado&&JV.atual!=='trava'&&false){ult=t;return}
  const dt=Math.min(.1,(t-(ult||t))/1000);ult=t;acc+=dt;fr++;
  if(acc>=1){JV.fps=Math.round(fr/acc);fr=0;acc=0;JV.emit('fps',JV.fps);
    if(JV.fps<45){if(++baixo>=2&&JV.nivel<4){JV.nivel++;baixo=0;JV.dprMax=Math.max(.75,JV.dprMax-.25);JV.emit('fit');JV.emit('nivel',JV.nivel)}}else baixo=0}
  const o=JV.secoes[JV.atual];if(o&&o.tick)o.tick(dt,t);if(JV.travado&&JV.tickTrava)JV.tickTrava(dt,t)}
const relogio=()=>{const d=new Date();$('#rel').textContent=pad(d.getHours())+':'+pad(d.getMinutes())};setInterval(relogio,5000);

/* ---- trava por senha ---- */
let tAuto=0,saiuEm=0;
const tv=()=>$('#trava');
JV.autoMin=()=>JV.mem.ler('jv_autolock',5);
function armaAuto(){clearTimeout(tAuto);const m=JV.autoMin();if(m>0&&!JV.travado&&JV.REAL)tAuto=setTimeout(()=>JV.trava(true),m*60000)}
['pointerdown','keydown'].forEach(n=>addEventListener(n,armaAuto,{passive:true}));
document.addEventListener('visibilitychange',()=>{if(document.hidden)saiuEm=Date.now();else if(JV.REAL&&saiuEm&&Date.now()-saiuEm>60000&&JV.autoMin()>0)JV.trava(true)});
JV.trava=async(sair)=>{if(!JV.REAL||JV.travado&&!sair)return;JV.travado=true;if(sair)JV.api('/api/auth/sair',{}).catch(()=>{});
  tv().hidden=false;const f=$('#tvForm');let st={};try{st=await JV.api('/api/auth/estado')}catch(e){}
  JV.definindo=!st.definida;$('#tvTit').textContent=JV.definindo?'CRIE A SENHA DO JARVIS':'ACESSO RESTRITO';$('#tvSenha2').hidden=!JV.definindo;$('#tvOk').textContent=JV.definindo?'DEFINIR E ENTRAR':'ENTRAR';
  $('#tvSenha').value='';$('#tvSenha2').value='';$('#tvMsg').textContent=JV.definindo?'MÍNIMO 6 CARACTERES · GUARDE BEM':'';$('#bVoz').setAttribute('aria-pressed','false');JV.emit('trava')};
async function enviaTrava(e){e.preventDefault();const s=$('#tvSenha').value,m=$('#tvMsg');if(!s)return;
  try{if(JV.definindo){if(s!==$('#tvSenha2').value){m.textContent='✕ AS SENHAS NÃO CONFEREM';return}await JV.api('/api/auth/definir',{senha:s})}
    await JV.api('/api/auth/entrar',{senha:s});tv().hidden=true;JV.travado=false;$('#tvSenha').value='';$('#tvSenha2').value='';JV.fechaTeclado&&JV.fechaTeclado();armaAuto();JV.emit('login');JV.aviso('▲ ACESSO LIBERADO')}
  catch(x){m.textContent='✕ '+JV.eTxt(x)+(x.espera?' · AGUARDE '+x.espera+'s':'')+(x.restam!=null&&x.restam<5?' · RESTAM '+x.restam:'');JV.vib(30)}}
/* mini reator da trava */
function tickTrava(dt,t){const c=JV._tvc||(JV._tvc=JV.canvas($('#tvCv')));const x=c.ctx,w=c.w,h=c.h;x.clearRect(0,0,w,h);x.save();x.translate(w/2,h/2);t/=1000;
  [[62,.6,0,'#FF9A2E',3],[50,-.9,1,'#58E8FF',2],[38,1.3,2,'#FF9A2E',5]].forEach(([r,v,i,col,n])=>{x.strokeStyle=col;x.lineWidth=1.4;x.globalAlpha=.8;for(let k=0;k<n;k++){const a=t*v+k*6.283/n;x.beginPath();x.arc(0,0,r,a,a+6.283/n*.6);x.stroke()}});
  x.globalAlpha=1;const g=x.createRadialGradient(0,0,0,0,0,24);g.addColorStop(0,'#FFF6E2');g.addColorStop(.4,'rgba(255,154,46,.8)');g.addColorStop(1,'rgba(255,154,46,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,24+Math.sin(t*3)*2,0,6.283);x.fill();x.restore()}
JV.tickTrava=tickTrava;

/* ---- PWA ---- */
if(JV.REAL&&'serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.JV_PWA=e});
/* ---- inicialização ---- */
JV.iniciar=async()=>{
  fit();montaRail();relogio();
  const t=JV.mem.ler('jv_tema','');if(t)document.body.dataset.tema=t;
  $('#bTela').onclick=()=>JV.telaCheia();$('#bTrava').onclick=()=>JV.REAL?JV.trava(true):JV.aviso('▲ PRÉVIA · SEM SENHA (SEM SERVIDOR)');
  $('#tvForm').addEventListener('submit',enviaTrava);
  $('#bDiag').onclick=()=>{JV.vib();const d=$('#diagnostico');d.style.display='flex';JV.diagnostico()};
  $('#dFechar').onclick=$('#dFechar2').onclick=()=>{$('#diagnostico').style.display='none'};
  $('#dCopiar').onclick=()=>{const t=[...$('#dLista').children].map(x=>x.textContent).join('\n');navigator.clipboard.writeText(t).then(()=>JV.aviso('DIAGNÓSTICO COPIADO')).catch(()=>{})};
  JV.emit('montar');
  const abre=()=>{if(JV.atual)return;const i=JV.mem.ler('jv_sec','inicio');JV.nav(JV.secoes[i]?i:'inicio')};
  JV.on('login',abre);requestAnimationFrame(laco);
  if(JV.REAL){let st={};try{st=await JV.api('/api/auth/estado')}catch(e){}if(!st.logado)await JV.trava();else{armaAuto();JV.emit('login')}}
  else{abre();JV.setEstado('offline');JV.aviso('PRÉVIA SEM SERVIDOR · RECURSOS DE IA, WHATSAPP E ARQUIVOS PEDEM ./start.sh',6000)}
  addEventListener('offline',()=>JV.setEstado('offline'));addEventListener('online',()=>JV.setEstado('ocioso'));};
  /* som: iniciar contexto no primeiro gesto e tocar clique nos botoes */
  const ativarSom=()=>{try{JSOM&&JSOM.iniciar()}catch(e){}};
  ['pointerdown','keydown','touchstart'].forEach(n=>addEventListener(n,ativarSom,{once:true,passive:true}));
  addEventListener('pointerdown',e=>{try{if(e.target&&e.target.classList&&e.target.classList.contains('bt'))JSOM.tocar('clique')}catch(e){}});
})();
