/* Teclado holográfico v6 · vários modelos: ARCO (curvo + comandos), DIVIDIDO, CÓDIGO, NUMÉRICO, PLANO, COMPACTO.
   Abre sozinho ao tocar em qualquer campo de texto. As teclas curvas são setores de anel desenhados em SVG (contorno ciano sobre preto). */
(function(){'use strict';const{$,$$,H,mem,vib}=JV;
const KB={alvo:null,camada:'L',shift:false,dead:null,holo:mem.ler('jv_holo_tec',true),modelo:mem.ler('jv_tec_modelo','arco')};
const ACE={'´':{a:'á',e:'é',i:'í',o:'ó',u:'ú'},'`':{a:'à',e:'è',i:'ì',o:'ò',u:'ù'},'^':{a:'â',e:'ê',i:'î',o:'ô',u:'û'},'~':{a:'ã',o:'õ',n:'ñ'},'¨':{a:'ä',e:'ë',i:'ï',o:'ö',u:'ü'}};
const DEAD='´`^~¨',NS='http://www.w3.org/2000/svg';
const kb=$('#teclado'),krows=$('#krows'),app=$('#app');
const tipoTexto=el=>el&&(el.tagName==='TEXTAREA'||(el.tagName==='INPUT'&&/^(text|password|search|url|number|)$/i.test(el.type)));

/* ---- definição das teclas ---- */
const SP={'@shift':{t:'⇧',a:'shift',w:1.4,n:'Maiúscula',s:1},'@apaga':{t:'⌫',a:'apaga',w:1.4,n:'Apagar',s:1},'@esp':{t:'ESPAÇO',a:'esp',w:5,n:'Espaço',s:1},
  '@enter':{t:'ENTER',a:'enter',w:1.9,n:'Enviar',s:1},'@sim':{t:'#+=',a:'sim',w:1.3,n:'Símbolos',s:1},'@let':{t:'ABC',a:'let',w:1.3,n:'Letras',s:1},'@tab':{t:'TAB',i:'\t',w:1.3,n:'Tabulação',s:1}};
const C=(t,c,w)=>({t,c,w:w||1.15,s:1}),I=(t,i,w)=>({t,i,w:w||1.15,s:1}),G=t=>({t,g:1,w:2});
const tk=x=>typeof x!=='string'?x:SP[x]?SP[x]:{t:KB.shift?x.toUpperCase():x,v:x,w:1,d:DEAD.includes(x)};
const QW=()=>KB.camada==='L'?[[...'1234567890'],[...'qwertyuiop'],[...'asdfghjklç'],['@shift',...'zxcvbnm','@apaga'],['@sim',',','@esp','.','/','@enter']]
  :[[...'@#$%&-+()/'],[...'=*"\':;!?_\\'],[...'´`^~¨[]{}','@apaga'],[...'<>|€£§°ªº'],['@let',',','@esp','.','/','@enter']];
const CMD=()=>[
  [G('MATEMÁTICA'),I('SIN','sin('),I('COS','cos('),I('TAN','tan('),I('SQRT','sqrt('),I('LOG','log('),I('PI','pi')],
  [G('PROGRAMAÇÃO'),I('DEF','def '),I('IF','if '),I('FOR','for '),I('RET','return '),I('IMPORT','import '),I('CLASS','class ')],
  [G('NAVEGAÇÃO'),C('ANT','ant'),C('PRÓX','prox'),C('INÍCIO','ini'),C('FIM','fim'),C('◀','esq'),C('▶','dir')],
  [G('ARQUIVOS'),C('ABRIR','abrir'),C('SALVAR','salvar'),C('REVERTER','reverter'),C('FECHAR','fechar'),C('COLAR','colar'),C('COPIAR','copiar')],
  [C('LIMPAR','limpar'),C('TUDO','tudo'),C('STACK','stack'),C('RETURN','enter',1.6)]];
const COD=()=>[[...'{}[]()'],[I('==','== '),I('!=','!= '),I('=>','=> '),I('<=','<= '),I('>=','>= '),I('&&','&& ')],[...';:"\'`\\'],
  [I('//','// '),'#','$','&','|','~'],['@tab',C('◀','esq'),C('▶','dir'),C('ANT','ant'),C('PRÓX','prox'),C('RETURN','enter',1.6)]];
const NUM=()=>[[...'789','/'],[...'456','*'],[...'123','-'],['0','.',',','+'],['(',')','@apaga','@enter']];
const metade=(rows,lado)=>rows.map(r=>{const m=Math.ceil(r.length/2);return lado?r.slice(m):r.slice(0,m)});
const MODELOS={
  arco:{n:'ARCO',blocos:()=>[{x:[.01,.44],rows:CMD()},{x:[.46,.99],rows:QW()}]},
  dividido:{n:'DIVIDIDO',blocos:()=>{const q=QW();return[{x:[.01,.49],rows:metade(q,0)},{x:[.51,.99],rows:metade(q,1)}]}},
  codigo:{n:'CÓDIGO',blocos:()=>[{x:[.01,.44],rows:COD()},{x:[.46,.99],rows:QW()}]},
  numerico:{n:'NUMÉRICO',blocos:()=>[{x:[.01,.44],rows:CMD()},{x:[.60,.99],rows:NUM()}]},
  plano:{n:'PLANO',flat:1},compacto:{n:'COMPACTO',flat:1}};
const ORDEM=Object.keys(MODELOS);

/* ---- desenho curvo ---- */
const el=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e};
const f1=n=>n.toFixed(1);
function setor(cx,cy,r1,r2,a1,a2){const p=(r,a)=>f1(cx+r*Math.sin(a))+' '+f1(cy-r*Math.cos(a));
  return'M'+p(r2,a1)+'A'+r2+' '+r2+' 0 0 1 '+p(r2,a2)+'L'+p(r1,a2)+'A'+r1+' '+r1+' 0 0 0 '+p(r1,a1)+'Z'}
function geo(b,W){const rows=b.rows.map(r=>r.map(tk)),n=rows.length,RH=28,x0=b.x[0]*W,x1=b.x[1]*W,avail=x1-x0-8,
  pesos=rows.map(r=>r.reduce((s,k)=>s+k.w,0)),kw=Math.min(36,avail/Math.max(...pesos)),Rc=Math.max(520,Math.round(avail*1.7));
  let sag=0;rows.forEach((r,i)=>{const rm=Rc+(n-1-i+.5)*RH,hw=pesos[i]*kw/rm/2;sag=Math.max(sag,rm*(1-Math.cos(hw)))});
  return{rows,n,RH,cx:(x0+x1)/2,kw,Rc,pesos,sag}}
function svgKb(blocos,W){const G=blocos.map(b=>geo(b,W)),Hs=Math.ceil(3+G[0].n*28+Math.max(...G.map(g=>g.sag))+4);
  const s=el('svg',{viewBox:'0 0 '+W+' '+Hs,width:W,height:Hs,class:'ksvg'});
  G.forEach(g=>{const cy=3+g.n*g.RH+g.Rc;
    g.rows.forEach((row,i)=>{const idx=g.n-1-i,r1=g.Rc+idx*g.RH+1,r2=g.Rc+(idx+1)*g.RH-1,rm=(r1+r2)/2,gp=1.5/rm;let a=-g.pesos[i]*g.kw/rm/2;
      row.forEach(k=>{const aw=k.w*g.kw/rm,a1=a+gp,a2=a+aw-gp,am=(a1+a2)/2;a+=aw;
        const cls='kv'+(k.s?' sp':'')+(k.g?' gr':'')+(k.d?' dd':'')+(k.a==='shift'&&KB.shift?' on':'');
        const e=el('g',{class:cls});if(k.a)e.dataset.a=k.a;if(k.v!=null)e.dataset.v=k.v;if(k.c)e.dataset.c=k.c;if(k.i!=null)e.dataset.i=k.i;if(!k.g)e.setAttribute('aria-label',k.n||k.t);
        e.append(el('path',{d:setor(g.cx,cy,r1,r2,a1,a2)}));
        const L=k.t.length,t=el('text',{transform:'translate('+f1(g.cx+rm*Math.sin(am))+' '+f1(cy-rm*Math.cos(am))+') rotate('+f1(am*57.2958)+')','text-anchor':'middle','dominant-baseline':'central','font-size':k.g?7:L<=2?13:L<=4?9.5:7.5});
        t.textContent=k.t;e.append(t);s.append(e)})})});
  return s}

/* ---- modelos planos ---- */
function linhasPlanas(){const L=s=>[...s].map(c=>({t:KB.shift?c.toUpperCase():c,v:c}));const F='1.6fr 1fr 6fr 1fr 1fr 1.8fr';
  if(KB.camada==='L')return[{c:'repeat(10,1fr)',k:[...'1234567890'].map(c=>({t:c,v:c}))},{c:'repeat(10,1fr)',k:L('qwertyuiop')},{c:'repeat(10,1fr)',k:L('asdfghjklç')},
    {c:'1.5fr repeat(7,1fr) 1.5fr',k:[{t:'⇧',a:'shift',n:'Maiúscula',on:KB.shift},...L('zxcvbnm'),{t:'⌫',a:'apaga',n:'Apagar'}]},
    {c:F,k:[{t:'#+=',a:'sim',n:'Símbolos'},{t:',',v:','},{t:'ESPAÇO',a:'esp',n:'Espaço'},{t:'.',v:'.'},{t:'/',v:'/'},{t:'ENTER',a:'enter',n:'Enviar'}]}];
  return[{c:'repeat(10,1fr)',k:[...'@#$%&-+()/'].map(c=>({t:c,v:c}))},{c:'repeat(10,1fr)',k:[...'=*"\':;!?_\\'].map(c=>({t:c,v:c}))},
    {c:'repeat(10,1fr)',k:[...['´','`','^','~','¨','[',']','{','}'].map(c=>({t:c,v:c,d:DEAD.includes(c)})),{t:'⌫',a:'apaga',n:'Apagar'}]},
    {c:F,k:[{t:'ABC',a:'let',n:'Letras'},{t:',',v:','},{t:'ESPAÇO',a:'esp',n:'Espaço'},{t:'.',v:'.'},{t:'<',v:'<'},{t:'ENTER',a:'enter',n:'Enviar'}]}]}
function planoDom(){const w=H('div',{class:'kflat'});linhasPlanas().forEach(l=>{const r=H('div',{class:'kr',style:'grid-template-columns:'+l.c});
  l.k.forEach(k=>{const b=H('button',{class:'k'+(k.a?' sp':'')+(k.on?' on':'')+(k.d?' dd':''),type:'button',tabindex:'-1','aria-label':k.n||k.t,text:k.t});if(k.a)b.dataset.a=k.a;if(k.v!=null)b.dataset.v=k.v;r.append(b)});w.append(r)});return w}

function render(){krows.innerHTML='';const m=MODELOS[KB.modelo]||MODELOS.arco;kb.dataset.m=KB.modelo;$('#kmod').textContent='◈ '+m.n;
  krows.append(m.flat?planoDom():svgKb(m.blocos(),JV.W));app.style.setProperty('--kh',(kb.offsetHeight||150)+'px')}

/* ---- edição ---- */
function vis(){const e=KB.alvo;if(!e)return;const pw=e.type==='password';const s=pw?'•'.repeat((e.value||'').length).slice(-30):(e.value||'').slice(-60);$('#ktxt').textContent=(KB.dead?'['+KB.dead+'] ':'')+(s||e.getAttribute('placeholder')||'')}
function ins(t){const e=KB.alvo;if(!e)return;const s=e.selectionStart==null?e.value.length:e.selectionStart,f=e.selectionEnd==null?s:e.selectionEnd;
  if(e.maxLength>0&&e.value.length-(f-s)+t.length>e.maxLength)return;try{e.setRangeText(t,s,f,'end')}catch(x){e.value+=t}e.dispatchEvent(new Event('input',{bubbles:true}));vis()}
function apaga(){const e=KB.alvo;if(!e)return;if(KB.dead){KB.dead=null;vis();return}let s=e.selectionStart==null?e.value.length:e.selectionStart;const f=e.selectionEnd==null?s:e.selectionEnd;
  try{if(f>s)e.setRangeText('',s,f,'end');else if(s>0)e.setRangeText('',s-1,s,'end')}catch(x){e.value=e.value.slice(0,-1)}e.dispatchEvent(new Event('input',{bubbles:true}));vis()}
function enter(){const e=KB.alvo;if(!e)return;if(KB.dead){ins(KB.dead);KB.dead=null}
  if(e.tagName==='TEXTAREA'){ins('\n');return}
  const f=e.form;if(f){f.requestSubmit?f.requestSubmit():f.dispatchEvent(new Event('submit',{cancelable:true}))}else e.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));vis()}
/* comandos das faixas (ARCO / CÓDIGO / NUMÉRICO). Outros módulos podem ouvir 'tec_salvar', 'tec_reverter' e 'tec_cmd'. */
const pilha=[];
const campos=()=>$$('.sec.on input,.sec.on textarea,#trava:not([hidden]) input').filter(e=>tipoTexto(e)&&e.offsetParent!==null&&!e.hidden);
function cmd(c){const e=KB.alvo;if(KB.dead){ins(KB.dead);KB.dead=null}
  const mover=d=>{const L=campos(),i=L.indexOf(e);if(!L.length)return;const n=L[(i+d+L.length)%L.length];if(n&&n!==e)n.focus()};
  const caret=p=>{if(!e)return;try{e.setSelectionRange(p,p)}catch(x){}vis()};
  const sel=()=>e&&(e.selectionStart!==e.selectionEnd?e.value.slice(e.selectionStart,e.selectionEnd):e.value);
  switch(c){
    case'enter':enter();break;case'ant':mover(-1);break;case'prox':mover(1);break;
    case'ini':caret(0);break;case'fim':e&&caret(e.value.length);break;
    case'esq':e&&caret(Math.max(0,(e.selectionStart||0)-1));break;case'dir':e&&caret((e.selectionEnd||0)+1);break;
    case'limpar':if(e){e.value='';e.dispatchEvent(new Event('input',{bubbles:true}));vis()}break;
    case'tudo':if(e){try{e.select()}catch(x){}}break;
    case'copiar':{const t=sel();if(t){pilha.unshift(t);pilha.length=Math.min(pilha.length,8);try{navigator.clipboard.writeText(t).catch(()=>{})}catch(x){}JV.aviso('COPIADO · '+t.length+' CAR. · PILHA '+pilha.length)}break}
    case'colar':{const f=t=>{if(t)ins(t)};try{navigator.clipboard.readText().then(f,()=>f(pilha[0]))}catch(x){f(pilha[0])}break}
    case'stack':if(pilha.length){ins(pilha[0]);pilha.push(pilha.shift())}else JV.aviso('PILHA VAZIA · USE COPIAR');break;
    case'abrir':JV.nav('codigo');break;case'fechar':fecha();break;
    case'salvar':case'reverter':JV.emit('tec_'+c,e);break;
    default:JV.emit('tec_cmd',{c,el:e})}}
function tecla(b){const a=b.dataset.a,v=b.dataset.v;
  if(b.dataset.c){cmd(b.dataset.c);return}
  if(b.dataset.i!=null){if(KB.dead){ins(KB.dead);KB.dead=null}ins(b.dataset.i);return}
  if(a==='shift'){KB.shift=!KB.shift;render();return}if(a==='sim'){KB.camada='S';render();return}if(a==='let'){KB.camada='L';render();return}
  if(a==='apaga'){apaga();return}if(a==='esp'){if(KB.dead){ins(KB.dead);KB.dead=null}ins(' ');return}if(a==='enter'){enter();return}
  if(v==null)return;if(b.classList.contains('dd')){KB.dead=v;vis();return}
  let c=KB.shift?v.toUpperCase():v;if(KB.dead){const m=ACE[KB.dead]&&ACE[KB.dead][v.toLowerCase()];if(m)c=KB.shift?m.toUpperCase():m;else c=KB.dead+c;KB.dead=null}
  ins(c);if(KB.shift){KB.shift=false;render()}}
let rep=0,tm=0;const alvoTecla=e=>e.target.closest&&e.target.closest('.k,.kv');
krows.addEventListener('pointerdown',e=>{const b=alvoTecla(e);if(!b||b.classList.contains('gr'))return;e.preventDefault();vib(8);b.classList.add('p');tecla(b);
  if(b.dataset.a==='apaga'){clearTimeout(tm);tm=setTimeout(()=>{rep=setInterval(apaga,70)},350)}});
['pointerup','pointercancel','pointerleave'].forEach(n=>krows.addEventListener(n,()=>{clearTimeout(tm);clearInterval(rep);$$('.k.p,.kv.p',krows).forEach(x=>x.classList.remove('p'))}));
function abre(e){if(!KB.holo||!tipoTexto(e))return;KB.alvo=e;KB.dead=null;kb.classList.add('on');app.classList.add('tec');$('#bTec').setAttribute('aria-pressed','true');render();vis();
  requestAnimationFrame(()=>{try{e.scrollIntoView({block:'center',inline:'nearest'})}catch(x){}})}
function fecha(){kb.classList.remove('on');app.classList.remove('tec');KB.alvo=null;$('#bTec').setAttribute('aria-pressed','false')}
JV.fechaTeclado=fecha;JV.KB=KB;JV.abreTeclado=abre;
JV.TEC_MODELOS=ORDEM.map(id=>[id,MODELOS[id].n]);
JV.setModeloTec=id=>{if(!MODELOS[id])return;KB.modelo=id;mem.grava('jv_tec_modelo',id);KB.camada='L';KB.shift=false;if(kb.classList.contains('on'))render()};
document.addEventListener('pointerdown',e=>{const i=e.target.closest&&e.target.closest('input,textarea');if(i&&tipoTexto(i)&&KB.holo)i.setAttribute('inputmode','none')},true);
document.addEventListener('focusin',e=>{if(tipoTexto(e.target)){if(KB.holo)abre(e.target)}});
document.addEventListener('input',e=>{if(e.target===KB.alvo)vis()});
JV.on('fit',()=>{if(kb.classList.contains('on'))render()});
$('#kfecha').onclick=fecha;
$('#kmod').onclick=()=>{vib();JV.setModeloTec(ORDEM[(ORDEM.indexOf(KB.modelo)+1)%ORDEM.length]);JV.aviso('TECLADO: '+MODELOS[KB.modelo].n,1500)};
$('#bTec').onclick=()=>{vib();if(kb.classList.contains('on'))fecha();else{const e=document.querySelector('.sec.on input:not([type=range]):not([type=file]),.sec.on textarea');if(e)e.focus();else JV.aviso('▲ TOQUE EM UM CAMPO DE TEXTO PARA ABRIR O TECLADO')}};
JV.setHoloTec=v=>{KB.holo=v;mem.grava('jv_holo_tec',v);if(!v)fecha()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&kb.classList.contains('on'))fecha()});
})();
