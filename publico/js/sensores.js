/* Sensores: bateria, rede, movimento, orientação, luz, microfone, localização, aparelho e Termux:API.
   JV.sensores() devolve um resumo curto que o cérebro usa como contexto (localização só se você liberar). */
(function(){'use strict';const{$,H,aviso,vib,api,eTxt,mem}=JV,{bt,inp,nota,sub,tentar}=JV,sec=$('#s-sensores');
sec.append(H('div',{class:'tit'},'SENSORES',H('span',{class:'esp'}),H('span',{class:'dim',id:'snSt',text:'—'})));
const S={bat:null,mov:null,ori:null,luz:null,mic:0,loc:null,movOn:false,micOn:false,hist:new Array(120).fill(0),cx:{}};
const cartao=(id,t)=>{const b=H('b',{id:'sn-'+id,text:'—'}),d=H('div',{class:'cx'},H('h4',{text:t}),b);return d};
const f=(v,n=1)=>v==null||isNaN(v)?'—':(+v).toFixed(n);
/* ---- fontes ---- */
(async()=>{try{const b=await navigator.getBattery();S.bat=b;const u=()=>{S.cx.bat=Math.round(b.level*100)+'%'+(b.charging?' ⚡':'')};u();b.addEventListener('levelchange',u);b.addEventListener('chargingchange',u)}catch(e){}})();
const rede=()=>{const c=navigator.connection||{};return(navigator.onLine===false?'OFFLINE':'ONLINE')+(c.effectiveType?' · '+c.effectiveType.toUpperCase():'')+(c.downlink?' · '+c.downlink+'Mb/s':'')};
function ligaMov(){if(S.movOn)return;S.movOn=true;
  addEventListener('devicemotion',S.dm=e=>{const a=e.accelerationIncludingGravity;if(a&&a.x!=null)S.mov={x:a.x,y:a.y,z:a.z,m:Math.hypot(a.x,a.y,a.z)}});
  addEventListener('deviceorientation',S.dorr=e=>{if(e.beta!=null)S.ori={a:e.alpha,b:e.beta,g:e.gamma}});}
function desligaMov(){if(!S.movOn)return;S.movOn=false;removeEventListener('devicemotion',S.dm);removeEventListener('deviceorientation',S.dorr);S.mov=S.ori=null}
async function ligaMic(){if(S.micOn)return;try{const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false}});const ac=new(window.AudioContext||window.webkitAudioContext)(),an=ac.createAnalyser();an.fftSize=512;ac.createMediaStreamSource(st).connect(an);S.mic_={st,ac,an,buf:new Uint8Array(an.fftSize)};S.micOn=true}catch(e){aviso('▲ MICROFONE NEGADO OU INDISPONÍVEL',3500,1)}}
function desligaMic(){if(!S.micOn)return;S.micOn=false;try{S.mic_.st.getTracks().forEach(t=>t.stop());S.mic_.ac.close()}catch(e){}S.mic=0}
function nivelMic(){const m=S.mic_;if(!m)return 0;m.an.getByteTimeDomainData(m.buf);let s=0;for(const v of m.buf){const d=(v-128)/128;s+=d*d}return Math.min(1,Math.sqrt(s/m.buf.length)*4)}
function luz(){if(S.luzTent)return;S.luzTent=1;try{if('AmbientLightSensor'in window){const s=new AmbientLightSensor({frequency:2});s.onreading=()=>{S.luz=s.illuminance};s.onerror=()=>{};s.start()}}catch(e){}}
const loc=()=>new Promise(ok=>{if(!navigator.geolocation){aviso('▲ SEM GEOLOCALIZAÇÃO AQUI',3000,1);return ok()}navigator.geolocation.getCurrentPosition(p=>{S.loc={lat:+p.coords.latitude.toFixed(4),lon:+p.coords.longitude.toFixed(4),prec:Math.round(p.coords.accuracy),t:Date.now()};ok()},e=>{aviso('▲ LOCALIZAÇÃO NEGADA',3000,1);ok()},{enableHighAccuracy:false,timeout:10000,maximumAge:60000})});
/* resumo para o cérebro (sem localização, a menos que liberada) */
JV.sensores=()=>{const o={};if(S.bat)o.bateria=S.cx.bat;o.rede=rede();if(S.luz!=null)o.luz_lux=Math.round(S.luz);
  if(S.mov)o.movimento=S.mov.m<10.6&&S.mov.m>9.0?'parado':'em movimento';if(mem.ler('jv_sn_loc',false)&&S.loc)o.local=S.loc.lat+','+S.loc.lon;return o};
/* ---- UI ---- */
const A=JV.abas(sec,[['vivo','AO VIVO',tabVivo],['tmx','TERMUX:API',tabTermux]]);
function tabVivo(c){const g=H('div',{class:'grade g4'},cartao('bat','BATERIA'),cartao('rede','REDE'),cartao('mov','ACELERAÇÃO m/s²'),cartao('ori','ORIENTAÇÃO °'),cartao('luz','LUZ AMBIENTE'),cartao('mic','MICROFONE'),cartao('loc','LOCAL'),cartao('dev','APARELHO'));
  const cv=H('canvas',{id:'snCv'});
  const tg=(rot,get,set)=>{const b=H('button',{class:'bt',type:'button'});const at=()=>{b.textContent=rot+': '+(get()?'LIGADO':'DESLIGADO');b.setAttribute('aria-pressed',String(!!get()))};b.onclick=async()=>{vib();await set(!get());at()};at();return b};
  c.append(g,H('div',{class:'cx fgraf'},H('h4',{text:'MOVIMENTO (INTENSIDADE DA ACELERAÇÃO)'}),cv),H('div',{class:'lin q'},tg('MOVIMENTO',()=>S.movOn,v=>v?ligaMov():desligaMov()),tg('MICROFONE',()=>S.micOn,v=>v?ligaMic():desligaMic()),
    bt('LOCALIZAÇÃO',async()=>{await loc();if(S.loc)aviso('▲ '+S.loc.lat+', '+S.loc.lon+' (±'+S.loc.prec+'m)')},'am'),
    tg('ENVIAR LOCAL AO CÉREBRO',()=>mem.ler('jv_sn_loc',false),v=>mem.grava('jv_sn_loc',v))));
  nota(c,'Os sensores ficam no aparelho. O cérebro só recebe um resumo curto (bateria, rede, movimento, luz). A localização só entra se você ligar "ENVIAR LOCAL". No app Android os sensores de movimento e luz funcionam; no navegador comum depende do aparelho. Para ler sensores extras use TERMUX:API.');
  S.cv=JV.canvas(cv);luz()}
function pinta(){const set=(id,v)=>{const e=$('#sn-'+id);if(e)e.textContent=v};if(!$('#sn-bat'))return;
  set('bat',S.cx.bat||'n/d');set('rede',rede());
  set('mov',S.mov?f(S.mov.m)+' ('+f(S.mov.x)+', '+f(S.mov.y)+', '+f(S.mov.z)+')':S.movOn?'aguardando...':'desligado');
  set('ori',S.ori?'α'+f(S.ori.a,0)+' β'+f(S.ori.b,0)+' γ'+f(S.ori.g,0):S.movOn?'aguardando...':'desligado');
  set('luz',S.luz!=null?Math.round(S.luz)+' lx':'n/d');
  set('mic',S.micOn?Math.round(S.mic*100)+'%'+' '+'▮'.repeat(Math.round(S.mic*10)):'desligado');
  set('loc',S.loc?S.loc.lat+', '+S.loc.lon+' ±'+S.loc.prec+'m':'sob demanda');
  set('dev',(navigator.hardwareConcurrency||'?')+' núcleos · '+(navigator.deviceMemory?navigator.deviceMemory+'GB':'?')+' · '+innerWidth+'×'+innerHeight+' · '+JV.fps+'fps');
  $('#snSt').textContent=Object.keys(JV.sensores()).length+' SENSORES NO CONTEXTO'}
function tabTermux(c){const saida=H('pre',{class:'saida',text:'Toque em um botão. Precisa de: pkg install termux-api e do app Termux:API instalado.'});
  const roda=(acao,arg)=>async()=>{if(!JV.REAL){aviso('✕ PEDE O SERVIDOR LOCAL',3000,1);return}const r=await tentar(()=>api('/api/termux',{acao,arg}),()=>acao.toUpperCase());if(r)saida.textContent=typeof r.dados==='string'?r.dados:JSON.stringify(r.dados,null,1)};
  const B=[['BATERIA','bateria'],['WI-FI','wifi'],['GPS','localizacao'],['LISTAR SENSORES','sensores'],['VIBRAR','vibrar'],['LANTERNA ON','lanterna_on'],['LANTERNA OFF','lanterna_off'],['VOLUME','volume']];
  const lin=H('div',{class:'lin q'});B.forEach(([t,a])=>lin.append(bt(t,roda(a))));const sn=inp('tx-s','nome do sensor (ex.: Accelerometer)',40);
  c.append(lin,H('div',{class:'lin'},sn,bt('LER SENSOR',()=>roda('sensor',sn.value.trim())(),'am'),bt('FALAR (TTS DO TERMUX)',()=>roda('falar','Sensores operacionais, senhor.')(),'am')),saida)}
JV.secao('sensores',{on(){A.troca(A.atual()||'vivo')},off(){},
  tick(dt,t){if(S.micOn){S.mic+=(nivelMic()-S.mic)*.4}if(!$('#snCv'))return;if(!S.last||t-S.last>250){S.last=t;pinta()}
    S.hist.push(S.mov?Math.abs(S.mov.m-9.81):0);S.hist.shift();const c=S.cv;if(!c)return;const x=c.ctx,w=c.w,h=c.h;x.clearRect(0,0,w,h);x.strokeStyle='rgba(255,154,46,.2)';x.beginPath();x.moveTo(0,h-1);x.lineTo(w,h-1);x.stroke();
    x.strokeStyle='#58E8FF';x.lineWidth=1.2;x.beginPath();S.hist.forEach((v,i)=>{const X=i/(S.hist.length-1)*w,Y=h-2-Math.min(1,v/12)*(h-4);i?x.lineTo(X,Y):x.moveTo(X,Y)});x.stroke()}});
JV.on('trava',()=>{desligaMov();desligaMic()});
})();
