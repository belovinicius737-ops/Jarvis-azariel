/* Lógica pura do laboratório holográfico (sem DOM): testável em Node.
 * Técnicas estudadas nos repositórios de referência e reimplementadas aqui:
 * contagem de dedos por landmarks métricos (world), abertura/pinça normalizadas pelo tamanho da palma,
 * filtro One Euro, debounce do número de dedos (modo de janela) e explosão por distância entre as mãos. */
(function(raiz){'use strict';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
const d3=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z),d2=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const norm=(v,lo,hi)=>clamp((v-lo)/(hi-lo||1),0,1);
const PALMA=[0,5,9,13,17],PONTAS=[4,8,12,16,20],DEDOS=[[5,6,8],[9,10,12],[13,14,16],[17,18,20]];
class OneEuro{constructor(minC=1.5,beta=.01,dC=1){this.minC=minC;this.beta=beta;this.dC=dC;this.x=null;this.dx=0}
  static a(c,dt){const tau=1/(2*Math.PI*c);return 1/(1+tau/dt)}
  filtra(v,dt){if(this.x===null){this.x=v;return v}const dx=(v-this.x)/dt;this.dx+=OneEuro.a(this.dC,dt)*(dx-this.dx);const c=this.minC+this.beta*Math.abs(this.dx);this.x+=OneEuro.a(c,dt)*(v-this.x);return this.x}}
function contaDedos(w){let n=0;for(const[m,p,t]of DEDOS){if(d3(w[t],w[0])>d3(w[p],w[0])*1.12&&d3(w[t],w[m])>d3(w[p],w[m])*1.25)n++}
  if(d3(w[4],w[17])>d3(w[5],w[17])*1.4)n++;return n}
function palma(w){return d3(w[0],w[9])||1e-6}
function centro(w){const c={x:0,y:0,z:0};for(const i of PALMA){c.x+=w[i].x/5;c.y+=w[i].y/5;c.z+=w[i].z/5}return c}
function abertura(w){const c=centro(w);let s=0;for(const i of PONTAS)s+=d3(w[i],c);return norm(s/5/palma(w),.65,.95)}
function pinca(w){return norm(d3(w[4],w[8])/palma(w),.25,.9)}
function tamanhoMao(w){return Math.min(abertura(w),pinca(w))}
function modo(a){const c={};let best=a[a.length-1],n=0;for(const v of a)c[v]=(c[v]||0)+1;for(const v of a){if(c[v]>n||c[v]===n&&v===a[a.length-1]){n=c[v];best=v}}return best}
function mantemNoQuadro(p,m,W,H){return{x:clamp(p.x,m,W-m),y:clamp(p.y,m,H-m)}}
/* mão sintética (demonstração sem câmera e testes): {dedos:0..5} ou {abre:0..1} */
function sintetica(o){const base=[[-.025,.09],[-.008,.095],[.01,.09],[.027,.08]];const ext=i=>o.abre!=null?o.abre:(o.dedos>i?1:0);
  const w=Array.from({length:21},()=>({x:0,y:0,z:0}));
  base.forEach(([x,y],i)=>{const e=ext(i),b=5+i*4;w[b]={x,y,z:0};w[b+1]={x,y:y+lerp(.035,.04,e),z:0};w[b+2]={x,y:y+lerp(.04,.065,e),z:lerp(.025,0,e)};w[b+3]={x,y:y+lerp(.01,.085,e),z:lerp(.035,0,e)}});
  const et=o.abre!=null?o.abre:(o.dedos>=5?1:0);w[1]={x:-.02,y:.02,z:0};w[2]={x:-.04,y:.035,z:0};w[3]={x:lerp(-.03,-.055,et),y:.045,z:lerp(.02,0,et)};w[4]={x:lerp(0,-.07,et),y:.05,z:lerp(.03,0,et)};
  return w}
/* Seleção do objeto: n -> modo(janela de 9) -> objeto; registra eventos como o painel do vídeo */
class Selecao{constructor(objs,tam=9){this.objs=objs;this.tam=tam;this.janela=[];this.estavel=0;this.obj=null;this.log=[];this.t0=null}
  passo(n,agora){if(this.t0===null)this.t0=agora;this.janela.push(n);if(this.janela.length>this.tam)this.janela.shift();this.estavel=modo(this.janela);
    const i=Math.min(this.estavel,this.objs.length),novo=i>0?this.objs[i-1]:null;
    if(novo!==this.obj){this.log.push('['+((agora-this.t0)/1000).toFixed(2)+'s] '+(novo?'appear count='+this.estavel+' '+novo:'dissolve count=0'));if(this.log.length>5)this.log.shift();this.obj=novo}
    return{n,estavel:this.estavel,obj:this.obj}}}
const api={clamp,lerp,d3,d2,norm,OneEuro,contaDedos,abertura,pinca,tamanhoMao,modo,mantemNoQuadro,sintetica,Selecao,centro,palma};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else raiz.HoloLogica=api;
})(typeof window!=='undefined'?window:globalThis);
