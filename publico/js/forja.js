/* FORJA: criar hologramas (por descrição com IA, no editor JSON com paleta de primitivas, ou importando) e gerenciar os seus */
(function(){'use strict';const{$,H,aviso,vib,api,eTxt,mem}=JV,{bt,inp,nota,sub,confirma,tentar}=JV,sec=$('#s-forja');
sec.append(H('div',{class:'tit'},'FORJA DE HOLOGRAMAS',H('span',{class:'esp'}),H('span',{class:'dim',id:'fvNome',text:'nada em edição'})));
const F={def:null,model:null,rot:0};
const pv=H('canvas',{id:'fvCv'}),info=H('div',{class:'nt',id:'fvInfo',text:'—'}),col=H('div',{class:'fcol'}),side=H('div',{class:'fside'},pv,info);
sec.append(H('div',{class:'frow'},col,side));const CV=JV.canvas(pv);
const slug=s=>JV.semAc(String(s)).replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,30)||'holo';
function define(def){try{const m=JV.holo.deDef(def);let n=0;m.partes.forEach(P=>n+=P.n);if(!n)throw 0;F.model=m;F.def=def;$('#fvNome').textContent=(def.titulo||def.nome)+' · '+def.nome;info.textContent=m.partes.length+' PARTES · '+n+' PONTOS';return true}
  catch(e){info.textContent='✕ DEFINIÇÃO INVÁLIDA OU VAZIA';return false}}
const fmt=d=>'{"nome":'+JSON.stringify(d.nome)+',"titulo":'+JSON.stringify(d.titulo||d.nome)+',"partes":[\n'+d.partes.map(p=>' '+JSON.stringify(p)).join(',\n')+'\n]}';
const MOLDE={nome:'meu-holo',titulo:'MEU HOLO',partes:[{nome:'base',cor:0,dir:[0,1,0],prims:[{t:'esfera',c:[0,0,0],r:[.5,.5,.5],n:200}]}]};
const TPL={esfera:{c:[0,0,0],r:[.4,.4,.4],n:150},nuvem:{c:[0,0,0],r:[.5,.5,.5],n:300},caixa:{c:[0,0,0],s:[.6,.6,.6],n:8},anel:{c:[0,0,0],r:.5,pl:'xy',n:40},linha:{a:[-.5,0,0],b:[.5,0,0],n:12},
  cilindro:{c:[0,0,0],r:.25,h:.8,n:24},cone:{c:[0,0,0],r:.25,h:.6,n:24},helice:{c:[0,0,0],r:.25,h:.9,voltas:3,n:120},toro:{c:[0,0,0],R:.5,r:.15,n:18,m:26},espiral:{c:[0,0,0],r:.9,voltas:1.5,n:600,bracos:2,disp:.3},poli:{p:[[-.4,0,0],[0,.5,0],[.4,0,0]],fechado:true}};
const EX=['um dragão chinês enrolado','uma nave espacial futurista','um castelo medieval com torres','uma árvore com raízes','um navio pirata','uma moto esportiva','um olho humano','um relógio de engrenagens'];
const salvaDef=async def=>{const r=await tentar(()=>api('/api/hologramas',{holo:def}),x=>'SALVO: '+x.holo.nome+' ('+x.holo.pts+' PTS)');if(r){JV.holo.registra(r.holo,'meu');define(r.holo)}return r};
const mostraNoHolo=def=>{if(!define(def))return;if(!JV.holo.registra(def,'meu')){aviso('✕ NOME INVÁLIDO (use a-z 0-9 e -)',3500,1);return}JV.nav('holo');setTimeout(()=>JV.holo.mostra(def.nome),200)};
/* ---------- IA ---------- */
async function gera(desc,base){if(!JV.REAL){aviso('✕ A IA PEDE O SERVIDOR LOCAL (./start.sh)',3500,1);return null}JV.fechaTeclado();JV.setEstado('pensando');
  const r=await tentar(()=>api('/api/hologramas/gerar',{descricao:desc,base:base||undefined}),x=>'HOLOGRAMA CRIADO · '+x.holo.pts+' PONTOS');JV.setEstado('ocioso');if(r){define(r.holo);return r.holo}return null}
JV.forjaGerar=async d=>{JV.nav('forja');A.troca('ia');const h=await gera(d);if(h)JV.falar('Holograma pronto. Posso salvar e projetar, senhor.');return h};
function tabIA(c){const d=H('textarea',{id:'fg-d',rows:3,maxlength:400,placeholder:'descreva o que quer ver: forma, partes, detalhes (ex.: um dragão chinês enrolado, cabeça com chifres, corpo em espiral, asas pequenas)'}),n=inp('fg-n','nome (opcional)',30);
  c.append(d,H('div',{class:'lin q'},bt('GERAR COM IA',()=>gera(d.value.trim()),'am'),bt('MELHORAR O ATUAL',()=>{if(!F.def){aviso('GERE OU ABRA UM HOLOGRAMA ANTES',3000,1);return}gera(d.value.trim()||'melhore os detalhes e as proporções',F.def)},'am'),
    bt('MOSTRAR NO HOLO',()=>F.def?mostraNoHolo(F.def):aviso('NADA PARA MOSTRAR',2500,1))),
    H('div',{class:'lin'},n,bt('SALVAR',()=>{if(!F.def){aviso('NADA PARA SALVAR',2500,1);return}const def=JSON.parse(JSON.stringify(F.def));if(n.value.trim()){def.nome=slug(n.value);def.titulo=n.value.trim().toUpperCase().slice(0,30)}if(!JV.REAL){mostraNoHolo(def);return}salvaDef(def)},'am')));
  sub(c,'IDEIAS');const ex=H('div',{class:'lin q'});EX.forEach(t=>ex.append(H('button',{class:'bt mini',type:'button',onclick:()=>{d.value=t;vib()},text:t.split(' ').slice(1,4).join(' ')})));c.append(ex);
  nota(c,'A IA devolve uma definição (partes + primitivas) que o servidor valida: no máx. 16 partes, 40 primitivas por parte e ~6000 pontos. Cada parte se afasta sozinha quando o holograma explode.')}
/* ---------- EDITOR ---------- */
function tabEd(c){const t=H('textarea',{id:'fe-j',rows:8,spellcheck:'false',class:'cod'});t.value=fmt(F.def||MOLDE);if(!F.def)define(MOLDE);
  const le=()=>{try{const o=JSON.parse(t.value);if(!o||!Array.isArray(o.partes))throw 0;return o}catch(e){aviso('✕ JSON INVÁLIDO',3000,1);return null}};
  const prev=()=>{const o=le();if(o&&define(o))aviso('▲ PRÉVIA ATUALIZADA');return o};
  const pal=H('div',{class:'lin q'});Object.keys(TPL).forEach(k=>pal.append(H('button',{class:'bt mini',type:'button',onclick:()=>{vib();const o=le();if(!o)return;const p=o.partes[o.partes.length-1]||(o.partes.push({nome:'parte',cor:0,dir:[0,1,0],prims:[]}),o.partes[0]);p.prims.push(Object.assign({t:k},JSON.parse(JSON.stringify(TPL[k]))));t.value=fmt(o);define(o)},text:'+'+k.toUpperCase()})));
  pal.append(H('button',{class:'bt mini am',type:'button',onclick:()=>{const o=le();if(!o)return;o.partes.push({nome:'parte-'+(o.partes.length+1),cor:o.partes.length%2,dir:[0,1,0],prims:[]});t.value=fmt(o)},text:'+PARTE'}));
  c.append(t,pal,H('div',{class:'lin q'},bt('PRÉVIA',prev,'am'),bt('SALVAR',async()=>{const o=prev();if(!o)return;if(!JV.REAL){mostraNoHolo(o);return}await salvaDef(o)},'am'),bt('MOSTRAR NO HOLO',()=>{const o=prev();o&&mostraNoHolo(o)}),
    bt('COPIAR JSON',()=>navigator.clipboard&&navigator.clipboard.writeText(t.value).then(()=>aviso('COPIADO'),()=>aviso('SELECIONE E COPIE')))));
  nota(c,'Coordenadas entre -1 e 1 (y para cima, z para quem olha). "cor": 0 âmbar, 1 ciano. "dir": para onde a parte vai ao explodir. Cole aqui um JSON exportado para importar.')}
/* ---------- MEUS ---------- */
function tabMeus(c){const N=JV.holo.NOMES,O=JV.holo.ORIGEM,meus=Object.keys(N).filter(n=>O[n]==='meu'),ext=Object.keys(N).filter(n=>O[n]==='extra'),base=Object.keys(N).filter(n=>O[n]==='base');
  sub(c,'MEUS HOLOGRAMAS ('+meus.length+')');if(!meus.length)nota(c,'NENHUM AINDA · USE "IA" OU "EDITOR"');
  meus.forEach(n=>{const del=bt('✕',()=>{});confirma(del,async()=>{if(JV.REAL){const r=await tentar(()=>api('/api/hologramas/apagar',{nome:n}),()=>'APAGADO');if(!r)return}JV.holo.remove(n);A.recarrega()});
    c.append(H('div',{class:'lin'},H('span',{text:N[n]+' · '+n}),bt('VER',()=>{JV.nav('holo');setTimeout(()=>JV.holo.mostra(n),200)}),bt('EDITAR',()=>{define(JV.holo.DEFS[n]);A.troca('ed')}),del))});
  sub(c,'ATRIBUIR AOS DEDOS (1 A 5) NO RASTREAMENTO DE MÃOS');
  const dd=H('select',{id:'fd-n'});Object.keys(N).forEach(n=>dd.append(H('option',{value:n,text:N[n]})));const lin=H('div',{class:'lin q'},dd);
  for(let i=0;i<5;i++)lin.append(bt(String(i+1)+' · '+(N[JV.holo.DEDO_PARA[i]]||'?').slice(0,7),()=>{JV.holo.dedo(i,dd.value);A.recarrega()}));c.append(lin);
  sub(c,'EMBUTIDOS · EDITAR UMA CÓPIA');const g=H('div',{class:'lin q'});[...ext].forEach(n=>g.append(H('button',{class:'bt mini',type:'button',onclick:()=>{const d=JSON.parse(JSON.stringify(JV.holo.DEFS[n]));d.nome=slug(d.nome+'-2');d.titulo=(d.titulo||n)+' 2';define(d);A.troca('ed')},text:N[n]})));c.append(g);
  nota(c,'Os 7 modelos base ('+base.map(n=>N[n]).join(', ')+') são código; os demais são definições que você pode copiar e alterar.')}
const A=JV.abas(col,[['ia','COM IA',tabIA],['ed','EDITOR',tabEd],['meus','MEUS',tabMeus]]);
JV.secao('forja',{on(){CV.ajusta();A.troca(A.atual()||'ia')},off(){},
  tick(dt){const x=CV.ctx,w=CV.w,h=CV.h;x.clearRect(0,0,w,h);if(!F.model)return;F.rot+=dt*.7;const R0=Math.min(w,h)*.36,cx=w/2,cy=h/2,co=Math.cos(F.rot),si=Math.sin(F.rot);x.globalCompositeOperation='lighter';
    for(const P of F.model.partes){const st=P.n>1800?2:1;for(let i=0;i<P.n;i++){const X=P.pts[i*3],Y=P.pts[i*3+1],Z=P.pts[i*3+2],x1=X*co+Z*si,z1=-X*si+Z*co,f=3.2/(3.2-z1*.9);P.X[i]=cx+x1*R0*f;P.Y[i]=cy-Y*R0*f}
      x.fillStyle=P.cor?'#58E8FF':'#FF9A2E';x.globalAlpha=.85;for(let i=0;i<P.n;i+=st)x.fillRect(P.X[i]-.7,P.Y[i]-.7,1.5,1.5);
      if(P.e.length){x.globalAlpha=.28;x.strokeStyle=x.fillStyle;x.lineWidth=.6;x.beginPath();for(let k=0;k<P.e.length;k+=2){x.moveTo(P.X[P.e[k]],P.Y[P.e[k]]);x.lineTo(P.X[P.e[k+1]],P.Y[P.e[k+1]])}x.stroke()}}
    x.globalAlpha=1;x.globalCompositeOperation='source-over'}});
JV.vozCmds.push([/\b(cria|crie|gera|gere|faz|faca|monta|monte|inventa|invente) (um |uma |o |a )?holograma (de |do |da |com )?(.{3,})/,(m,t)=>{const d=t.replace(/^.*?holograma (de |do |da |com )?/i,'').trim();if(d.length<3)return false;JV.falar('Criando o holograma.');JV.forjaGerar(d);return true}],
  [/\b(mostra|mostre|exibe|exiba|projeta|projete) (o |a |um |uma )?(.{3,})/,(m,t)=>{const l=JV.semAc(t),N=JV.holo.NOMES,k=Object.keys(N).filter(n=>l.includes(JV.semAc(N[n]))||l.includes(n.replace(/-/g,' '))).sort((a,b)=>b.length-a.length)[0];if(!k)return false;JV.nav('holo');setTimeout(()=>JV.holo.mostra(k),200);JV.falar('À disposição, senhor.');return true}]);
})();
