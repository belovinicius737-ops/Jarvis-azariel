/* FASE 4 · Efeitos com mãos (MediaPipe Hand Landmarker).
   Rastreador de gestos que mapeia a mão da câmera para ações da interface:
   - mão aberta (5 dedos)      → ativa/desativa voz
   - pinça (polegar+indicador) → clique no item selecionado do rail
   - apontar (1 dedo)          → navega entre seções do rail
   - punho fechado (0 dedos)   → fecha o painel de mãos / volta
   Sem dependências externas além do @mediapipe/hands (mesmo CDN do holo.js). */
(function(){'use strict';const J=window.JV;if(!J)return;
const{$,H,aviso,vib,eTxt,mem}=JV;
const CDN='https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/';

/* ---------- estado ---------- */
const M={ativa:false,hands:null,stream:null,busy:false,ult:0,mao:null,gesto:'none',gestoT:0,dedos:0,
  abertura:0,pinca:0,camEl:null,overlay:null,vis:null};

/* ---------- carregar script mediapipe ---------- */
function carregaScript(url,timeout){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=url;s.async=true;let done=false;const fim=()=>{if(!done){done=true;ok()}};s.onload=fim;s.onerror=()=>no(new Error('falha ao carregar '+url));document.head.append(s);setTimeout(()=>{if(!done){done=true;no(new Error('timeout '+url))}},timeout||10000)});}

/* ---------- conta dedos (mesma lógica do holo_logica, sem depender do DOM) ---------- */
const DEDOS=[[5,6,8],[9,10,12],[13,14,16],[17,18,20]];
function contaDedos(w){let n=0;for(const[m,p,t]of DEDOS){const dm=Math.hypot(w[t].x-w[m].x,w[t].y-w[m].y);const dp=Math.hypot(w[p].x-w[m].x,w[p].y-w[m].y);if(dm>dp*1.25)n++}const d4=Math.hypot(w[4].x-w[17].x,w[4].y-w[17].y);const d517=Math.hypot(w[5].x-w[17].x,w[5].y-w[17].y);if(d4>d517*1.4)n++;return n}
function palma(w){return Math.hypot(w[0].x-w[9].x,w[0].y-w[9].y)||1e-6}
function aberturaW(w){const c={x:0,y:0};for(const i of[0,5,9,13,17]){c.x+=w[i].x/5;c.y+=w[i].y/5}let s=0;for(const i of[4,8,12,16,20])s+=Math.hypot(w[i].x-c.x,w[i].y-c.y);return s/5/palma(w)}
function pincaW(w){return Math.hypot(w[4].x-w[8].x,w[4].y-w[8].y)/palma(w)}

/* ---------- montar UI ---------- */
function montar(){
  if(M.overlay)return;
  M.overlay=document.createElement('div');M.overlay.id='maos-overlay';
  M.overlay.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;z-index:85;pointer-events:none;display:none;background:#020100';
  M.camEl=document.createElement('video');M.camEl.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;transform:scaleX(-1)';
  M.canvas=document.createElement('canvas');M.canvas.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;touch-action:none';
  M.vis=document.createElement('div');M.vis.style.cssText='position:absolute;left:10px;top:10px;z-index:86;background:rgba(2,1,0,.85);border:1px solid #ff9a2e;color:#e9e4d8;padding:6px 10px;font:12px ui-monospace;pointer-events:auto;max-width:260px';
  M.vis.innerHTML='<div style="color:#ff9a2e">RASTREADOR DE MÃOS</div><div id="maosGesto" style="color:#fff">gesto: —</div><div id="maosDedos" style="color:#58e8ff">dedos: —</div><button id="maosFechar" class="bt er mini" style="margin-top:6px">FECHAR</button>';
  M.overlay.append(M.camEl,M.canvas,M.vis);document.body.append(M.overlay);
  M.canvas.width=M.camEl.videoWidth||320;M.canvas.height=M.camEl.videoHeight||240;
  M.overlay.querySelector('#maosFechar').onclick=()=>{desliga();J.vib();aviso('RASTREADOR DESLIGADO',2500)};
}

/* ---------- desenhar landmarks ---------- */
const CONEXOES=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[0,9],[9,10],[10,11],[11,12],[0,13],[13,14],[14,15],[15,16],[0,17],[17,18],[18,19],[19,20],[5,9],[9,13],[13,17],[17,5]];
function desenha(landmarks){
  const c=M.canvas.getContext('2d');const W=M.canvas.width,H=M.canvas.height;c.clearRect(0,0,W,H);
  c.strokeStyle='#58e8ff';c.lineWidth=2;c.fillStyle='#fff';
  for(const[a,b]of CONEXOES){const p1=landmarks[a],p2=landmarks[b];c.beginPath();c.moveTo((1-p1.x)*W,p1.y*H);c.lineTo((1-p2.x)*W,p2.y*H);c.stroke()}
  landmarks.forEach(p=>{c.beginPath();c.arc((1-p.x)*W,p.y*H,3,0,Math.PI*2);c.fill()});
}

/* ---------- classificar gesto ---------- */
function classificar(w){
  const d=contaDedos(w);const op=aberturaW(w);const pc=pincaW(w);
  let gesto='none';
  if(pc<0.35)gesto='pinça';
  else if(d===0)gesto='punho';
  else if(d>=5&&op>0.85)gesto='aberta';
  else if(d===1)gesto='apontar';
  return{gesto,dedos:d,abertura:op,pinca:pc};
}

/* ---------- ações da interface ---------- */
function executar(g){
  if(g==='aberta'){J.VZ.on=!J.VZ.on;J.alternaVoz&&J.alternaVoz();aviso(J.VZ.on?'VOZ ATIVADA':'VOZ DESATIVADA',2500);return}
  if(g==='pinça'){/* clique no item atual do rail */const b=$('#rail button[aria-current=true]');if(b){b.click();aviso('CLIQUE (pinça)',1500)}}
  if(g==='apontar'){/* próximo item do rail */const bts=$$('#rail button');const cur=bts.findIndex(b=>b.getAttribute('aria-current')==='true');const nxt=bts[(cur+1)%bts.length];if(nxt){nxt.click();aviso('SEÇÃO: '+nxt.textContent,1500)}}
  if(g==='punho'){desliga();aviso('RASTREADOR DESLIGADO (punho)',2500);return}
}

/* ---------- loop de detecção ---------- */
async function detectar(){
  if(!M.ativa||!M.hands||M.busy)return;
  M.busy=true;
  try{await M.hands.send({image:M.camEl})}catch(e){}finally{M.busy=false}
}

/* ---------- ligar/desligar ---------- */
async function liga(){
  montar();M.ativa=true;M.overlay.style.display='block';
  try{
    if(!window.Hands){aviso('▲ CARREGANDO RASTREADOR DE MÃOS (INTERNET)...',4000);await carregaScript(CDN+'hands.js',15000)}
    if(!window.Hands)throw new Error('sem_mediapipe');
    const h=new Hands({locateFile:f=>CDN+f});
    h.setOptions({maxNumHands:1,modelComplexity:0,minDetectionConfidence:.65,minTrackingConfidence:.65});
    h.onResults(res=>{M.mao=res.multiHandLandmarks&&res.multiHandLandmarks[0]?res.multiHandLandmarks[0]:null;processar();desenha(M.mao||[])});
    await h.initialize();M.hands=h;
    const str=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
    M.stream=str;M.camEl.srcObject=str;await M.camEl.play();
    M.camEl.onloadedmetadata=()=>{M.canvas.width=M.camEl.videoWidth;M.canvas.height=M.camEl.videoHeight;loop()};
    aviso('RASTREADOR LIGADO · mostre a mão à câmera',3000);
  }catch(e){M.ativa=false;M.overlay.style.display='none';aviso('✕ '+ (eTxt?eTxt(e):String(e)),4000,1);}
}
function desliga(){M.ativa=false;if(M.stream){try{M.stream.getTracks().forEach(t=>t.stop())}catch(e){}}M.stream=null;M.camEl.srcObject=null;if(M.hands){try{M.hands.close&&M.hands.close()}catch(e){}}M.hands=null;M.mao=null;if(M.overlay)M.overlay.style.display='none';}
function loop(){if(!M.ativa)return;detectar();requestAnimationFrame(loop);}
function processar(){if(!M.mao)return;const agora=performance.now();const c=classificar(M.mao);M.dedos=c.dedos;M.abertura=c.abertura;M.pinca=c.pinca;const g=$('#maosGesto');const dd=$('#maosDedos');if(g)g.textContent='gesto: '+c.gesto;if(dd)dd.textContent='dedos: '+c.dedos+'  abertura:'+c.abertura.toFixed(2)+'  pinça:'+c.pinca.toFixed(2);
  if(c.gesto!=='none'&&(!M.gestoT||agora-M.gestoT>900||M.gesto!==c.gesto)){M.gesto=c.gesto;M.gestoT=agora;executar(c.gesto);}}
/* ---------- expõe ---------- */
J.maos={liga,desliga,ativa:()=>M.ativa,gesto:()=>M.gesto};

/* ---------- botão no rail ---------- */
if(J.SEC){J.SEC.push(['maos','MÃOS']);const btn=H('button',{type:'button','data-id':'maos',onclick:function(){J.vib();if(M.ativa)desliga();else liga()}},H('i',{text:pad(J.SEC.length-1)}),'MÃOS');const rail=$('#rail');if(rail)rail.append(btn)}
function pad(n){return String(n).padStart(2,'0');}

/* ---------- navegação ---------- */
J.secao('maos',{on(){montar();if(!M.ativa)liga()},off(){desliga()}});

})();
