/* Biblioteca: ~55 itens embutidos (Termux, Python, JS, Bash, Git, prompts, CSS, SQL, Android, hologramas) + os seus. Busca, copiar, usar no chat. */
(function(){'use strict';const{$,H,aviso,vib,api,mem}=JV,{bt,inp,nota,sub,confirma,tentar}=JV,sec=$('#s-biblioteca');
sec.append(H('div',{class:'tit'},'BIBLIOTECA',H('span',{class:'esp'}),H('span',{class:'dim',id:'lbN',text:'—'})));
const TIPOS=['tudo','snippet','prompt','receita','nota'];let BASE=null,MEUS=[],filtro='tudo',busca='',aberto=null;
async function carrega(){if(!BASE){try{BASE=window.JV_LIB||await(await fetch('/biblioteca/base.json',{cache:'no-store'})).json()}catch(e){BASE=[]}}
  if(JV.REAL&&!JV.travado){try{MEUS=(await api('/api/lib')).itens.map(x=>Object.assign(x,{meu:1}))}catch(e){}}}
const A=JV.abas(sec,[['bus','BUSCAR',tabBus],['novo','ADICIONAR',tabNovo]]);
const copia=t=>navigator.clipboard&&navigator.clipboard.writeText(t).then(()=>aviso('COPIADO'),()=>aviso('SELECIONE E COPIE',2500,1));
async function tabBus(c){await carrega();const q=H('input',{id:'lb-q',placeholder:'buscar: termux, git, prompt, holo...',maxlength:40,value:busca,autocomplete:'off'}),lista=H('div',{class:'lblista'});
  const chips=H('div',{class:'lin q'});TIPOS.forEach(t=>chips.append(H('button',{class:'bt mini',type:'button','aria-pressed':String(t===filtro),text:t.toUpperCase(),onclick:e=>{vib();filtro=t;[...chips.children].forEach(b=>b.setAttribute('aria-pressed',b.textContent===t.toUpperCase()));desenha()}})));
  c.append(H('div',{class:'lin'},q),chips,lista);q.addEventListener('input',()=>{busca=q.value;desenha()});
  function desenha(){lista.innerHTML='';const b=JV.semAc(busca).split(/\s+/).filter(Boolean),todos=[...MEUS,...BASE].filter(x=>(filtro==='tudo'||x.tipo===filtro)&&b.every(w=>JV.semAc(x.titulo+' '+(x.tags||'')+' '+x.texto).includes(w)));
    $('#lbN').textContent=todos.length+' ITENS · '+MEUS.length+' SEUS';if(!todos.length)nota(lista,'NADA ENCONTRADO');
    todos.forEach(x=>{const ab=aberto===x.id,r=H('div',{class:'lbi'+(ab?' ab':'')},H('div',{class:'lin',onclick:()=>{aberto=ab?null:x.id;desenha()}},H('b',{class:'lbt',text:x.tipo.toUpperCase()}),H('span',{text:(x.meu?'★ ':'')+x.titulo})));
      if(ab){r.append(H('pre',{class:'saida lbp',text:x.texto}),H('div',{class:'lin q'},bt('COPIAR',()=>copia(x.texto),'am'),bt('USAR NO CHAT',()=>{JV.nav('chat');const i=$('#cIn');if(i){i.value=x.texto.slice(0,3000);i.focus()}}),
        bt('USAR NO CÓDIGO',()=>{JV.nav('codigo');JV.emit('lib_usar',x)}),...(x.meu?[(()=>{const d=bt('APAGAR',()=>{});confirma(d,async()=>{await tentar(()=>api('/api/lib/apagar',{id:x.id}),()=>'APAGADO');MEUS=MEUS.filter(m=>m.id!==x.id);desenha()});d.classList.add('er');return d})()]:[])))}
      lista.append(r)})}
  desenha()}
function tabNovo(c){const tp=H('select',{id:'lb-t'},...['snippet','prompt','receita','nota'].map(t=>H('option',{value:t,text:t.toUpperCase()}))),ti=inp('lb-ti','título',80),tg=inp('lb-tg','tags (ex.: git termux)',60),tx=H('textarea',{id:'lb-tx',rows:6,maxlength:6000,placeholder:'conteúdo: código, prompt, passo a passo...',class:'cod'});
  c.append(H('div',{class:'lin'},tp,ti,tg),tx,H('div',{class:'lin q'},bt('SALVAR NA BIBLIOTECA',async()=>{if(!JV.REAL){aviso('✕ SALVAR PEDE O SERVIDOR LOCAL',3000,1);return}const r=await tentar(()=>api('/api/lib',{tipo:tp.value,titulo:ti.value,texto:tx.value,tags:tg.value}),()=>'SALVO');if(r){ti.value=tx.value=tg.value='';A.troca('bus')}},'am')));
  nota(c,'Seus itens ficam em dados/biblioteca.json e entram no backup. No CÉREBRO > AGENTE você pode pedir: "guarde na biblioteca um resumo de ...".')}
JV.secao('biblioteca',{on(){A.troca(A.atual()||'bus')},off(){}});
})();
