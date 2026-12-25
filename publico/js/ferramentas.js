/* Ferramentas: notas, tarefas, timer/cronômetro, calculadora, gerador de senhas */
(function(){'use strict';const{$,H,aviso,vib,api,mem}=JV,sec=$('#s-ferr'),{bt,inp,nota,sub}=JV;
sec.append(H('div',{class:'tit'},'FERRAMENTAS'));
const A=JV.abas(sec,[['not','NOTAS',tabNotas],['tar','TAREFAS',tabTarefas],['tmr','TIMER',tabTimer],['cal','CALCULADORA',tabCalc],['sen','SENHAS',tabSenhas]]);
async function ler(n){if(JV.REAL){try{return(await api('/api/kv?nome='+n)).valor}catch(e){}}return mem.ler('jv_kv_'+n,null)}
async function gravar(n,v){mem.grava('jv_kv_'+n,v);if(JV.REAL){try{await api('/api/kv',{nome:n,valor:v})}catch(e){aviso('✕ NÃO SALVOU NO SERVIDOR',3000,1)}}}
async function tabNotas(c){let L=(await ler('notas'))||[];const t=H('textarea',{rows:3,maxlength:600,placeholder:'nova nota'});
  c.append(t,H('div',{class:'lin'},bt('SALVAR NOTA',async()=>{const v=t.value.trim();if(!v)return;L.unshift({t:v,d:new Date().toLocaleString('pt-BR')});L=L.slice(0,40);await gravar('notas',L);A.recarrega()},'am')));
  if(!L.length)nota(c,'SEM NOTAS');L.forEach((n,i)=>c.append(H('div',{class:'cx'},H('h4',{text:n.d}),H('div',{class:'br',style:'white-space:pre-wrap',text:n.t}),H('div',{class:'lin'},bt('COPIAR',()=>navigator.clipboard&&navigator.clipboard.writeText(n.t).then(()=>aviso('COPIADO'))),bt('APAGAR',async()=>{L.splice(i,1);await gravar('notas',L);A.recarrega()},'er')))))}
async function tabTarefas(c){let L=(await ler('tarefas'))||[];const i=inp('t-in','nova tarefa',120);
  const nova=async()=>{const v=i.value.trim();if(!v)return;L.push({t:v,ok:false});await gravar('tarefas',L);A.recarrega()};
  c.append(H('div',{class:'lin'},i,bt('ADICIONAR',nova,'am')));if(!L.length)nota(c,'SEM TAREFAS');
  L.forEach((k,x)=>c.append(H('div',{class:'lin'},H('button',{class:'bt mini',type:'button','aria-pressed':String(k.ok),text:k.ok?'FEITA':'ABERTA',onclick:async()=>{k.ok=!k.ok;await gravar('tarefas',L);A.recarrega()}}),H('span',{style:k.ok?'text-decoration:line-through;color:#6B6259':'',text:k.t}),bt('✕',async()=>{L.splice(x,1);await gravar('tarefas',L);A.recarrega()}))));
  if(L.some(k=>k.ok))c.append(bt('LIMPAR FEITAS',async()=>{L=L.filter(k=>!k.ok);await gravar('tarefas',L);A.recarrega()}))}
/* timer e cronômetro continuam rodando ao trocar de aba */
const T={fim:0,cron:0,acc:0,id:0};
function tabTimer(c){const mm=inp('tm-min','minutos',3,'number');mm.value='5';const vis=H('div',{class:'cx ci'},H('h4',{text:'TIMER / CRONÔMETRO'}),H('b',{id:'tmVis',text:'00:00.0'}));
  c.append(vis,H('div',{class:'lin q'},mm,bt('INICIAR TIMER',()=>{T.fim=Date.now()+Math.max(1,+mm.value||1)*60000;T.cron=0;lig()},'am'),bt('CRONÔMETRO',()=>{T.fim=0;T.cron=Date.now()-T.acc;lig()}),bt('PARAR',()=>{if(T.cron)T.acc=Date.now()-T.cron;T.cron=0;T.fim=0}),bt('ZERAR',()=>{T.cron=0;T.acc=0;T.fim=0;$('#tmVis')&&($('#tmVis').textContent='00:00.0')})));lig()}
function fmt(ms){ms=Math.max(0,ms);const m=Math.floor(ms/60000),s=Math.floor(ms/1000)%60,d=Math.floor(ms/100)%10;return JV.pad(m)+':'+JV.pad(s)+'.'+d}
function lig(){clearInterval(T.id);T.id=setInterval(()=>{const v=$('#tmVis');let ms=0;if(T.fim){ms=T.fim-Date.now();if(ms<=0){T.fim=0;clearInterval(T.id);aviso('▲ TIMER CONCLUÍDO',8000);JV.falar('Tempo esgotado, senhor.',true);JV.vib(200);ms=0}}else if(T.cron)ms=Date.now()-T.cron;else{clearInterval(T.id);ms=T.acc}if(v)v.textContent=fmt(ms)},100)}
JV.vozCmds.push([/\btimer (de )?(\d+) ?(minuto|min|segundo|seg)/,m=>{const n=+m[2]*(m[3].startsWith('seg')?1000:60000);T.fim=Date.now()+n;T.cron=0;lig();JV.falar('Timer iniciado.');aviso('▲ TIMER '+fmt(n));return true}]);
/* avaliador de expressões (sem eval/Function: a CSP do servidor não permite) */
function avalia(txt){const t=String(txt).toLowerCase().replace(/,/g,'.').replace(/\s+/g,'').match(/\d+\.?\d*|\.\d+|[a-z]+|[-+*/%^()]/g)||[];const j=t.join('');if(!t.length||j.length>80)throw 0;let p=0;
  const F={sqrt:Math.sqrt,sen:Math.sin,sin:Math.sin,cos:Math.cos,tan:Math.tan,abs:Math.abs,log:Math.log10,ln:Math.log},pk=()=>t[p],ng=()=>t[p++];
  function ex(){let v=tm();while(pk()==='+'||pk()==='-'){const o=ng(),r=tm();v=o==='+'?v+r:v-r}return v}
  function tm(){let v=un();while(pk()==='*'||pk()==='/'||pk()==='%'){const o=ng(),r=un();v=o==='*'?v*r:o==='/'?v/r:v%r}return v}
  function pw(){const b=at();if(pk()==='^'){ng();return Math.pow(b,un())}return b}
  function un(){if(pk()==='-'){ng();return-un()}if(pk()==='+'){ng();return un()}return pw()}
  function at(){const x=ng();if(x===undefined)throw 0;if(x==='(' ){const v=ex();if(ng()!==')')throw 0;return v}if(x==='pi')return Math.PI;if(F[x]){if(ng()!=='(')throw 0;const v=ex();if(ng()!==')')throw 0;return F[x](v)}const n=parseFloat(x);if(isNaN(n))throw 0;return n}
  const v=ex();if(p!==t.length)throw 0;return v}
function tabCalc(c){const i=inp('ca-in','ex: (12+8)*3/4 + sqrt(16) + 2^5',80),o=H('div',{class:'cx ci'},H('h4',{text:'RESULTADO'}),H('b',{id:'caOut',text:'—'}));
  const calc=()=>{try{const r=avalia(i.value);$('#caOut').textContent=Number.isFinite(r)?String(+r.toPrecision(12)):'erro'}catch(x){$('#caOut').textContent='expressão inválida'}};
  i.addEventListener('keydown',e=>{if(e.key==='Enter')calc()});const f=H('form',{class:'lin'},i,bt('=',calc,'am'));f.addEventListener('submit',e=>{e.preventDefault();calc()});c.append(f,o)}
function tabSenhas(c){const n=inp('se-n','tamanho',2,'number');n.value='16';const out=H('div',{class:'cx ci'},H('h4',{text:'SENHA GERADA (crypto.getRandomValues)'}),H('b',{id:'seOut',style:'font-size:13px;user-select:text;-webkit-user-select:text',text:'—'}));
  const gera=simb=>{const set='abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'+(simb?'!@#$%&*?-_+=':''),len=Math.max(8,Math.min(64,+n.value||16)),b=new Uint32Array(len);crypto.getRandomValues(b);$('#seOut').textContent=[...b].map(x=>set[x%set.length]).join('')};
  c.append(H('div',{class:'lin q'},n,bt('GERAR',()=>gera(true),'am'),bt('SÓ LETRAS/NÚMEROS',()=>gera(false)),bt('COPIAR',()=>{const t=$('#seOut').textContent;navigator.clipboard&&navigator.clipboard.writeText(t).then(()=>aviso('COPIADO'),()=>aviso('SELECIONE E COPIE'))})),out,H('p',{class:'nt',text:'Gerada no aparelho; nada é enviado ou salvo.'}))}
JV.secao('ferr',{on(){A.troca(A.atual()||'not')},off(){}});
})();
