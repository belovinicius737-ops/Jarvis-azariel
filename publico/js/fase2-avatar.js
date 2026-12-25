/* FASE 2 · Avatar 3D (extende azariel.js).
   TalkingHead: boca que abre/fecha ao falar. Orbe holográfico aprimorado.
   Painéis flutuantes ao redor do canvas. Sem dependências externas (stdlib puro). */
(function(){'use strict';const J=window.JV;if(!J)return;
const AZ=document.getElementById('az');if(!AZ)return;
const cv=AZ.querySelector('canvas');if(!cv)return;

/* ---------- TalkingHead ---------- */
let bocaAberta=0,ultimaFala=0;
function bocaAtiva(){return (J.VZ&&J.VZ.falando)||Date.now()-ultimaFala<400;}
function desenhaBoca(g,cx,cy,s){
  const f=bocaAtiva();const abrir=f?Math.min(1,(Date.now()-ultimaFala)/300):0;
  const w=s*.12,h=abrir*s*.10;
  g.fillStyle=f?'#ffd76a':'#000';
  g.beginPath();g.ellipse(cx,cy+abrir*s*.02,w,h,0,0,Math.PI*2);g.fill();
  g.strokeStyle='#ff9a2e';g.lineWidth=2*g._dpr||2;g.stroke();
}
/* intercepta falarAzariel para marcar a boca */
const falarOrig=J.falarAzariel;J.falarAzariel=function(t,opts){ultimaFala=Date.now();return falarOrig.call(J,t,opts)};
const falarJarvisOrig=J.falarJarvis;J.falarJarvis=function(t,opts){ultimaFala=Date.now();return falarJarvisOrig.call(J,t,opts)};

/* ---------- Orbe holográfico ---------- */
function anelOrbe(g,t,ox,oy,raio,k,cor){
  g.save();g.globalAlpha=.35*k;g.strokeStyle=cor;g.lineWidth=1.5;
  g.beginPath();
  for(let i=0;i<Math.PI*2;i+=.05){const r=raio+Math.sin(t*2+i*3)*6*k;g.lineTo(ox+Math.cos(i)*r,oy+Math.sin(i)*r)}
  g.closePath();g.stroke();g.restore();
}

/* ---------- Painéis flutuantes ---------- */
const paineis=document.createElement('div');paineis.id='az-paineis';
const st=document.createElement('style');st.textContent=
'#az-paineis{position:absolute;inset:0;pointer-events:none;z-index:45;display:flex;flex-direction:column;gap:6px;padding:8px}'+
'.az-painel{pointer-events:auto;background:rgba(0,0,0,.78);border:1px solid #ff9a2e;color:#e9e4d8;padding:5px 8px;font:11px ui-monospace;max-width:210px;box-shadow:0 0 10px rgba(255,154,46,.35)}'+
'.az-painel.topo{align-self:flex-start;margin-left:92px;top:34px}'+
'.az-painel.esq{align-self:flex-start;margin-left:8px;top:110px}'+
'.az-painel.dir{align-self:flex-end;margin-right:8px;top:110px}'+
'.az-painel .rot{color:#ff9a2e;font-size:9px;letter-spacing:.15em;margin-bottom:2px;display:block}'+
'.az-painel .val{color:#fff;font-size:12px}'+
'.az-painel .val.ok{color:#8fdf8f}'+
'.az-painel .val.er{color:#ff3b1f}';
AZ.append(st,paineis);
const mk=(id,classe,rot,getVal,clsFn)=>{const d=document.createElement('div');d.id=id;d.className='az-painel '+classe;
  d.innerHTML='<span class="rot">'+rot+'</span><span class="val" id="'+id+'-v"></span>';paineis.append(d);
  return function(){const v=getVal();const el=d.querySelector('#'+id+'-v');el.textContent=v;el.className='val '+(clsFn?clsFn(v):'')};
};
const painelModo=mk('azModo','topo','MODO',()=>{const c=AZ.querySelector('#rail button[aria-pressed=true]');return c?c.textContent:'—'});
const painelVoz=mk('azVoz','esq','VOZ',()=>J.VZ&&J.VZ.falando?'FALANDO':'SILENCIOSO',v=>v==='FALANDO'?'ok':'er');
const painelFps=mk('azFps','dir','FPS',()=>Math.round(J.fps||0),v=>+v>=45?'ok':'er');

/* ---------- loop de desenho ---------- */
let rafAz=null;
function frameAz(now){
  /* pintar boca e orbe sobre o canvas do Azariel */
  const g=cv.getContext('2d');g._dpr=Math.min(devicePixelRatio||1,1.5);
  const modo=AZ.querySelector('#rail button[aria-pressed=true]');
  const modoNome=modo?modo.textContent:'';
  if(modoNome==='Humano'){
    const W=cv.width,H=cv.height;
    desenhaBoca(g,W/2,H*.66,H*.5);
  }
  /* orbe sempre visível quando aberto */
  if(AZ.classList.contains('intro')===false){
    anelOrbe(g,now,cv.width/2,cv.height*.52,cv.height*.18,1,'#ff9a2e');
  }
  rafAz=requestAnimationFrame(frameAz);
}

/* hook na abertura do Azariel */
const abrirOrig=window.Azariel&&window.Azariel.abrir;
if(window.Azariel){
  window.Azariel.abrir=function(){abrirOrig&&abrirOrig();if(!rafAz)rafAz=requestAnimationFrame(frameAz)};
  const fecharOrig=window.Azariel.fechar;
  window.Azariel.fechar=function(){fecharOrig&&fecharOrig();if(rafAz){cancelAnimationFrame(rafAz);rafAz=null}}
}

/* atualizar painéis a cada tick */
setInterval(()=>{painelModo();painelVoz();painelFps()},300);

/* quando o Jarvis fala, marca a boca do Azariel se estiver aberto */
J.on('voz',(v)=>{if(v.falando)ultimaFala=Date.now()});
})();
