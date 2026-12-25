/* FASE 3 · Skin Minecraft 3D (canvas puro, sem dependências externas).
   Renderiza a skin de qualquer username do Minecraft (API da Mojang),
   com câmera espelhada opcional, emotes e modo chamada. */
(function(){'use strict';const J=window.JV;if(!J)return;
SEC=J.SEC;if(!SEC.some(s=>s[0]==='mcskin'))SEC.push(['mcskin','SKIN MC']);

const {$,H,aviso,vib,api,eTxt}=JV;

/* ---------- estado ---------- */
const S={username:'sonharluz',skinImg:null,anguloY:0,anguloX:0,respira:0,emote:'none',emoteT:0,cam:false,camStream:null,chamada:false,escala:1,offsetX:0,offsetY:0};

/* ---------- botão no rail ---------- */
const btnSkin=H('button',{type:'button','data-id':'mcskin',onclick:function(){J.vib();J.nav('mcskin')}},H('i',{text:pad(SEC.length-1)}),'SKIN MC');
const rail=$('#rail');if(rail)rail.append(btnSkin);

function pad(n){return String(n).padStart(2,'0');}

/* ---------- montar seção ---------- */
const sec=H('section',{class:'sec',id:'s-mcskin'});
const skinCv=H('canvas',{id:'skinCv',width:'320',height:'320'});
const controles=H('div',{class:'lin q'},
  H('div',{class:'cx'},H('label',{text:'USERNAME'}),H('input',{id:'skUser',type:'text',value:S.username,style:'width:110px'})),
  H('button',{id:'skCar',class:'bt am',type:'button',text:'CARREGAR SKIN'}),
  H('button',{id:'skCam',class:'bt',type:'button',text:'CÂMERA OFF'}),
  H('button',{id:'skChamada',class:'bt er',type:'button',text:'MODO CHAMADA OFF'}),
  H('div',{class:'cx'},H('label',{text:'EMOTE'}),H('select',{id:'skEmote'},
    H('option',{value:'none',text:'NENHUM'}),
    H('option',{value:'acenar',text:'ACENAR'}),
    H('option',{value:'dançar',text:'DANÇAR'}),
    H('option',{value:'pular',text:'PULAR'}),
    H('option',{value:'sentar',text:'SENTAR'})) ),
  H('button',{id:'skEmBtn',class:'bt',type:'button',text:'EXECUTAR EMOTE'})
);
const info=H('div',{class:'dim',id:'skInfo',text:'Carregue uma skin para começar.'});
const log=H('pre',{id:'skLog',class:'saida',text:''});
sec.append(H('div',{class:'tit'},'SKIN MINECRAFT 3D',H('span',{class:'esp'}),H('span',{class:'dim',id:'skSt',text:'—'})),skinCv,controles,info,log);
document.getElementById('main').appendChild(sec);

/* ---------- helpers ---------- */
const $sk=(id)=>$('#'+id);
const escreve=(t)=>{const l=$('#skLog');l.textContent+=t+'\n';l.scrollTop=l.scrollHeight};
const setSt=(ok,t)=>{const e=$('#skSt');e.textContent=t;e.className=ok?'av':'dim';};
function carregarImagem(url){return new Promise((ok,no)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=()=>no({codigo:'falha_carregar_skin'});i.src=url;});}
function carregarSkin(username){
  return fetch('https://api.mojang.com/users/profiles/minecraft/'+encodeURIComponent(username))
    .then(r=>{if(!r.ok)throw{codigo:'usuario_nao_encontrado'};return r.json()})
    .then(perfil=>fetch('https://sessionserver.mojang.com/session/minecraft/profile/'+perfil.id+'?unsigned=false')
      .then(r=>r.json()))
    .then(prop=>{const txt=prop.properties.find(p=>p.name==='textures');if(!txt)throw{codigo:'sem_skin'};const dados=JSON.parse(atob(txt.value));const skinUrl=dados.textures.SKIN.url;S.capeImg=null;if(dados.textures.CAPE)S.capeImg=dados.textures.CAPE.url;return carregarImagem(skinUrl)})
    .then(img=>{S.skinImg=img;return img;});
}

/* ---------- corte de partes da skin (formato 64x64) ---------- */
function cortar(img,x,y,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,x,y,w,h,0,0,w,h);return c;}
function partesSkin(img){
  const p={};
  const w=img.width||64,h=img.height||64;
  const esc=w/64;
  const c=(xx,yy,ww,hh)=>cortar(img,xx*esc,yy*esc,ww*esc,hh*esc);
  p.cabecaFrente=c(8,8,8,8);p.cabecaTras=c(24,8,8,8);p.cabecaEsq=c(16,8,8,8);p.cabecaDir=c(8,8,8,8);
  p.cabecaTopo=c(8,0,8,8);p.cabecaBaixo=c(8,16,8,8);
  p.cabeloFrente=c(40,8,8,8);p.cabeloTras=c(48,8,8,8);p.cabeloEsq=c(44,8,8,8);p.cabeloDir=c(40,8,8,8);
  p.cabeloTopo=c(40,0,8,8);p.cabeloBaixo=c(40,16,8,8);
  p.corpoFrente=c(20,20,8,12);p.corpoTras=c(28,20,8,12);p.corpoEsq=c(24,20,8,12);p.corpoDir=c(20,20,8,12);
  p.corpoTopo=c(20,16,8,4);p.corpoBaixo=c(20,32,8,4);
  p.bracoDirFrente=c(44,20,4,12);p.bracoDirTras=c(48,20,4,12);p.bracoDirEsq=c(46,20,4,12);p.bracoDirDir=c(44,20,4,12);
  p.bracoEsqFrente=c(36,20,4,12);p.bracoEsqTras=c(40,20,4,12);p.bracoEsqEsq=c(38,20,4,12);p.bracoEsqDir=c(36,20,4,12);
  p.pernaDirFrente=c(20,48,4,12);p.pernaDirTras=c(24,48,4,12);p.pernaDirEsq=c(22,48,4,12);p.pernaDirDir=c(20,48,4,12);
  p.pernaEsqFrente=c(28,48,4,12);p.pernaEsqTras=c(32,48,4,12);p.pernaEsqEsq=c(30,48,4,12);p.pernaEsqDir=c(28,48,4,12);
  return p;
}

/* ---------- desenho de parte com rotação simples em Y ---------- */
function desenhaParte(g,img,dx,dy,dw,dh,angY,cx,cy){
  if(!img)return;
  const ca=Math.cos(angY),sa=Math.sin(angY);
  const pontos=[{x:-dw/2,y:-dh/2},{x:dw/2,y:-dh/2},{x:dw/2,y:dh/2},{x:-dw/2,y:dh/2}];
  for(let i=0;i<4;i++){const p0=pontos[i];const nx=p0.x*ca-p0.y*sa;const ny=p0.x*sa+p0.y*ca;p0.x=nx;p0.y=ny;}
  g.save();g.translate(cx,cy);
  g.beginPath();g.moveTo(pontos[0].x,pontos[0].y);pontos.forEach(p=>g.lineTo(p.x,p.y));g.closePath();g.clip();
  g.drawImage(img,-dw/2,-dh/2,dw,dh);
  g.restore();
}

/* ---------- render ---------- */
const ctx=skinCv.getContext('2d');
let ultima=0;
function render(now){
  const dt=now-(ultima||now);ultima=now;
  S.respira+=dt*0.002;
  const g=ctx;const W=skinCv.width,H=skinCv.height;
  g.clearRect(0,0,W,H);
  if(!S.skinImg){g.fillStyle='#58E8FF';g.font='12px monospace';g.fillText('CARREGUE UMA SKIN',60,160);requestAnimationFrame(render);return;}
  const cx=W/2+S.offsetX,cy=H/2+110+S.offsetY;
  const escala=110;
  const angY=S.anguloY+(S.emote==='dançar'?Math.sin(now/300)*1:0)+(S.emote==='acenar'?Math.sin(now/200)*0.5:0);
  const angX=S.anguloX+(S.emote==='pular'?Math.abs(Math.sin(now/200))*0.4:0);

  const p=partesSkin(S.skinImg);
  const desenha=(img,dx,dy,dw,dh,x,y,z,ay)=>desenhaParte(g,img,dx,dy,dw,dh,ay,x+W/2,y+H/2);

  const pernaOsc=Math.sin(S.respira)*0.15+(S.emote==='pular'?Math.sin(now/150)*0.6:0);
  desenha(p.pernaEsqFrente,-14+Math.sin(pernaOsc)*3,160,24,48,-4,angY);
  desenha(p.pernaDirFrente,14-Math.sin(pernaOsc)*3,160,24,48,4,angY);
  const corpoOsc=Math.sin(S.respira)*0.08;
  desenha(p.corpoFrente,0,160+corpoOsc*10,32,48,0,angY);
  const bracoOsc=Math.sin(S.respira+1)*0.2+(S.emote==='acenar'?Math.sin(now/150)*1.5:0)+(S.emote==='dançar'?Math.sin(now/200)*2:0);
  desenha(p.bracoEsqFrente,-22+Math.sin(bracoOsc)*10,160+corpoOsc*10,16,48,-8,angY);
  desenha(p.bracoDirFrente,22-Math.sin(bracoOsc)*10,160+corpoOsc*10,16,48,8,angY);
  const cabOsc=Math.sin(S.respira)*0.05+(S.emote==='pular'?Math.sin(now/150)*0.5:0);
  desenha(p.cabecaFrente,0,80+cabOsc*8,32,32,0,angY);

  if(S.cam&&S.camStream){
    g.globalAlpha=0.15;
    try{g.drawImage(S.camStream,0,0,W,H)}catch(e){}
    g.globalAlpha=1;
  }
  if(S.chamada){
    g.strokeStyle='#ff9a2e';g.lineWidth=4;
    g.strokeRect(8,8,W-16,H-16);
    g.fillStyle='rgba(255,154,46,.2)';g.fillRect(8,8,W-16,H-16);
    g.fillStyle='#ff9a2e';g.font='bold 14px monospace';g.fillText('MODO CHAMADA · '+S.username,20,30);
  }
  requestAnimationFrame(render);
}
requestAnimationFrame(render);

/* ---------- câmera ---------- */
$sk('skCam').onclick=async()=>{
  vib();
  if(S.cam){try{S.camStream.getTracks().forEach(t=>t.stop())}catch(e){}S.camStream=null;S.cam=false;$sk('skCam').textContent='CÂMERA OFF';setSt(false,'câmera desligada');return;}
  try{const str=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});S.camStream=str;S.cam=true;$sk('skCam').textContent='CÂMERA ON';setSt(true,'câmera ligada (selfie)');}catch(e){setSt(false,'câmera: '+(e.name||'negada'));aviso('CÂMERA NÃO DISPONÍVEL',3000,1);}
};

/* ---------- carregar skin ---------- */
$sk('skCar').onclick=async()=>{
  vib();const user=$('#skUser').value.trim()||'sonharluz';
  try{$sk('skCar').disabled=true;escreve('carregando skin de '+user+'...');setSt(false,'carregando...');await carregarSkin(user);S.username=user;setSt(true,'skin carregada: '+user);escreve('skin de '+user+' carregada ('+(S.skinImg.width||64)+'x'+(S.skinImg.height||64)+')');}catch(e){escreve('✕ '+JV.eTxt(e));setSt(false,'falha: '+JV.eTxt(e));aviso('✕ '+JV.eTxt(e),4000,1)}finally{$sk('skCar').disabled=false;}
};

/* ---------- emotes ---------- */
$sk('skEmBtn').onclick=()=>{vib();S.emote=$('#skEmote').value;S.emoteT=Date.now();escreve('emote: '+S.emote);setSt(true,'emote: '+S.emote);};
setInterval(()=>{if(S.emoteT&&Date.now()-S.emoteT>3000){S.emote='none';S.emoteT=0;}});

/* ---------- modo chamada ---------- */
$sk('skChamada').onclick=()=>{vib();S.chamada=!S.chamada;$sk('skChamada').textContent=S.chamada?'MODO CHAMADA ON':'MODO CHAMADA OFF';$sk('skChamada').className=S.chamada?'bt am':'bt er';escreve(S.chamada?'modo chamada ativado':'modo chamada desativado');};

/* ---------- arrastar para girar ---------- */
let arrastando=false,ultX=0,ultY=0;
skinCv.onpointerdown=e=>{arrastando=true;ultX=e.clientX;ultY=e.clientY;skinCv.setPointerCapture(e.pointerId);};
skinCv.onpointermove=e=>{if(!arrastando)return;S.anguloY+=(e.clientX-ultX)*0.01;S.anguloX+=(e.clientY-ultY)*0.01;S.anguloX=Math.max(-1.2,Math.min(1.2,S.anguloX));ultX=e.clientX;ultY=e.clientY;};
skinCv.onpointerup=skinCv.onpointercancel=()=>{arrastando=false;};

/* ---------- navegação ---------- */
J.secao('mcskin',{on(){sec.style.display='flex';escreve('seção skin aberta')},off(){sec.style.display='none';}});
sec.style.display='none';

})();
