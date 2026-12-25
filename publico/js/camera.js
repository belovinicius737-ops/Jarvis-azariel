/* FASE 7 · Câmera com indicador visual + abrir apps (Termux:API / Shizuku).
   Só roda em servidor real (./start.sh). A câmera fica no aparelho; o cérebro não recebe imagens. */
(function(){'use strict';const J=window.JV;if(!J)return;
const{$,H,aviso,vib,eTxt,api,mem}=J;
const CAM=$('#s-camera');if(!CAM)return;

/* ---------- estado ---------- */
const C={ativa:false,stream:null,camEl:null,canvas:null,ctx:null,indicador:null,visor:null,
  tipo:'user',foto:false,maos:false};

/* ---------- monta UI ---------- */
function montar(){
  if(C.root)return;
  C.root=H('div',{class:'cam-wrap'});
  const visor=H('div',{class:'visor'});
  C.camEl=document.createElement('video');C.camEl.autoplay=true;C.camEl.playsInline=true;
  C.camEl.style.cssText='width:100%;height:100%;object-fit:cover;background:#000';
  C.canvas=document.createElement('canvas');C.canvas.style.display='none';
  C.ctx=C.canvas.getContext('2d');
  C.indicador=H('div',{class:'led'});
  const ledTexto=H('b',{text:'CÂMERA DESLIGADA'});
  C.indicador.appendChild(ledTexto);C.indicador._texto=ledTexto;
  C.visor=visor;
  visor.append(C.camEl,C.canvas,C.indicador);
  const botoes=H('div',{class:'lin q'});
  const bt=(id,label,fn,cls)=>{const b=H('button',{type:'button',class:'bt'+(cls?' '+cls:''),id,id,onclick:()=>{vib();fn()}});b.textContent=label;return b};
  botoes.append(
    bt('camLigar','LIGAR CÂMERA',liga,'am'),
    bt('camDesligar','DESLIGAR',desliga,'er'),
    bt('camTrocar','TROCAR CÂMERA',trocar),
    bt('camFoto','TIRAR FOTO',foto),
    bt('camMaos','MÃOS (RASTREAR)',toggleMaos),
    bt('camApp','ABRIR APP',abrirAppDialog,'cv'),
    bt('camApps','LISTAR APPS',listarApps));
  const saida=H('pre',{class:'saida',text:''});
  const info=H('div',{class:'cx'},H('p',{text:'O indicador acima acende quando a câmera está ligada. A imagem não sai do aparelho. Para abrir apps no Android use Termux:API (pkg install termux-api) ou conceda permissão de Shizuku no app Android.'}));
  C.root.append(visor,botoes,info,saida);CAM.append(C.root);
  C.saida=saida;
}

/* ---------- câmera ---------- */
async function liga(){
  if(C.ativa)return;
  montar();
  try{
    const str=await navigator.mediaDevices.getUserMedia({video:{facingMode:C.tipo,width:{ideal:1280},height:{ideal:720}},audio:false});
    C.stream=str;C.camEl.srcObject=str;await C.camEl.play();
    C.ativa=true;C.canvas.width=C.camEl.videoWidth||640;C.canvas.height=C.camEl.videoHeight||480;
    acende(true);J.setEstado('câmera');aviso('CÂMERA LIGADA · '+ (C.tipo==='user'?'frontal':'traseira'),3000);
    if(!C.tick){J.on('tickCam',tickCam);C.tick=true;}requestAnimationFrame(()=>J.emit('tickCam'));
  }catch(e){C.ativa=false;acende(false);aviso('✕ '+ (e.name||'ERRO AO LIGAR CÂMERA'),4000,1);}
}
function desliga(){
  if(!C.ativa)return;
  C.ativa=false;if(C.stream){try{C.stream.getTracks().forEach(t=>t.stop())}catch(e){}}C.stream=null;
  C.camEl.srcObject=null;acende(false);J.setEstado('ocioso');aviso('CÂMERA DESLIGADA',2500);
}
function trocar(){C.tipo=C.tipo==='user'?'environment':'user';desliga();setTimeout(()=>liga(),300);}
function acende(on){C.indicador.classList.toggle('on',on);C.indicador._texto.textContent=on?'CÂMERA LIGADA · '+ (C.tipo==='user'?'FRONTAL':'TRASEIRA'):'CÂMERA DESLIGADA';}
function foto(){
  if(!C.ativa){aviso('LIGUE A CÂMERA PRIMEIRO',2500);return}
  C.ctx.drawImage(C.camEl,0,0,C.canvas.width,C.canvas.height);
  const url=C.canvas.toDataURL('image/jpeg',0.85);
  const a=document.createElement('a');a.download='jarvis-camera-'+new Date().toISOString().slice(0,13)+'.jpg';a.href=url;a.click();
  aviso('FOTO SALVA (não sai do aparelho)',3000);
}
/* ---------- rastreamento de mãos (usa maos.js se existir) ---------- */
function toggleMaos(){
  if(!J.maos){aviso('RASTREADOR DE MÃOS NÃO CARREGADO',3000);return}
  if(J.maos.ativa()){J.maos.desliga();C.maos=false;aviso('RASTREADOR DESLIGADO',2500)}
  else{J.maos.liga();C.maos=true;aviso('RASTREADOR LIGADO · mostre a mão à câmera',3000)}
}
/* ---------- apps (Termux:API / Shizuku) ---------- */
function abrirAppDialog(){
  const nome=prompt('Pacote do app (ex.: com.termux, com.android.chrome) ou "listar" para ver os instalados:');
  if(!nome)return;
  if(nome.trim()==='listar'){listarApps();return}
  abrirApp(nome.trim());
}
async function abrirApp(pacote){
  if(!J.REAL){aviso('✕ PRECISA DO SERVIDOR LOCAL',3000);return}
  try{const r=await api('/api/app/abrir',{pacote});C.saida.textContent='ABRIR '+pacote+': '+ (r.ok?'OK':JSON.stringify(r));aviso(r.ok?'APP ABERTO':'FALHA AO ABRIR APP',3000,r.ok?0:1)}
  catch(e){C.saida.textContent='✕ '+J.eTxt(e);aviso('✕ '+J.eTxt(e),4000,1)}
}
async function listarApps(){
  if(!J.REAL){aviso('✕ PRECISA DO SERVIDOR LOCAL',3000);return}
  try{const r=await api('/api/app/listar');const itens=(r.dados&&r.dados.itens)||[];C.saida.textContent=itens.length?itens.slice(0,60).join('\n'):'NENHUM APP LISTADO';aviso(itens.length+' APP(S) LISTADO(S)',3000)}
  catch(e){C.saida.textContent='✕ '+J.eTxt(e);aviso('✕ '+J.eTxt(e),4000,1)}
}
/* ---------- loop leve (mantém visor ajustado) ---------- */
function tickCam(){if(!C.ativa)return;if(!C.tickCamT||Date.now()-C.tickCamT>200){C.tickCamT=Date.now();J.emit('fit')}}
/* ---------- desliga ao sair da seção / travar ---------- */
J.on('trava',desliga);
/* ---------- expõe ---------- */
J.camera={liga,desliga,ativa:()=>C.ativa,tipo:()=>C.tipo,foto};
/* ---------- seção ---------- */
J.secao('camera',{on(){montar();},off(){desliga()}});
if(J.SEC){J.SEC.push(['camera','CÂMERA']);const btn=H('button',{type:'button','data-id':'camera',onclick:function(){J.vib();J.nav('camera')}},H('i',{text:pad(J.SEC.length-1)}),'CÂMERA');const rail=$('#rail');if(rail)rail.append(btn)}
function pad(n){return String(n).padStart(2,'0');}
})();
