/* Hologramas embutidos (definições em dados, no mesmo formato que a FORJA e o servidor usam). Lidos por holo.js. */
(function(){'use strict';const TAU=Math.PI*2,r2=n=>Math.round(n*1000)/1000;
const E=(t,o)=>Object.assign({t},o),P=(nome,prims,cor,dir)=>({nome,cor:cor?1:0,dir:dir||[0,1,0],prims});
const cx=(x,y,z)=>[x,y,z];
const D=[];

D.push({nome:'atomo',titulo:'ÁTOMO',partes:[
  P('nucleo',[E('esfera',{c:cx(0,0,0),r:cx(.17,.17,.17),n:110}),E('esfera',{c:cx(.07,.05,0),r:cx(.08,.08,.08),n:30}),E('esfera',{c:cx(-.06,-.04,.05),r:cx(.08,.08,.08),n:30})],1,[0,0,1]),
  P('orbita-a',[E('anel',{c:cx(0,0,0),r:.95,pl:'xy',n:70,rx:.38}),E('esfera',{c:cx(.95,0,0),r:cx(.06,.06,.06),n:30})],0,[1,.4,0]),
  P('orbita-b',[E('anel',{c:cx(0,0,0),r:.95,pl:'xz',n:70,rx:.38}),E('esfera',{c:cx(0,0,.38),r:cx(.06,.06,.06),n:30})],0,[-1,.4,0]),
  P('orbita-c',[E('anel',{c:cx(0,0,0),r:.95,pl:'yz',n:70,rx:.38}),E('esfera',{c:cx(0,.95,0),r:cx(.06,.06,.06),n:30})],1,[0,-1,.5])]});

D.push({nome:'galaxia',titulo:'GALÁXIA',partes:[
  P('bracos',[E('espiral',{c:cx(0,0,0),r:1,voltas:1.7,n:1500,bracos:3,disp:.55})],0,[0,.7,0]),
  P('nucleo',[E('esfera',{c:cx(0,0,0),r:cx(.2,.12,.2),n:160})],1,[0,1.2,0]),
  P('halo',[E('anel',{c:cx(0,0,0),r:1.05,pl:'xz',n:80}),E('anel',{c:cx(0,0,0),r:.62,pl:'xz',n:60})],1,[0,-.8,0])]});

(()=>{const pl=[[.36,.05,0],[.52,.07,1],[.68,.09,0],[.82,.07,1],[.96,.11,0]],ps=[P('sol',[E('esfera',{c:cx(0,0,0),r:cx(.2,.2,.2),n:130})],1,[0,1,0]),P('orbitas',pl.map(o=>E('anel',{c:cx(0,0,0),r:o[0],pl:'xz',n:60})),0,[0,-.4,0])];
  pl.forEach((o,i)=>{const a=i*1.9+.4;ps.push(P('planeta',[E('esfera',{c:cx(r2(Math.cos(a)*o[0]),0,r2(Math.sin(a)*o[0])),r:cx(o[1],o[1],o[1]),n:40})],o[2],[Math.cos(a),.6,Math.sin(a)]))});
  D.push({nome:'sistema-solar',titulo:'SISTEMA SOLAR',partes:ps})})();

D.push({nome:'saturno',titulo:'SATURNO',partes:[
  P('planeta',[E('esfera',{c:cx(0,0,0),r:cx(.42,.42,.42),n:330}),E('anel',{c:cx(0,0,0),r:.42,pl:'xz',n:60})],0,[0,1,0]),
  P('aneis',[E('anel',{c:cx(0,0,0),r:.62,pl:'xz',n:80}),E('anel',{c:cx(0,0,0),r:.72,pl:'xz',n:90}),E('anel',{c:cx(0,0,0),r:.82,pl:'xz',n:100}),E('anel',{c:cx(0,0,0),r:.95,pl:'xz',n:110})],1,[0,-.6,0])]});

D.push({nome:'foguete',titulo:'FOGUETE',partes:[
  P('corpo',[E('cilindro',{c:cx(0,0,0),r:.22,h:1.1,n:28})],0,[0,0,1]),
  P('ogiva',[E('cone',{c:cx(0,.8,0),r:.22,h:.5,n:28})],1,[0,1.2,0]),
  P('janela',[E('anel',{c:cx(0,.25,.22),r:.09,pl:'xy',n:18}),E('anel',{c:cx(0,.25,.22),r:.055,pl:'xy',n:12})],1,[0,0,1.4]),
  P('aleta-e',[E('poli',{p:[cx(-.22,-.55,0),cx(-.52,-.88,0),cx(-.22,-.2,0)],fechado:true}),E('linha',{a:cx(-.22,-.55,0),b:cx(-.52,-.88,0),n:8})],0,[-1,-.5,0]),
  P('aleta-d',[E('poli',{p:[cx(.22,-.55,0),cx(.52,-.88,0),cx(.22,-.2,0)],fechado:true}),E('linha',{a:cx(.22,-.55,0),b:cx(.52,-.88,0),n:8})],0,[1,-.5,0]),
  P('chama',[E('helice',{c:cx(0,-.85,0),r:.09,h:.45,voltas:4,n:70}),E('linha',{a:cx(0,-.55,0),b:cx(0,-1,0),n:8})],1,[0,-1.4,0])]});

D.push({nome:'aviao',titulo:'AVIÃO',partes:[
  P('fuselagem',[E('caixa',{c:cx(0,0,0),s:cx(1.5,.2,.2),n:10}),E('linha',{a:cx(.75,.1,.1),b:cx(1,0,0),n:5}),E('linha',{a:cx(.75,-.1,.1),b:cx(1,0,0),n:5}),E('linha',{a:cx(.75,.1,-.1),b:cx(1,0,0),n:5}),E('linha',{a:cx(.75,-.1,-.1),b:cx(1,0,0),n:5})],0,[0,0,0]),
  P('asa-e',[E('poli',{p:[cx(.15,0,.1),cx(-.2,0,.95),cx(-.38,0,.95),cx(-.3,0,.1)],fechado:true}),E('linha',{a:cx(.15,0,.1),b:cx(-.3,0,.1),n:8})],0,[0,0,1.2]),
  P('asa-d',[E('poli',{p:[cx(.15,0,-.1),cx(-.2,0,-.95),cx(-.38,0,-.95),cx(-.3,0,-.1)],fechado:true}),E('linha',{a:cx(.15,0,-.1),b:cx(-.3,0,-.1),n:8})],0,[0,0,-1.2]),
  P('leme',[E('poli',{p:[cx(-.6,.1,0),cx(-.82,.45,0),cx(-.9,.45,0),cx(-.78,.1,0)],fechado:true}),E('poli',{p:[cx(-.65,.0,.1),cx(-.85,0,.4),cx(-.92,0,.4),cx(-.8,0,.1)],fechado:true}),E('poli',{p:[cx(-.65,0,-.1),cx(-.85,0,-.4),cx(-.92,0,-.4),cx(-.8,0,-.1)],fechado:true})],1,[-1,.8,0]),
  P('motores',[E('cilindro',{c:cx(-.05,-.14,.5),r:.07,h:.28,n:14}),E('cilindro',{c:cx(-.05,-.14,-.5),r:.07,h:.28,n:14})],1,[0,-1,0])]});

D.push({nome:'robo',titulo:'ROBÔ',partes:[
  P('cabeca',[E('caixa',{c:cx(0,.72,0),s:cx(.42,.34,.34),n:6}),E('linha',{a:cx(0,.89,0),b:cx(0,1.05,0),n:4}),E('esfera',{c:cx(0,1.08,0),r:cx(.04,.04,.04),n:20})],0,[0,1.3,0]),
  P('olhos',[E('anel',{c:cx(-.1,.74,.17),r:.045,pl:'xy',n:12}),E('anel',{c:cx(.1,.74,.17),r:.045,pl:'xy',n:12}),E('linha',{a:cx(-.1,.62,.17),b:cx(.1,.62,.17),n:8})],1,[0,1,1.4]),
  P('torso',[E('caixa',{c:cx(0,.15,0),s:cx(.62,.72,.36),n:8}),E('anel',{c:cx(0,.2,.18),r:.1,pl:'xy',n:16})],0,[0,0,0]),
  P('braco-e',[E('caixa',{c:cx(-.45,.2,0),s:cx(.14,.6,.14),n:6}),E('esfera',{c:cx(-.45,-.15,0),r:cx(.08,.08,.08),n:30})],1,[-1.2,0,0]),
  P('braco-d',[E('caixa',{c:cx(.45,.2,0),s:cx(.14,.6,.14),n:6}),E('esfera',{c:cx(.45,-.15,0),r:cx(.08,.08,.08),n:30})],1,[1.2,0,0]),
  P('perna-e',[E('caixa',{c:cx(-.15,-.55,0),s:cx(.18,.56,.18),n:6}),E('caixa',{c:cx(-.15,-.88,.07),s:cx(.24,.08,.32),n:4})],0,[-.6,-1,0]),
  P('perna-d',[E('caixa',{c:cx(.15,-.55,0),s:cx(.18,.56,.18),n:6}),E('caixa',{c:cx(.15,-.88,.07),s:cx(.24,.08,.32),n:4})],0,[.6,-1,0])]});

D.push({nome:'cerebro',titulo:'CÉREBRO',partes:[
  P('hemisferio-e',[E('nuvem',{c:cx(-.24,.12,0),r:cx(.42,.5,.7),n:620}),E('anel',{c:cx(-.24,.12,0),r:.5,pl:'yz',n:30,rx:.7})],0,[-1,.3,0]),
  P('hemisferio-d',[E('nuvem',{c:cx(.24,.12,0),r:cx(.42,.5,.7),n:620}),E('anel',{c:cx(.24,.12,0),r:.5,pl:'yz',n:30,rx:.7})],0,[1,.3,0]),
  P('cerebelo',[E('esfera',{c:cx(0,-.32,-.42),r:cx(.3,.17,.22),n:150}),E('anel',{c:cx(0,-.32,-.42),r:.3,pl:'xz',n:24,rx:.22})],1,[0,-.6,-1]),
  P('tronco',[E('cilindro',{c:cx(0,-.62,-.12),r:.08,h:.45,n:14})],1,[0,-1.2,0])]});

(()=>{const h=t=>[16*Math.pow(Math.sin(t),3)/18,(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/18],fatia=(z,k)=>E('poli',{p:Array.from({length:30},(_,i)=>{const q=h(i/30*TAU);return[r2(q[0]*k),r2(q[1]*k+.08),z]}),fechado:true}),zs=[.04,.1,.16,.21,.25,.28];
  D.push({nome:'coracao',titulo:'CORAÇÃO',partes:[
    P('frente',zs.map(z=>fatia(z,Math.sqrt(Math.max(.02,1-Math.pow(z/.3,2))))),0,[0,0,1]),
    P('tras',zs.map(z=>fatia(-z,Math.sqrt(Math.max(.02,1-Math.pow(z/.3,2))))),0,[0,0,-1]),
    P('veias',[E('cilindro',{c:cx(-.12,.78,0),r:.06,h:.3,n:12}),E('cilindro',{c:cx(.12,.78,0),r:.06,h:.3,n:12}),E('helice',{c:cx(0,.5,0),r:.05,h:.4,voltas:3,n:40})],1,[0,1,0])]})})();

(()=>{const cub=(s)=>[...[-1,1]].flatMap(i=>[-1,1].flatMap(j=>[-1,1].map(k=>cx(i*s,j*s,k*s)))),A=cub(.62),B=cub(.3);
  D.push({nome:'tesseract',titulo:'TESSERACT',partes:[
    P('externo',[E('caixa',{c:cx(0,0,0),s:cx(1.24,1.24,1.24),n:10})],0,[0,0,1]),
    P('interno',[E('caixa',{c:cx(0,0,0),s:cx(.6,.6,.6),n:7})],1,[0,0,0]),
    P('ligacoes',A.map((a,i)=>E('linha',{a,b:B[i],n:9})),1,[0,1,0])]})})();

D.push({nome:'piramide',titulo:'PIRÂMIDE',partes:[
  P('base',[E('poli',{p:[cx(-.7,-.6,-.7),cx(.7,-.6,-.7),cx(.7,-.6,.7),cx(-.7,-.6,.7)],fechado:true}),E('caixa',{c:cx(0,-.66,0),s:cx(1.4,.1,1.4),n:8})],0,[0,-1,0]),
  P('arestas',[cx(-.7,-.6,-.7),cx(.7,-.6,-.7),cx(.7,-.6,.7),cx(-.7,-.6,.7)].map(a=>E('linha',{a,b:cx(0,.8,0),n:16})),0,[0,.3,0]),
  P('degraus',[.2,-.1,-.4].map((y,i)=>{const s=.7*(.8-y)/1.4;return E('poli',{p:[cx(-s,y,-s),cx(s,y,-s),cx(s,y,s),cx(-s,y,s)],fechado:true})}),1,[0,.8,0]),
  P('olho',[E('anel',{c:cx(0,.15,.0),r:.12,pl:'xz',n:18}),E('esfera',{c:cx(0,.15,0),r:cx(.05,.05,.05),n:30})],1,[0,1.4,0])]});

D.push({nome:'torre',titulo:'TORRE',partes:[
  P('base',[E('caixa',{c:cx(0,-.8,0),s:cx(.8,.16,.8),n:8}),E('caixa',{c:cx(0,-.55,0),s:cx(.6,.4,.6),n:8})],0,[0,-1,0]),
  P('meio',[E('caixa',{c:cx(0,-.1,0),s:cx(.42,.5,.42),n:8}),E('caixa',{c:cx(0,.3,0),s:cx(.3,.3,.3),n:6})],0,[0,0,0]),
  P('topo',[E('cilindro',{c:cx(0,.62,0),r:.14,h:.26,n:16}),E('cone',{c:cx(0,.88,0),r:.14,h:.2,n:16})],1,[0,1,0]),
  P('antena',[E('linha',{a:cx(0,.95,0),b:cx(0,1.25,0),n:10}),E('esfera',{c:cx(0,1.27,0),r:cx(.03,.03,.03),n:16})],1,[0,1.6,0]),
  P('suportes',[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>E('linha',{a:cx(x*.4,-.72,z*.4),b:cx(x*.2,.2,z*.2),n:14})),1,[0,.2,0])]});

D.push({nome:'satelite',titulo:'SATÉLITE',partes:[
  P('corpo',[E('caixa',{c:cx(0,0,0),s:cx(.36,.36,.36),n:6}),E('anel',{c:cx(0,0,.18),r:.1,pl:'xy',n:16})],0,[0,0,0]),
  P('painel-e',[E('caixa',{c:cx(-.65,0,0),s:cx(.8,.02,.36),n:8}),E('linha',{a:cx(-.25,0,0),b:cx(-.18,0,0),n:3})],1,[-1.3,0,0]),
  P('painel-d',[E('caixa',{c:cx(.65,0,0),s:cx(.8,.02,.36),n:8}),E('linha',{a:cx(.25,0,0),b:cx(.18,0,0),n:3})],1,[1.3,0,0]),
  P('antena',[E('linha',{a:cx(0,.18,0),b:cx(0,.42,0),n:6}),E('anel',{c:cx(0,.42,0),r:.17,pl:'xz',n:24}),E('anel',{c:cx(0,.42,0),r:.1,pl:'xz',n:16})],0,[0,1.3,0])]});

(()=>{const hx=Array.from({length:6},(_,i)=>{const a=i/6*TAU;return[r2(Math.cos(a)*.5),r2(Math.sin(a)*.5)]}),hh=Array.from({length:6},(_,i)=>{const a=i/6*TAU;return[r2(Math.cos(a)*.95),r2(Math.sin(a)*.95)]});
  D.push({nome:'molecula',titulo:'MOLÉCULA',partes:[
    P('carbonos',hx.map(p=>E('esfera',{c:cx(p[0],p[1],0),r:cx(.1,.1,.1),n:45})),0,[0,0,1]),
    P('hidrogenios',hh.map(p=>E('esfera',{c:cx(p[0],p[1],0),r:cx(.06,.06,.06),n:28})),1,[0,0,-1]),
    P('ligacoes',[...hx.map((p,i)=>E('linha',{a:cx(p[0],p[1],0),b:cx(hx[(i+1)%6][0],hx[(i+1)%6][1],0),n:8})),...hx.map((p,i)=>E('linha',{a:cx(p[0]*1.2,p[1]*1.2,0),b:cx(hh[i][0]*.92,hh[i][1]*.92,0),n:6})),E('anel',{c:cx(0,0,0),r:.34,pl:'xy',n:30})],1,[0,1,0])]})})();

D.push({nome:'mao',titulo:'MÃO',partes:[
  P('palma',[E('caixa',{c:cx(0,-.3,0),s:cx(.62,.56,.14),n:8}),E('anel',{c:cx(0,-.62,0),r:.2,pl:'xy',n:18,rx:.1})],0,[0,-.6,0]),
  ...[[-.24,.55],[-.08,.72],[.08,.78],[.24,.68]].map(([x,l],i)=>P('dedo',[E('poli',{p:[cx(x,-.02,0),cx(x,l*.45-.02,0),cx(x,l-.02,0)]}),E('esfera',{c:cx(x,l*.45-.02,0),r:cx(.04,.04,.04),n:16}),E('esfera',{c:cx(x,l-.02,0),r:cx(.035,.035,.035),n:14})],i%2,[x*3,1,0])),
  P('polegar',[E('poli',{p:[cx(-.31,-.4,0),cx(-.52,-.2,0),cx(-.64,.0,0)]}),E('esfera',{c:cx(-.52,-.2,0),r:cx(.045,.045,.045),n:16}),E('esfera',{c:cx(-.64,0,0),r:cx(.04,.04,.04),n:14})],1,[-1.2,.4,0])]});

D.push({nome:'donut',titulo:'TORO',partes:[
  P('anel-externo',[E('toro',{c:cx(0,0,0),R:.62,r:.24,n:22,m:34})],0,[0,.8,0]),
  P('nucleo',[E('anel',{c:cx(0,0,0),r:.38,pl:'xz',n:50}),E('anel',{c:cx(0,0,0),r:.86,pl:'xz',n:80})],1,[0,-.6,0])]});

D.push({nome:'cubo-dados',titulo:'DADO',partes:[
  P('cubo',[E('caixa',{c:cx(0,0,0),s:cx(1.1,1.1,1.1),n:10})],0,[0,0,0]),
  P('face-1',[E('esfera',{c:cx(0,0,.57),r:cx(.07,.07,.02),n:24})],1,[0,0,1.2]),
  P('face-2',[E('esfera',{c:cx(.57,.25,.25),r:cx(.02,.07,.07),n:20}),E('esfera',{c:cx(.57,-.25,-.25),r:cx(.02,.07,.07),n:20})],1,[1.2,0,0]),
  P('face-3',[E('esfera',{c:cx(-.25,.57,.25),r:cx(.07,.02,.07),n:20}),E('esfera',{c:cx(0,.57,0),r:cx(.07,.02,.07),n:20}),E('esfera',{c:cx(.25,.57,-.25),r:cx(.07,.02,.07),n:20})],1,[0,1.2,0])]});

D.forEach(d=>{const a={galaxia:.6,'sistema-solar':.5,saturno:.42}[d.nome];if(a)d.incl=a});
JV.holoExtras=D;
})();
