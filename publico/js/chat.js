/* Chat com a Groq (SSE), aprendizado, comandos e módulos que o Jarvis escreve e corrige */
(function(){'use strict';const{$,$$,H,aviso,vib,api,eTxt,mem}=JV,sec=$('#s-chat');
const log=H('div',{id:'cLog'}),inp=H('input',{id:'cIn',placeholder:'escreva ou fale com o Jarvis · /ajuda para ver os comandos',maxlength:600,autocomplete:'off',spellcheck:'false'}),
  form=H('form',{class:'lin'},inp,H('button',{class:'bt am',type:'submit',text:'ENVIAR'}),H('button',{class:'bt',type:'button',text:'MIC',onclick:()=>{JV.VZ.on||JV.alternaVoz();JV.VZ.soFala=false;JV.ouvir()}}));
const limpa=H('button',{class:'bt er',type:'button',text:'LIMPAR CONVERSA'});
JV.confirma(limpa,()=>{hist=[];mem.grava('jv_hist',[]);log.innerHTML='';msg('s','J.A.R.V.I.S. v6 em linha. Diga ou escreva "/ajuda".');aviso('CONVERSA LIMPA')});
const exp=H('button',{class:'bt',type:'button',text:'EXPORTAR CONVERSA'});
exp.onclick=()=>{const t=hist.map(h=>(h.role==='user'?'VOCÊ':h.role==='assistant'?'JARVIS':'SISTEMA')+': '+h.content).join('\n')||'(vazio)';const blob=new Blob([t],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='conversa-jarvis-'+Date.now()+'.txt';a.click();URL.revokeObjectURL(url);aviso('CONVERSA EXPORTADA')};
sec.append(H('div',{class:'tit'},'CHAT',H('span',{class:'esp'}),H('span',{class:'dim',id:'cUso'}),limpa,exp),log,form);
let hist=mem.ler('jv_hist',[]).slice(-20),fila=mem.ler('jv_fila',[]),enviando=false,turnos=0;
const salva=()=>mem.grava('jv_hist',hist.slice(-20));
function msg(c,t){const m=H('div',{class:'m '+c,text:t});log.append(m);while(log.children.length>80)log.firstChild.remove();log.scrollTop=log.scrollHeight;return m}
JV.msg=msg;hist.slice(-8).forEach(h=>msg(h.role==='user'?'u':'j',h.content));if(!hist.length)msg('s','J.A.R.V.I.S. v6 em linha. Diga ou escreva "/ajuda".');
JV.setOcupado=v=>{JV.ocupado=v};
/* streaming SSE */
async function pedir(msgs,{modo,ctx}={},onT){if(!JV.REAL)throw{codigo:'previa'};let tent=0;
  for(;;){const r=await fetch('/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({messages:msgs,modo:modo||'chat',ctx,sensores:JV.sensores?JV.sensores():undefined})}).catch(()=>{throw{codigo:'rede'}});
    if(!r.ok){let j={};try{j=await r.json()}catch(e){}if(r.status===401&&j.erro==='trancado')JV.trava();throw{codigo:j.erro||'http_'+r.status}}
    const rd=r.body.getReader(),dec=new TextDecoder();let buf='',acc='',evn='',erro=null;
    for(;;){const{done,value}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});let i;
      while((i=buf.indexOf('\n\n'))>=0){const bloco=buf.slice(0,i);buf=buf.slice(i+2);let d='';evn='';bloco.split('\n').forEach(l=>{if(l.startsWith('event:'))evn=l.slice(6).trim();else if(l.startsWith('data:'))d+=l.slice(5).trim()});
        let o={};try{o=JSON.parse(d||'{}')}catch(e){}
        if(evn==='t'){acc+=o.c;onT&&onT(acc)}else if(evn==='espera'){aviso('▲ LIMITE DA GROQ · ESPERANDO '+o.seg+'s ('+o.n+'/'+o.de+')',o.seg*1000+500)}
        else if(evn==='uso'){JV.setTokens(o.dia);if(o.aviso)aviso('▲ 80% DO LIMITE DIÁRIO DE TOKENS',6000,1)}else if(evn==='erro')erro={codigo:o.codigo}}}
    if(erro)throw erro;return acc}}
JV.pedir=pedir;
async function despacha(t){if(enviando)return;enviando=true;JV.setOcupado(true);JV.setEstado('pensando');hist.push({role:'user',content:t});const m=msg('j','…');
  try{const r=await pedir(hist.slice(-12),{},x=>{m.textContent=x;log.scrollTop=log.scrollHeight;JV.fala&&JV.fala(x)});hist.push({role:'assistant',content:r});salva();JV.falar(r);JV.setEstado(navigator.onLine===false?'offline':'ocioso');aprende()}
  catch(e){m.className='m e';m.textContent='✕ '+eTxt(e);hist.pop();JV.erroAdd(e);JV.setEstado(navigator.onLine===false?'offline':'erro');aviso('✕ '+eTxt(e),4000,1);setTimeout(()=>{if(JV.estado==='erro')JV.setEstado('ocioso')},4500)}
  enviando=false;JV.setOcupado(false);JV.ouvir&&JV.ouvir()}
function aprende(){turnos++;if(JV.REAL&&turnos%10===0)api('/api/cerebro/resumir',{messages:hist.slice(-10)}).catch(()=>{});if(JV.REAL&&turnos%4===0)api('/api/aprender',{messages:hist.slice(-8)}).then(r=>{if(r.novos){msg('s','aprendi '+r.novos+' fato(s) novo(s) sobre você');JV.emit('memoria')}}).catch(()=>{})}
/* comandos */
const CMD={ajuda:()=>'/codigo <pedido> · /prompt <pedido> · /evoluir <modulo> <o que fazer> · /limpar · /ir <secao> · "lembra: ..." grava na memória · '+(Object.keys(modCmds).length?'comandos de módulos: /'+Object.keys(modCmds).join(' /'):'sem módulos ainda'),
  limpar:()=>{log.innerHTML='';hist=[];salva();return 'limpo'},ir:a=>{const s=JV.SEC.find(([id,n])=>JV.semAc(n).startsWith(JV.semAc(a))||id===a);if(s){JV.nav(s[0]);return 'indo para '+s[1]}return 'seção desconhecida'}};
const modCmds={},modTarefas={};
function limpaMod(n){(modTarefas[n]||[]).forEach(clearInterval);modTarefas[n]=[];Object.keys(modCmds).forEach(k=>{if(modCmds[k].nome===n)delete modCmds[k]})}
function seguro(nome,f,a){try{return f(a)}catch(e){falhaMod(nome,e);return null}}
window.JVAPI={modulo(nome,fn){limpaMod(nome);const A={comando(n,f){modCmds[String(n).toLowerCase()]={nome,f}},cada(ms,f){const id=setInterval(()=>seguro(nome,f),Math.max(1000,ms|0));(modTarefas[nome]=modTarefas[nome]||[]).push(id)},
  log(t){msg('s','['+nome+'] '+t)},falar(t){JV.falar(t)},dados(){return{estado:JV.estado,tokens:JV.tokens}},hora(){return new Date()}};seguro(nome,()=>fn(A));msg('s','módulo '+nome+' ativo')}};
async function falhaMod(nome,e){const m=String(e&&e.message||e).slice(0,160);msg('e','módulo '+nome+' falhou: '+m);limpaMod(nome);if(!JV.REAL)return;
  try{const r=await api('/api/modulos/falha',{nome,erro:m});if(r.acao==='corrigir'){msg('s','autocorreção '+r.tentativa+'/2: '+nome);await api('/api/modulos/evoluir',{nome,pedido:'Corrija o erro mantendo a funcionalidade.',erro:m});carregaMod(nome)}else msg('s','módulo '+nome+': '+r.acao)}catch(x){msg('e','autocorreção falhou: '+eTxt(x))}}
function carregaMod(nome){const s=document.createElement('script');s.src='/modulos/'+nome+'.js?'+Date.now();s.onerror=()=>falhaMod(nome,'não carregou');s.onload=()=>s.remove();document.head.append(s)}
JV.carregaMod=carregaMod;JV.limpaMod=limpaMod;
addEventListener('error',e=>{const m=e.filename&&e.filename.match(/\/modulos\/([\w-]+)\.js/);if(m)falhaMod(m[1],e.message)});
JV.on('login',async()=>{try{(await api('/api/modulos')).modulos.filter(m=>m.ativo).forEach(m=>carregaMod(m.nome))}catch(e){}});
JV.evoluiMod=async(nome,pedido)=>{nome=String(nome||'').toLowerCase();if(!/^[a-z0-9][a-z0-9_-]{0,38}$/.test(nome)||!pedido)return 'uso: /evoluir nome o-que-fazer';if(enviando)return 'ocupado';enviando=true;JV.setEstado('pensando');
  try{const r=await api('/api/modulos/evoluir',{nome,pedido});carregaMod(nome);JV.falar('Módulo '+nome+' atualizado.');JV.setEstado('ocioso');enviando=false;return 'módulo '+nome+' v'+r.v+' aplicado'}catch(e){JV.setEstado('erro');setTimeout(()=>JV.setEstado('ocioso'),3000);enviando=false;return '✕ '+eTxt(e)}};
JV.enviaChat=async function(v,voz){v=v.trim();if(!v)return;msg('u',v);JV.nav('chat');
  if(/^lembra/i.test(v)){const f=v.replace(/^lembra(r)?( que|:)?/i,'').trim();if(f){try{await api('/api/memoria',{fato:f});msg('j','Anotado, senhor.');JV.falar('Anotado.');JV.emit('memoria')}catch(e){msg('e','✕ '+eTxt(e))}}return}
  if(v[0]==='/'){const[c,...r]=v.slice(1).split(' '),a=r.join(' ').trim();
    if(c==='codigo'||c==='prompt'){JV.nav('codigo');JV.gera&&JV.gera(c,a);return}
    if(c==='evoluir'){msg('j',await JV.evoluiMod(r[0],r.slice(1).join(' ')));return}
    if(CMD[c]){msg('j',CMD[c](a));return}if(modCmds[c]){const o=seguro(modCmds[c].nome,()=>modCmds[c].f(a));msg('j',o==null?'(sem saída)':String(o));JV.falar(String(o));return}
    msg('j','comando desconhecido: /'+c);return}
  if(navigator.onLine===false){fila.push(v);mem.grava('jv_fila',fila);msg('s','offline: mensagem na fila');return}despacha(v)};
form.addEventListener('submit',e=>{e.preventDefault();const v=inp.value;inp.value='';JV.enviaChat(v)});
addEventListener('online',()=>{JV.setEstado('ocioso');const f=fila.splice(0);mem.grava('jv_fila',[]);if(f.length)despacha(f.join(' '))});
JV.secao('chat',{on(){log.scrollTop=log.scrollHeight},off(){}});
})();
