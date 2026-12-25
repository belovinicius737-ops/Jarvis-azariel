/* Laboratório holográfico: modelos procedurais em Canvas 2D, controle por mãos (MediaPipe) ou toque, voz e modo demo. */
(function(){'use strict';const{$,$$,H,aviso,vib}=JV,L=HoloLogica,TAU=Math.PI*2;
const sec=$('#s-holo');
/* ================= modelos ================= */
const rngs=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const Parte=(nome,cor,dir)=>({nome,cor,dir,p:[],e:[]});
const add=(P,x,y,z)=>{P.p.push(x,y,z);return P.p.length/3-1};
function linha(P,a,b,n){const i0=add(P,a[0],a[1],a[2]);for(let k=1;k<=n;k++){const t=k/n;add(P,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t)}P.e.push(i0,P.p.length/3-1)}
function anel(P,c,r,pl,n,rx){rx=rx||r;let ini=-1,prev=-1;for(let k=0;k<=n;k++){const a=k/n*TAU,u=Math.cos(a)*r,v=Math.sin(a)*rx;const q=pl==='xy'?[c[0]+u,c[1]+v,c[2]]:pl==='xz'?[c[0]+u,c[1],c[2]+v]:[c[0],c[1]+u,c[2]+v];
  if(k===n)break;const i=add(P,q[0],q[1],q[2]);if(ini<0)ini=i;if(prev>=0)P.e.push(prev,i);prev=i}P.e.push(prev,ini)}
function caixa(P,c,s,n){const[x,y,z]=c,[a,b,d]=[s[0]/2,s[1]/2,s[2]/2];const V=[];for(const i of[-1,1])for(const j of[-1,1])for(const k of[-1,1])V.push([x+i*a,y+j*b,z+k*d]);
  [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]].forEach(([i,j])=>linha(P,V[i],V[j],n))}
function prisma(P,B,T,n){for(let i=0;i<4;i++){linha(P,B[i],B[(i+1)%4],n);linha(P,T[i],T[(i+1)%4],n);linha(P,B[i],T[i],Math.max(2,n>>1))}}
function esfera(P,n,c,r,filtro,rnd){const g=Math.PI*(3-Math.sqrt(5));for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,rr=Math.sqrt(1-y*y),a=i*g;const q=[Math.cos(a)*rr*r[0],y*r[1],Math.sin(a)*rr*r[2]];
  const w=[c[0]+q[0],c[1]+q[1],c[2]+q[2]];if(!filtro||filtro(w,q))add(P,w[0],w[1],w[2])}}
function modelo(nome,partes){const R=rngs(nome.length*977+13);let ymin=1e9,ymax=-1e9;partes.forEach(P=>{for(let i=1;i<P.p.length;i+=3){ymin=Math.min(ymin,P.p[i]);ymax=Math.max(ymax,P.p[i])}});
  partes.forEach(P=>{const n=P.p.length/3;P.n=n;P.pts=new Float32Array(P.p);P.th=new Float32Array(n);P.dr=new Float32Array(n*3);P.A=new Float32Array(n);P.X=new Float32Array(n);P.Y=new Float32Array(n);P.Z=new Float32Array(n);
    for(let i=0;i<n;i++){const h=(P.pts[i*3+1]-ymin)/(ymax-ymin||1);P.th[i]=.62*h+.33*R();P.dr[i*3]=(R()-.5)*1.6;P.dr[i*3+1]=.3+R()*1.3;P.dr[i*3+2]=(R()-.5)*1.6}delete P.p});
  return{nome,partes}}
/* primitivas extras + construtor a partir de definição (embutidos, FORJA e IA usam o mesmo formato) */
function nuvem(P,n,c,r,R){let k=0,g=0;while(k<n&&g<n*30){g++;const x=R()*2-1,y=R()*2-1,z=R()*2-1;if(x*x+y*y+z*z<=1){add(P,c[0]+x*r[0],c[1]+y*r[1],c[2]+z*r[2]);k++}}}
function cilindro(P,c,r,h,n){const[x,y,z]=c,u=h/2;anel(P,[x,y-u,z],r,'xz',n);anel(P,[x,y+u,z],r,'xz',n);for(let k=0;k<8;k++){const a=k/8*TAU,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;linha(P,[px,y-u,pz],[px,y+u,pz],6)}}
function cone(P,c,r,h,n){const[x,y,z]=c,u=h/2;anel(P,[x,y-u,z],r,'xz',n);for(let k=0;k<8;k++){const a=k/8*TAU;linha(P,[x+Math.cos(a)*r,y-u,z+Math.sin(a)*r],[x,y+u,z],6)}}
function helice(P,c,r,h,voltas,n){let prev=-1;for(let i=0;i<=n;i++){const t=i/n,a=t*voltas*TAU,j=add(P,c[0]+Math.cos(a)*r,c[1]-h/2+t*h,c[2]+Math.sin(a)*r);if(prev>=0)P.e.push(prev,j);prev=j}}
function toro(P,c,R0,r,n,m){for(let j=0;j<m;j++){const u=j/m*TAU,cu=Math.cos(u),su=Math.sin(u);let ini=-1,prev=-1;for(let k=0;k<n;k++){const v=k/n*TAU,rr=R0+r*Math.cos(v);const i=add(P,c[0]+cu*rr,c[1]+r*Math.sin(v),c[2]+su*rr);if(ini<0)ini=i;if(prev>=0)P.e.push(prev,i);prev=i}P.e.push(prev,ini)}}
function espiral(P,c,r,voltas,n,bracos,disp,R){const por=Math.max(1,Math.floor(n/bracos));for(let b=0;b<bracos;b++)for(let i=0;i<por;i++){const t=i/por,a=t*voltas*TAU+b*TAU/bracos,rad=t*r,j=(R()-.5)*disp*r*.35*(1-t*.4);add(P,c[0]+Math.cos(a)*rad+j,c[1]+(R()-.5)*disp*r*.12,c[2]+Math.sin(a)*rad+(R()-.5)*disp*r*.35*(1-t*.4))}}
function poli(P,pts,fechado){let prev=-1,ini=-1;pts.forEach(q=>{const i=add(P,q[0],q[1],q[2]);if(ini<0)ini=i;if(prev>=0)P.e.push(prev,i);prev=i});if(fechado&&pts.length>2)P.e.push(prev,ini)}
const PRIM={esfera:(P,p)=>esfera(P,p.n,p.c,p.r),nuvem:(P,p,R)=>nuvem(P,p.n,p.c,p.r,R),caixa:(P,p)=>caixa(P,p.c,p.s,p.n),anel:(P,p)=>anel(P,p.c,p.r,p.pl,p.n,p.rx),linha:(P,p)=>linha(P,p.a,p.b,p.n),
  cilindro:(P,p)=>cilindro(P,p.c,p.r,p.h,p.n),cone:(P,p)=>cone(P,p.c,p.r,p.h,p.n),helice:(P,p)=>helice(P,p.c,p.r,p.h,p.voltas,p.n),toro:(P,p)=>toro(P,p.c,p.R,p.r,p.n,p.m),
  espiral:(P,p,R)=>espiral(P,p.c,p.r,p.voltas,p.n,p.bracos,p.disp==null?.3:p.disp,R),pontos:(P,p)=>p.p.forEach(q=>add(P,q[0],q[1],q[2])),poli:(P,p)=>poli(P,p.p,p.fechado),prisma:(P,p)=>prisma(P,p.B,p.T,p.n)};
function deDef(def){const R=rngs((def.nome||'x').length*131+7),ps=def.partes.map(pt=>{const P=Parte(pt.nome||'parte',pt.cor?1:0,(pt.dir||[0,1,0]).slice());pt.prims.forEach(pr=>{if(PRIM[pr.t])PRIM[pr.t](P,pr,R)});return P}).filter(P=>P.p.length);
  if(def.incl){const co=Math.cos(def.incl),si=Math.sin(def.incl);ps.forEach(P=>{for(const v of [P.p,P.dir]){if(!v)continue;for(let i=0;i<v.length;i+=3){const y=v[i+1],z=v[i+2];v[i+1]=y*co-z*si;v[i+2]=y*si+z*co}}})}
  let mx=0;ps.forEach(P=>{for(let i=0;i<P.p.length;i+=3)mx=Math.max(mx,Math.hypot(P.p[i],P.p[i+1],P.p[i+2]))});if(mx>1.15){const k=1.05/mx;ps.forEach(P=>{for(let i=0;i<P.p.length;i++)P.p[i]*=k})}
  return modelo(def.nome||'x',ps)}
const M={};
M.flor=()=>{const R=rngs(5),miolo=Parte('miolo',1,[0,0,.8]);anel(miolo,[0,.5,0],.1,'xy',18);anel(miolo,[0,.5,0],.05,'xy',10);esfera(miolo,60,[0,.5,0],[.12,.12,.06]);
  const ps=[miolo];for(let k=0;k<8;k++){const a=k/8*TAU,P=Parte('petala',0,[Math.cos(a)*.9,Math.sin(a)*.9,.25]);let prev=-1,ini=-1;
    for(let t=0;t<20;t++){const u=t/20*TAU,r=.17+.1*Math.cos(u),px=.27+Math.cos(u)*.17,py=Math.sin(u)*.075,z=.08*Math.sin(u/2)*Math.cos(u*0);const x=Math.cos(a)*px-Math.sin(a)*py,y=Math.sin(a)*px+Math.cos(a)*py;
      const i=add(P,x,.5+y,z);if(ini<0)ini=i;if(prev>=0)P.e.push(prev,i);prev=i}P.e.push(prev,ini);linha(P,[Math.cos(a)*.12,.5+Math.sin(a)*.12,0],[Math.cos(a)*.44,.5+Math.sin(a)*.44,0],8);ps.push(P)}
  const c=Parte('caule',1,[0,-1,0]);let pv=null;for(let i=0;i<=34;i++){const t=i/34,q=[Math.sin(t*2.2)*.12,.5-t*1.55,0];add(c,q[0],q[1],q[2]);add(c,q[0]+.02,q[1],.02)}ps.push(c);
  [[-1,-.35],[1,-.6]].forEach(([s,y])=>{const f=Parte('folha',1,[s,-.1,0]);for(let t=0;t<24;t++){const u=t/24*TAU;add(f,s*(.22+.2*Math.cos(u)+.12),y+Math.sin(u)*.07+.12*(.5+.5*Math.cos(u))*.4,Math.sin(u)*.03)}for(let k=0;k<10;k++)add(f,s*(.12+k*.03),y+.04*k*.4,0);ps.push(f)});
  return modelo('flor',ps)};
M.abacate=()=>{const casca=[Parte('casca-a',0,[0,.1,1]),Parte('casca-b',0,[0,.1,-1])],R=rngs(9);
  for(let r=1;r<30;r++){const u=r/30,y=-.95+1.85*u,rad=.62*Math.pow(Math.sin(Math.PI*u),.7)*(1-.5*u);for(let k=0;k<34;k++){const a=k/34*TAU;if(a>.2&&a<1.5)continue;add(casca[Math.cos(a)>=0?0:1],Math.cos(a)*rad,y,Math.sin(a)*rad)}}
  const polpa=Parte('polpa',1,[0,0,0]);for(let r=1;r<30;r++){const u=r/30,y=-.95+1.85*u,rad=.5*Math.pow(Math.sin(Math.PI*u),.7)*(1-.5*u);for(let k=0;k<5;k++){const a=.2+k/4*1.3;add(polpa,Math.cos(a)*rad,y,Math.sin(a)*rad);add(polpa,Math.cos(a)*(rad+.12),y,Math.sin(a)*(rad+.12))}}
  const car=Parte('caroco',1,[0,1.2,.2]);esfera(car,150,[0,-.3,0],[.27,.27,.27]);anel(car,[0,-.3,0],.27,'xz',24);return modelo('abacate',[...casca,car,polpa])};
M.caveira=()=>{const cr=Parte('cranio',0,[0,1,-.2]),fa=Parte('face',0,[0,0,1]),ma=Parte('mandibula',0,[0,-1,.4]),ol=Parte('olhos',1,[0,0,1.4]);
  esfera(cr,420,[0,.22,-.02],[.56,.58,.62],(w,q)=>w[1]>.02);
  esfera(fa,230,[0,-.1,.14],[.42,.34,.42],(w,q)=>{const z=w[2];if(z>.05){for(const s of[-1,1])if(Math.hypot(w[0]-s*.22,w[1]-.12)<.16)return false;if(Math.abs(w[0])<.07+Math.max(0,(-.02-w[1]))*.3&&w[1]<.04&&w[1]>-.2)return false}return w[1]<.1&&w[1]>-.42});
  for(const s of[-1,1]){anel(ol,[s*.22,.12,.5],.15,'xy',22,.14);anel(ol,[s*.22,.12,.46],.1,'xy',14,.09);for(let k=0;k<14;k++){const a=k/14*TAU;add(ol,s*.22+Math.cos(a)*.14,.12+Math.sin(a)*.13,.5-.05*(k%3))}}
  linha(ol,[0,.02,.55],[-.06,-.14,.55],5);linha(ol,[0,.02,.55],[.06,-.14,.55],5);linha(ol,[-.06,-.14,.55],[.06,-.14,.55],4);
  for(let t=-14;t<=14;t++){const u=t/14,x=.38*u,z=.3*Math.sqrt(1-u*u)+.05,y=-.55-.14*(1-u*u);add(ma,x,y,z);add(ma,x,y-.05,z)}
  for(const s of[-1,1]){linha(ma,[s*.38,-.55,.05],[s*.36,-.3,-.05],8)}
  for(let t=-8;t<=8;t++){const u=t/8,x=.3*u,z=.27*Math.sqrt(1-u*u)+.05;linha(ma,[x,-.4,z+.06],[x,-.5,z+.06],2);linha(fa,[x,-.28,z+.14],[x,-.38,z+.14],2)}
  return modelo('caveira',[cr,fa,ma,ol])};
M.carro=()=>{const ch=Parte('chassi',0,[0,-1,0]),ca=Parte('carroceria',0,[0,.5,0]),cb=Parte('cabine',1,[0,1.2,0]),fa=Parte('farol',1,[1,0,0]),pt=Parte('porta',0,[0,0,1]);
  caixa(ch,[0,-.18,0],[1.9,.1,.84],10);
  prisma(ca,[[-.95,-.12,-.42],[.95,-.12,-.42],[.95,-.12,.42],[-.95,-.12,.42]],[[-.85,.1,-.38],[.88,.1,-.38],[.88,.1,.38],[-.85,.1,.38]],10);
  prisma(cb,[[-.45,.1,-.36],[.35,.1,-.36],[.35,.1,.36],[-.45,.1,.36]],[[-.3,.34,-.3],[.15,.34,-.3],[.15,.34,.3],[-.3,.34,.3]],8);
  for(const s of[-1,1]){caixa(fa,[.93,.0,s*.28],[.06,.06,.16],3);linha(pt,[-.15,.08,s*.43],[-.15,-.1,s*.43],4);linha(pt,[.12,.08,s*.43],[.12,-.1,s*.43],4);linha(pt,[-.15,-.1,s*.43],[.12,-.1,s*.43],6);linha(pt,[-.15,.08,s*.43],[.12,.08,s*.43],6)}
  const ps=[ch,ca,cb,fa,pt];[[-.58,-.5],[.58,-.5],[-.58,.5],[.58,.5]].forEach(([x,s],i)=>{const r=Parte('roda',1,[x>0?.7:-.7,-.6,s>0?1:-1]),z=s*.43;anel(r,[x,-.2,z],.2,'xy',22);anel(r,[x,-.2,z],.12,'xy',14);for(let k=0;k<5;k++){const a=k/5*TAU;linha(r,[x,-.2,z],[x+Math.cos(a)*.2,-.2+Math.sin(a)*.2,z],4)}ps.push(r)});
  return modelo('carro',ps)};
M.reator=()=>{
  const an=Parte('anel externo',0,[0,0,.35]);
  const an2=Parte('anel interno',2,[0,0,.35]); // verde militar
  const bo=Parte('bobinas',1,[0,0,0]);
  const nu=Parte('núcleo',2,[0,0,.9]); // verde militar
  const base=Parte('base projetora',0,[0,-1.4,0]);

  [1.0,.78,.55].forEach((r,i)=>{
    const n = i===0 ? 72 : (i===1 ? 48 : 32);
    anel(an,[0,0,0],r,'xy',n);
    anel(an2,[0,0,0],r*.92,'xz',n);
  });
  for(let k=0;k<40;k++){
    const a=k/40*TAU;
    linha(an,[Math.cos(a)*1.0,Math.sin(a)*1.0,0],[Math.cos(a)*1.08,Math.sin(a)*1.08,0],2);
    linha(an2,[Math.cos(a)*.92,0,Math.sin(a)*.92],[Math.cos(a)*1.0,0,Math.sin(a)*1.0],2);
  }

  for(let k=0;k<12;k++){
    const a=k/12*TAU;
    const b=Parte('bobina',1,[Math.cos(a)*1.25,Math.sin(a)*1.25,0]);
    const c=[Math.cos(a)*.65,Math.sin(a)*.65,0];
    caixa(b,c,[.18,.18,.12],3);
    linha(b,[Math.cos(a)*.5,Math.sin(a)*.5,0],[Math.cos(a)*.75,Math.sin(a)*.75,0],4);
    bo.nome='b';
    bo.p.push(...b.p);
    const o=bo.p.length/3-b.p.length/3;
    b.e.forEach(i=>bo.e.push(i+o));
  }

  esfera(nu,200,[0,0,0],[.3,.3,.3]);
  anel(nu,[0,0,0],.22,'xy',20);
  anel(nu,[0,0,0],.22,'xz',20);
  anel(nu,[0,0,0],.15,'yz',16);
  cilindro(nu,[0,0,.15],.08,.3,14);
  cilindro(nu,[0,0,-.15],.08,.3,14);

  caixa(base,[0,-1.5,0],[.7,.1,.7],8);
  anel(base,[0,-1.5,0],.45,'xy',24);
  anel(base,[0,-1.5,0],.55,'xy',20);
  for(let k=0;k<8;k++){
    const a=k/8*TAU;
    linha(base,[Math.cos(a)*.45,-1.45,Math.sin(a)*.45],[Math.cos(a)*.6,-1.65,Math.sin(a)*.6],3);
  }

  an.spin=.0004;
  an2.spin=-.0006;

  return modelo('reator',[an,an2,bo,nu,base]);
};
M.globo=()=>{const n=Parte('norte',0,[0,.8,0]),s=Parte('sul',1,[0,-.8,0]),at=Parte('anel',1,[0,0,.6]);
  for(let k=0;k<12;k++){const a=k/12*TAU;for(let t=0;t<=44;t++){const b=t/44*Math.PI-Math.PI/2,x=Math.cos(b)*Math.cos(a)*.85,y=Math.sin(b)*.85,z=Math.cos(b)*Math.sin(a)*.85;add(y>=0?n:s,x,y,z)}}
  for(let l=-4;l<=4;l++){const b=l/5*Math.PI/2,P=l>=0?n:s;anel(P,[0,Math.sin(b)*.85,0],Math.cos(b)*.85,'xz',48)}
  anel(at,[0,0,0],1.05,'xz',70);anel(at,[0,0,0],1.12,'xy',70);return modelo('globo',[n,s,at])};
M.dna=()=>{const a=Parte('helice-a',0,[-1,0,0]),b=Parte('helice-b',1,[1,0,0]),d=Parte('degraus',0,[0,0,1]);
  for(let i=0;i<=70;i++){const t=i/70,y=-1+t*2,ang=t*TAU*2.5;const A=[Math.cos(ang)*.38,y,Math.sin(ang)*.38],B=[Math.cos(ang+Math.PI)*.38,y,Math.sin(ang+Math.PI)*.38];add(a,...A);add(a,A[0],A[1]+.01,A[2]);add(b,...B);add(b,B[0],B[1]+.01,B[2]);if(i%4===0)linha(d,A,B,8)}
  return modelo('dna',[a,b,d])};
const NOMES={flor:'FLOR',abacate:'ABACATE',caveira:'CAVEIRA',carro:'CARRO',reator:'REATOR',globo:'GLOBO',dna:'DNA'};
const ORIGEM={};Object.keys(NOMES).forEach(n=>ORIGEM[n]='base');
function registra(def,origem){const n=def.nome;if(!n||!/^[a-z0-9][a-z0-9_-]{0,38}$/.test(n))return false;M[n]=()=>deDef(def);delete cache[n];NOMES[n]=String(def.titulo||n).toUpperCase().slice(0,20);ORIGEM[n]=origem||'extra';DEFS[n]=def;return true}
const DEFS={};
const DEDO_PARA=['flor','abacate','caveira','carro','reator'];try{const m=JV.mem.ler('jv_dedos',null);if(Array.isArray(m)&&m.length===5)m.forEach((n,i)=>{if(typeof n==='string')DEDO_PARA[i]=n})}catch(e){}
const cache={};const modelo_=n=>cache[n]||(cache[n]=M[n]());
(JV.holoExtras||[]).forEach(d=>registra(d,'extra'));

/* ================= estado ================= */
const S={cur:null,pend:null,reveal:0,alvoRev:0,tam:1,alvoTam:1,expl:0,alvoExpl:0,rotY:.5,rotX:-.12,auto:true,px:.5,py:.5,apx:.5,apy:.5,cam:false,demo:false,esq:true,manualAte:0,mao:null,tool:null,pontes:[],ult:0,pipeT:0};
const sel=new L.Selecao(DEDO_PARA);const fx=new L.OneEuro(1.5,.012),fy=new L.OneEuro(1.5,.012);
function mostra(nome){if(!nome){S.alvoRev=0;S.pend=null;return}const m=modelo_(nome);if(S.cur&&S.cur.nome===nome&&S.alvoRev>0)return;if(!S.cur||S.reveal<.03){S.cur=m;S.pend=null;S.alvoRev=1}else{S.pend=m;S.alvoRev=0}marcaLista()}
function atualizaReveal(dt){S.reveal+=(S.alvoRev-S.reveal)*Math.min(1,dt*3.2);if(S.pend&&S.reveal<.03){S.cur=S.pend;S.pend=null;S.alvoRev=1}
  S.tam+=(S.alvoTam-S.tam)*Math.min(1,dt*8);S.expl+=(S.alvoExpl-S.expl)*Math.min(1,dt*6);S.apx+=(S.px-S.apx)*Math.min(1,dt*10);S.apy+=(S.py-S.apy)*Math.min(1,dt*10)}
/* ================= UI ================= */
const cam=H('video',{id:'hoCam',playsinline:'',muted:'',autoplay:'',hidden:''}),cv=H('canvas',{id:'hoCv'});
const lista=H('div',{class:'hoPan',id:'hoLista'}),pipe=H('div',{class:'hoPan',id:'hoPipe'}),dica=H('div',{id:'hoDica'});
const bCam=H('button',{class:'bt am',type:'button','aria-pressed':'false',text:'CÂMERA'}),bDemo=H('button',{class:'bt',type:'button','aria-pressed':'false',text:'DEMO'}),bAuto=H('button',{class:'bt',type:'button','aria-pressed':'true',text:'GIRO'}),bEsq=H('button',{class:'bt',type:'button','aria-pressed':'true',text:'ESQ.'});
const sl=(r,mn,mx,v,f)=>{const i=H('input',{type:'range',min:mn,max:mx,step:.01,value:v});i.addEventListener('input',()=>{S.manualAte=performance.now()+2500;f(+i.value)});return H('label',{text:r},i)};
const sTam=sl('TAM',.4,1.8,1,v=>{S.alvoTam=v}),sExp=sl('EXPL.',0,1,0,v=>{S.alvoExpl=v}),sRev=sl('REVELA',0,1,1,v=>{if(S.cur){S.alvoRev=v}});
const ctl=H('div',{class:'hoPan',id:'hoCtl'},bCam,bDemo,bAuto,bEsq,sTam,sExp,sRev);
sec.append(cam,cv,lista,pipe,dica,ctl);
const CVO=JV.canvas(cv);
function marcaLista(){$$('button',lista).forEach(b=>b.setAttribute('aria-pressed',!!(S.cur&&(S.pend?S.pend:S.cur).nome===b.dataset.n&&S.alvoRev>0)))}
function montaLista(){lista.innerHTML='';lista.append(H('b',{class:'nt',text:'OBJETOS'}));
  const ordem=[...Object.keys(NOMES).filter(n=>ORIGEM[n]==='base'),...Object.keys(NOMES).filter(n=>ORIGEM[n]==='extra'),...Object.keys(NOMES).filter(n=>ORIGEM[n]==='meu')];
  ordem.forEach(n=>{const d=DEDO_PARA.indexOf(n);lista.append(H('button',{class:'bt'+(ORIGEM[n]==='meu'?' ci':''),type:'button','data-n':n,onclick:()=>{vib();S.manualAte=performance.now()+3000;mostra(n)}},(d>=0?(d+1)+'· ':'  ')+NOMES[n]))});
  lista.append(H('button',{class:'bt er',type:'button',onclick:()=>{S.manualAte=performance.now()+3000;mostra(null);marcaLista()},text:'DISSOLVER'}),H('button',{class:'bt am',type:'button',onclick:()=>JV.nav('forja'),text:'+ CRIAR'}));marcaLista()}
montaLista();
bAuto.onclick=()=>{S.auto=!S.auto;bAuto.setAttribute('aria-pressed',S.auto)};bEsq.onclick=()=>{S.esq=!S.esq;bEsq.setAttribute('aria-pressed',S.esq)};
bDemo.onclick=()=>{vib();S.demo=!S.demo;bDemo.setAttribute('aria-pressed',S.demo);if(S.demo){desligaCam();sel.janela=[];S.t0=performance.now()}else{S.mao=S.tool=null}dicaTxt()};
bCam.onclick=()=>{vib();S.cam?desligaCam():ligaCam()};
function dicaTxt(){dica.textContent=S.cam?'1 MÃO: DEDOS ESCOLHEM O OBJETO · 2 MÃOS: ABRIR/FECHAR A 2ª = TAMANHO · AFASTAR AS MÃOS = EXPLODIR':S.demo?'DEMO: MÃOS SINTÉTICAS PASSAM PELO MESMO PIPELINE':'TOQUE NOS OBJETOS · ARRASTE PARA GIRAR · 2 DEDOS PARA ZOOM · OU TOQUE EM CÂMERA'}
/* gestos de toque */
const pts=new Map();let d0=0,t0=1;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===2){const[a,b]=[...pts.values()];d0=Math.hypot(a.x-b.x,a.y-b.y);t0=S.alvoTam}});
cv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;if(pts.size===1){S.rotY+=(e.clientX-p.x)*.012/JV.S;S.rotX=Math.max(-1.2,Math.min(1.2,S.rotX+(e.clientY-p.y)*.01/JV.S))}
  p.x=e.clientX;p.y=e.clientY;if(pts.size===2){const[a,b]=[...pts.values()];S.manualAte=performance.now()+2500;S.alvoTam=Math.max(.4,Math.min(1.8,t0*Math.hypot(a.x-b.x,a.y-b.y)/(d0||1)));sTam.firstChild.nextSibling&&(sTam.querySelector('input').value=S.alvoTam)}});
['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,e=>pts.delete(e.pointerId)));
/* ================= rastreamento de mãos ================= */
const CDN='https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/';
const R={hands:null,stream:null,busy:false,last:0,res:null,vazio:0};
function carregaScript(src,ms){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.crossOrigin='anonymous';const t=setTimeout(()=>no(new Error('tempo')),ms);s.onload=()=>{clearTimeout(t);ok()};s.onerror=()=>{clearTimeout(t);no(new Error('rede'))};document.head.append(s)})}
async function ligaCam(){if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){aviso('▲ CÂMERA INDISPONÍVEL AQUI · USE O DEMO',4000,1);return}
  try{aviso('▲ ABRINDO CÂMERA...');R.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});cam.srcObject=R.stream;await cam.play();cam.hidden=false;
    if(!window.Hands){aviso('▲ CARREGANDO RASTREADOR (INTERNET)...');await carregaScript(CDN+'hands.js',9000)}
    if(!window.Hands)throw new Error('sem');const h=new Hands({locateFile:f=>CDN+f});h.setOptions({maxNumHands:2,modelComplexity:0,minDetectionConfidence:.6,minTrackingConfidence:.6});h.onResults(r=>{R.res=r;R.t=performance.now()});await h.initialize();R.hands=h;
    S.cam=true;S.demo=false;bDemo.setAttribute('aria-pressed','false');bCam.setAttribute('aria-pressed','true');bCam.textContent='RASTREANDO';aviso('▲ RASTREAMENTO ATIVO');dicaTxt()}
  catch(e){desligaCam();aviso(e&&e.name==='NotAllowedError'?'▲ CÂMERA NEGADA · USE O DEMO OU TOQUE':'▲ SEM RASTREADOR (PRECISA DE INTERNET NA 1ª VEZ) · USE O DEMO',5000,1)}}
function desligaCam(){S.cam=false;try{R.stream&&R.stream.getTracks().forEach(t=>t.stop())}catch(e){}R.stream=null;cam.srcObject=null;cam.hidden=true;try{R.hands&&R.hands.close&&R.hands.close()}catch(e){}R.hands=null;R.res=null;S.mao=S.tool=null;bCam.setAttribute('aria-pressed','false');bCam.textContent='CÂMERA';dicaTxt()}
JV.on('trava',desligaCam);
const px=(lm,w,h)=>{const vw=cam.videoWidth||640,vh=cam.videoHeight||480,s=Math.max(w/vw,h/vh),dw=vw*s,dh=vh*s;return{x:(w-dw)/2+(1-lm.x)*dw,y:(h-dh)/2+lm.y*dh}};
function medida(lm,world,w,h){const p=lm.map(l=>px(l,w,h));let x=0,y=0;for(const i of[0,5,9,13,17]){x+=p[i].x/5;y+=p[i].y/5}
  return{pts:p,x,y,dedos:L.contaDedos(world),abre:L.tamanhoMao(world),raw:world}}
function processaRes(w,h,now){const r=R.res;if(!r||!r.multiHandLandmarks)return[];return r.multiHandLandmarks.map((lm,i)=>medida(lm,r.multiHandWorldLandmarks[i],w,h))}
/* demo: mãos sintéticas alimentam o MESMO pipeline */
const ROTEIRO=[1,1,2,2,3,3,4,4,5,5,0,0];
function demoMaos(w,h,now){const t=(now-(S.t0||now))/1000,k=Math.floor(t/2.4)%ROTEIRO.length,n=ROTEIRO[k];
  const a={pts:[],x:w*(.38+.1*Math.sin(t*.6)),y:h*(.55+.06*Math.cos(t*.9)),dedos:L.contaDedos(L.sintetica({dedos:n})),abre:0,raw:L.sintetica({dedos:n})};
  const ab=.5+.5*Math.sin(t*.9),wt=L.sintetica({abre:ab}),b={pts:[],x:w*(.68+.05*Math.sin(t*.4)),y:h*.55,dedos:5,abre:L.tamanhoMao(wt),raw:wt};
  return(Math.floor(t/12)%2)?[a]:[a,b]}
/* aplica o pipeline: dedos -> objeto; 2ª mão -> tamanho/revelação; distância -> explosão */
function pipeline(maos,w,h,dt,now){
  if(!maos.length){S.mao=S.tool=null;if(S.alvoRev>0&&now-S.visto>4000&&!S.demo&&S.cam){}return}
  S.visto=now;let a=maos[0],b=maos[1]||null;if(b&&S.mao){const dA=Math.hypot(a.x-S.mao.x,a.y-S.mao.y),dB=Math.hypot(b.x-S.mao.x,b.y-S.mao.y);if(dB<dA){const t=a;a=b;b=t}}
  S.mao=a;S.tool=b;const r=sel.passo(a.dedos,now);
  if(now>S.manualAte){const alvo=r.obj;const atual=S.pend?S.pend.nome:(S.cur&&S.alvoRev>0?S.cur.nome:null);if(alvo!==atual)mostra(alvo)}
  const fxv=fx.filtra(a.x,dt),fyv=fy.filtra(a.y,dt);let ax=fxv,ay=fyv-h*.2;
  if(b){ax=(a.x+b.x)/2;ay=(a.y+b.y)/2-h*.08;const sep=Math.hypot(a.x-b.x,a.y-b.y)/w;if(now>S.manualAte){S.alvoTam=.5+1.1*b.abre;S.alvoExpl=L.norm(sep,.3,.68);if(S.cur&&r.obj)S.alvoRev=.4+.6*Math.max(b.abre,.15)}
    S.rotY+=(a.x-(S.ax0||a.x))*.006;S.ax0=a.x}else{S.ax0=null;if(now>S.manualAte&&r.obj){S.alvoExpl=0;S.alvoRev=1}}
  const q=L.mantemNoQuadro({x:ax,y:ay},60,w,h);S.px=q.x/w;S.py=q.y/h;S.pipe={n:a.dedos,est:r.estavel,obj:r.obj,abre:b?b.abre:null,pos:q,sep:b?Math.hypot(a.x-b.x,a.y-b.y)/w:null}}
/* ================= render ================= */
function desenha(c,dt,now){const x=c.ctx,w=c.w,h=c.h;x.clearRect(0,0,w,h);const m=S.cur;const R0=Math.min(w,h)*.3*S.tam,cx=S.apx*w,cy=S.apy*h;
  const cyw=Math.cos(S.rotY),syw=Math.sin(S.rotY),cxx=Math.cos(S.rotX),sxx=Math.sin(S.rotX),F=3.2;
  x.globalCompositeOperation='lighter';
  /* base do projetor */
  const by=cy+R0*1.18;x.lineWidth=1;for(let i=0;i<3;i++){const k=1+i*.38+((now/1400)%1)*.38;x.strokeStyle='rgba(255,154,46,'+(.35-.1*i)*(.3+.7*Math.max(S.reveal,.15))+')';x.beginPath();x.ellipse(cx,by,R0*.55*k,R0*.13*k,0,0,TAU);x.stroke()}
  x.strokeStyle='rgba(88,232,255,'+.12*S.reveal+')';x.beginPath();x.moveTo(cx-R0*.5,by);x.lineTo(cx-R0*.9,cy-R0*.6);x.moveTo(cx+R0*.5,by);x.lineTo(cx+R0*.9,cy-R0*.6);x.stroke();
  if(m&&S.reveal>.01){const scan=((now/2400)%1)*2.4-1.2,ex=S.expl*1.15;
    for(const P of m.partes){const n=P.n,pts=P.pts,A=P.A,X=P.X,Y=P.Y,Z=P.Z,dx=P.dir[0]*ex,dy=P.dir[1]*ex,dz=P.dir[2]*ex;
      const st=Math.max(1,JV.nivel-1);
      for(let i=0;i<n;i+=st){const a=Math.max(0,Math.min(1,(S.reveal*1.1-P.th[i])/.14));A[i]=a;if(a<=0)continue;const d=1-a;
        const X0=pts[i*3]+dx+P.dr[i*3]*d*.8,Y0=pts[i*3+1]+dy+P.dr[i*3+1]*d*.8,Z0=pts[i*3+2]+dz+P.dr[i*3+2]*d*.8;
        const sp=P.spin?now*P.spin:0,scw=Math.cos(sp),ssw=Math.sin(sp);
        let xx=X0,zz=Z0;if(sp){xx=X0*scw+Z0*ssw;zz=-X0*ssw+Z0*scw;}
        const x1=xx*cyw+zz*syw,z1=-xx*syw+zz*cyw,y2=Y0*cxx-z1*sxx,z2=Y0*sxx+z1*cxx,f=F/(F-z2);X[i]=cx+x1*R0*f;Y[i]=cy-y2*R0*f;Z[i]=z2;
        const prof=Math.max(.15,Math.min(1,(z2+1.4)/2.6)),quente=Math.abs(pts[i*3+1]+dy-scan)<.05;
        x.globalAlpha=a*(.3+.7*prof)*(quente?1:.85);x.fillStyle=quente?'#FFF6E2':(P.cor==2?'#3F8F3F':P.cor?'#58E8FF':'#FF9A2E');const s=(1.1+1.1*f*prof)*(d>0?1+d:1);x.fillRect(X[i]-s/2,Y[i]-s/2,s,s)}
      if(S.reveal>.75&&P.e.length){x.globalAlpha=.32*Math.min(1,(S.reveal-.75)*4);x.strokeStyle=P.cor?'#58E8FF':'#FF9A2E';x.lineWidth=.7;x.beginPath();for(let k=0;k<P.e.length;k+=2){const i=P.e[k],j=P.e[k+1];if(A[i]>.5&&A[j]>.5){x.moveTo(X[i],Y[i]);x.lineTo(X[j],Y[j])}}x.stroke()}
      if(S.expl>.5&&P.nome){let mx=0,my=0,mz=0,c=0;for(let ii=0;ii<n;ii+=st){const aa=Math.max(0,Math.min(1,(S.reveal*1.1-P.th[ii])/.14));if(aa<=0)continue;const dd=1-aa;mx+=pts[ii*3]+dx+P.dr[ii*3]*dd*.8;my+=pts[ii*3+1]+dy+P.dr[ii*3+1]*dd*.8;mz+=pts[ii*3+2]+dz+P.dr[ii*3+2]*dd*.8;c++}if(c>0){mx/=c;my/=c;mz/=c;const x1=mx*cyw+mz*syw,z1=-mx*syw+mz*cyw,y2=my*cxx-z1*sxx,z2=my*sxx+z1*cxx,f=F/(F-z2);x.fillStyle='#FFF6E2';x.globalAlpha=.55*S.expl;x.font='10px monospace';x.fillText(P.nome,cx+x1*R0*f,cy-y2*R0*f)}}}
    x.globalAlpha=1}
  /* esqueleto das mãos (RA) */
  if(S.esq){x.globalAlpha=.9;[S.mao,S.tool].forEach((hd,k)=>{if(!hd)return;x.strokeStyle=k?'#FF9A2E':'#58E8FF';x.fillStyle=x.strokeStyle;if(hd.pts.length){x.lineWidth=1;x.beginPath();[[0,1,2,3,4],[0,5,6,7,8],[9,10,11,12],[13,14,15,16],[0,17,18,19,20],[5,9,13,17]].forEach(ch=>ch.forEach((i,j)=>j?x.lineTo(hd.pts[i].x,hd.pts[i].y):x.moveTo(hd.pts[i].x,hd.pts[i].y)));x.stroke();hd.pts.forEach(p=>x.fillRect(p.x-1.5,p.y-1.5,3,3))}
      x.beginPath();x.arc(hd.x,hd.y,9,0,TAU);x.stroke();x.font='9px monospace';x.fillText(k?'FERRAMENTA':'LÍDER '+hd.dedos,hd.x+12,hd.y-8)});x.globalAlpha=1}
  x.globalCompositeOperation='source-over'}
const f2=v=>v==null?'—':v.toFixed(2);
function pipeTxt(now){const p=S.pipe||{n:'—',est:'—',obj:null,abre:null,pos:{x:0,y:0},sep:null},fonte=S.cam?'CÂMERA':S.demo?'DEMO':'MANUAL';
  const o=p.obj||'∅';pipe.innerHTML='';const lin=(k,v,exp)=>{pipe.append(H('div',{},H('span',{class:'pk',text:k.padEnd(12)}),H('span',{class:'pn',text:v}),exp?H('span',{class:'plg',text:'  '+exp}):''))};
  pipe.append(H('div',{class:'plg',text:'select.ts · fonte: '+fonte+' · '+JV.fps+' fps'}));
  lin('fingerCount',String(p.n),'');lin('stable',String(p.est),'mode(window(n,9))');lin('object',o,'objects[min(s,5)-1]');lin('open',f2(p.abre),'norm(openness,p10,p90)');
  lin('size',S.tam.toFixed(2),'lerp(.5,1.6,open)');lin('pos','('+Math.round(S.apx*CVO.w)+','+Math.round(S.apy*CVO.h)+')','keepInFrame(palm)');lin('reveal',S.reveal.toFixed(2),'transition(index,shown)');lin('explode',S.expl.toFixed(2),'norm(sep,.3,.68)');
  sel.log.slice(-3).forEach(t=>pipe.append(H('div',{class:'plg',text:t})))}
/* ================= ciclo ================= */
JV.secao('holo',{on(){CVO.ajusta();marcaLista();dicaTxt();S.ult=performance.now();if(!S.cur&&!S.demo&&!S.cam){mostra('reator')}},off(){},
  tick(dt,t){const w=CVO.w,h=CVO.h;
    if(S.cam&&R.hands&&!R.busy&&cam.readyState>=2&&t-R.last>45){R.last=t;R.busy=true;R.hands.send({image:cam}).catch(()=>{}).finally(()=>{R.busy=false})}
    let maos=[];if(S.cam){maos=processaRes(w,h,t);if(R.res&&t-R.t>600)maos=[]}else if(S.demo)maos=demoMaos(w,h,t);
    if(S.cam||S.demo)pipeline(maos,w,h,dt,t);else{S.mao=S.tool=null;S.pipe=null}
    if(S.auto&&!pts.size)S.rotY+=dt*.5;atualizaReveal(dt);desenha(CVO,dt,t);if(t-S.pipeT>200){S.pipeT=t;pipeTxt(t);marcaLista()}}});
JV.on('fps',()=>{});
JV.holo={S,mostra,sel,ligaCam,desligaCam,NOMES,ORIGEM,DEFS,DEDO_PARA,deDef,
  registra:(def,o)=>{const ok=registra(def,o||'meu');if(ok)montaLista();return ok},
  remove:n=>{if(ORIGEM[n]!=='meu')return;delete M[n];delete cache[n];delete NOMES[n];delete ORIGEM[n];delete DEFS[n];DEDO_PARA.forEach((x,i)=>{if(x===n)DEDO_PARA[i]=['flor','abacate','caveira','carro','reator'][i]});if(S.cur&&S.cur.nome===n)mostra(null);montaLista()},
  dedo:(i,n)=>{if(NOMES[n]){DEDO_PARA[i]=n;JV.mem.grava('jv_dedos',DEDO_PARA.slice());montaLista()}},
  async carrega(){if(!JV.REAL)return;try{const j=await JV.api('/api/hologramas');for(const h of j.lista){if(ORIGEM[h.nome]==='meu')continue;const d=await JV.api('/api/hologramas/ler?nome='+encodeURIComponent(h.nome));registra(d,'meu')}montaLista()}catch(e){}}};
JV.on('login',()=>JV.holo.carrega());
/* ================= voz ================= */
const ALV=[[/carro|tesla|model ?x|automovel/,'carro'],[/flor|rosa/,'flor'],[/abacate|avocado/,'abacate'],[/caveira|cranio|esqueleto/,'caveira'],[/reator|arc/,'reator'],[/globo|terra|planeta/,'globo'],[/dna|helice|genetic/,'dna']];
const hol=(fn,resp)=>(m,t)=>{JV.nav('holo');fn(m,t);if(resp){JV.falar(resp);aviso('▲ '+resp.toUpperCase())}};
JV.vozCmds.push(
  [/\b(mostra|mostre|exibe|exiba|projeta|projete|abre|abra)\b.*\b(carro|tesla|model ?x|automovel|flor|rosa|abacate|avocado|caveira|cranio|reator|globo|terra|planeta|dna|helice|atomo|galaxia|sistema solar|saturno|foguete|aviao|robo|cerebro|coracao|tesseract|piramide|torre|satelite|molecula|mao|toro|dado|holograma [a-z0-9-]+)\b/,hol((m,t)=>{const l=JV.semAc(t);let a=ALV.find(([re])=>re.test(l));if(!a||ORIGEM[a[1]]==null){const k=Object.keys(NOMES).filter(n=>{const t=JV.semAc(NOMES[n]);return l.includes(t)||l.includes(n.replace(/-/g,' '))}).sort((x,y)=>y.length-x.length)[0];if(k)a=[0,k]}S.manualAte=performance.now()+4000;mostra(a&&a[1])},'À disposição, senhor.')],
  [/\b(explod|desmonta|separa|abre as pecas)/,hol(()=>{S.manualAte=performance.now()+4000;S.alvoExpl=1;sExp.querySelector('input').value=1},'Separando os componentes.')],
  [/\b(monta|remonta|junta|reune|fecha as pecas)\b/,hol(()=>{S.manualAte=performance.now()+4000;S.alvoExpl=0;sExp.querySelector('input').value=0},'Remontando.')],
  [/\b(esconde|dissolve|apaga|some com|remove) (o )?(holograma|objeto|modelo)/,hol(()=>{S.manualAte=performance.now()+4000;mostra(null)},'Holograma dissolvido.')],
  [/\b(liga|ativa|abre|inicia) (a )?(camera|rastreamento)/,hol(()=>ligaCam(),'Ativando o rastreamento.')],
  [/\bmodo demo\b/,hol(()=>{if(!S.demo)bDemo.click()},'Modo demonstração.')]);
dicaTxt();
})();
