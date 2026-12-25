/* Início: reator com estados + telemetria */
(function(){'use strict';const{$,H}=JV,sec=$('#s-inicio'),TAU=Math.PI*2;
const cv=H('canvas',{id:'inCv'}),fala=H('div',{id:'fala'});
const cx=(t,id)=>H('div',{class:'cx'},H('h4',{text:t}),H('b',{id,text:'—'}));
sec.append(cv,H('div',{class:'tel e'},cx('TOKENS HOJE','tTok'),cx('FPS','tFps'),cx('BATERIA','tBat'),cx('REDE','tRede')),
  H('div',{class:'tel d'},cx('ESTADO','tEst'),cx('MEMÓRIA','tMem'),cx('MÓDULOS','tMod'),cx('WHATSAPP','tWpp')),fala);
const C=JV.canvas(cv);const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
const P=Array.from({length:140},()=>({a:rnd()*TAU,r:.55+rnd()*.7,v:(.1+rnd()*.5)*(rnd()<.5?-1:1),z:rnd()}));let faiscas=[];
JV.secao('inicio',{on(){C.ajusta();atualiza();if(!this.t)this.t=setInterval(()=>{if(JV.atual==='inicio')atualiza()},4000)},off(){},
 tick(dt,t){t/=1000;const x=C.ctx,w=C.w,h=C.h,cx0=w/2,cy0=h/2-6,R=Math.min(h*.40,w*.2);x.clearRect(0,0,w,h);
  const e=JV.estado,cor=e==='erro'?'#FF3B1F':e==='offline'?'#6B6259':'#FF9A2E',cor2=e==='erro'?'#FF3B1F':e==='offline'?'#6B6259':'#58E8FF',v=e==='pensando'?3:1;
  x.save();x.translate(cx0,cy0);x.globalCompositeOperation='lighter';
  const g=x.createRadialGradient(0,0,0,0,0,R*1.5);g.addColorStop(0,cor+'55');g.addColorStop(.5,cor+'14');g.addColorStop(1,'transparent');x.fillStyle=g;x.beginPath();x.arc(0,0,R*1.5,0,TAU);x.fill();
  x.strokeStyle=cor;x.lineWidth=1;x.globalAlpha=.9;x.beginPath();x.arc(0,0,R,0,TAU);x.stroke();
  x.globalAlpha=.8;for(let i=0;i<90;i++){const a=i/90*TAU+t*.1*v,l=i%5?4:9;x.beginPath();x.moveTo(Math.cos(a)*R,Math.sin(a)*R);x.lineTo(Math.cos(a)*(R-l),Math.sin(a)*(R-l));x.stroke()}
  x.strokeStyle=cor2;x.lineWidth=2;for(let k=0;k<3;k++){const a=t*.6*v+k*TAU/3;x.beginPath();x.arc(0,0,R*.82,a,a+1.4);x.stroke()}
  x.lineWidth=1;x.setLineDash([3,4]);x.beginPath();x.arc(0,0,R*.68,-t*.8*v,-t*.8*v+TAU*.9);x.stroke();x.setLineDash([]);
  x.strokeStyle=cor;for(let k=0;k<4;k++){const a=k*TAU/4+Math.PI/4+t*.15*v;x.save();x.rotate(a);x.strokeRect(R*.3,-4,R*.28,8);x.restore()}
  x.beginPath();for(let k=0;k<3;k++){const a=k*TAU/3-Math.PI/2+t*.2*v;x.lineTo(Math.cos(a)*R*.5,Math.sin(a)*R*.5)}x.closePath();x.stroke();
  const p=1+Math.sin(t*(e==='pensando'?9:2.4))*.08,cg=x.createRadialGradient(0,0,0,0,0,R*.34*p);cg.addColorStop(0,'#FFF6E2');cg.addColorStop(.25,'#FFF6E2');cg.addColorStop(.5,cor);cg.addColorStop(.8,cor+'44');cg.addColorStop(1,'transparent');x.fillStyle=cg;x.globalAlpha=1;x.beginPath();x.arc(0,0,R*.34*p,0,TAU);x.fill();
  const n=Math.max(30,P.length-(JV.nivel-1)*28);x.fillStyle=cor2;for(let i=0;i<n;i++){const q=P[i];q.a+=q.v*dt*v*.6;x.globalAlpha=.25+.5*q.z;x.fillRect(Math.cos(q.a)*R*q.r-1,Math.sin(q.a)*R*q.r*.8-1,2,2)}
  if(Math.random()<.04*v&&faiscas.length<8)faiscas.push({a:rnd()*TAU,l:0});faiscas=faiscas.filter(s=>(s.l+=dt*2.2)<1);x.strokeStyle='#FFF6E2';faiscas.forEach(s=>{x.globalAlpha=1-s.l;x.beginPath();x.moveTo(Math.cos(s.a)*R*.4,Math.sin(s.a)*R*.4);x.lineTo(Math.cos(s.a)*R*(.4+s.l*.8),Math.sin(s.a)*R*(.4+s.l*.8));x.stroke()});
  x.restore()}});
async function atualiza(){$('#tFps').textContent=JV.fps;$('#tEst').textContent=JV.estado.toUpperCase();$('#tRede').textContent=navigator.onLine===false?'OFFLINE':'ONLINE';
  try{const b=await navigator.getBattery();$('#tBat').textContent=Math.round(b.level*100)+'%'+(b.charging?' ⚡':'')}catch(e){$('#tBat').textContent='n/d'}
  if(!JV.REAL||JV.travado){$('#tTok').textContent='—';return}
  try{const s=await JV.api('/api/estado');$('#tTok').textContent=s.tokens>=1000?(s.tokens/1000).toFixed(1)+'K':s.tokens;JV.setTokens(s.tokens);
    const m=await JV.api('/api/memoria');$('#tMem').textContent=m.fatos.length+' FATOS';const md=await JV.api('/api/modulos');$('#tMod').textContent=md.modulos.filter(x=>x.ativo).length+' ATIVOS';
    const w=await JV.api('/api/wpp/estado');$('#tWpp').textContent=!w.ponte.online?'PARADO':w.ponte.estado==='conectado'?(w.ligado?'ATIVO':'PAUSADO'):w.ponte.estado.toUpperCase()}catch(e){}}
JV.on('fps',f=>{if(JV.atual==='inicio')$('#tFps').textContent=f});JV.on('estado',()=>{if(JV.atual==='inicio')$('#tEst').textContent=JV.estado.toUpperCase()});
JV.on('login',()=>{if(JV.atual==='inicio')atualiza()});
JV.on('ouvindo',t=>{fala.textContent='◉ '+t});JV.fala=t=>{fala.textContent=String(t).slice(0,120)};
})();
