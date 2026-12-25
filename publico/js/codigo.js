/* Código: projetos (git), geração de código e prompts, melhoria automática com desfazer */
(function(){'use strict';const{$,$$,H,aviso,vib,api,eTxt}=JV,sec=$('#s-codigo');
/* utilitários compartilhados pelas outras seções */
JV.bt=(t,f,c='')=>H('button',{class:'bt '+c,type:'button',onclick:e=>{vib();f(e)},text:t});
JV.inp=(id,ph,max=80,tipo='text')=>H('input',{id,placeholder:ph,maxlength:max,type:tipo,autocomplete:'off',spellcheck:'false'});
JV.nota=(el,t)=>el.append(H('p',{class:'nt',text:t}));JV.sub=(el,t)=>el.append(H('div',{class:'sub',text:t}));
JV.confirma=(b,f)=>{let t=0;b.onclick=()=>{vib();if(t){clearTimeout(t);t=0;f()}else{const o=b.textContent;b.textContent='CONFIRMAR?';b.classList.add('er');t=setTimeout(()=>{t=0;b.textContent=o;b.classList.remove('er')},3000)}}};
JV.tentar=async(f,ok)=>{try{aviso('...');const r=await f();aviso(ok?ok(r):'OK');return r}catch(e){aviso('✕ '+eTxt(e),4000,1);return null}};
JV.abas=(sec,defs)=>{const tabs=H('div',{class:'tabs',role:'tablist'}),corpo=H('div',{class:'corpo'});let atual=null;
  const troca=async id=>{atual=id;$$('button',tabs).forEach(b=>b.setAttribute('aria-selected',b.dataset.id===id));corpo.innerHTML='';try{await defs.find(d=>d[0]===id)[2](corpo)}catch(e){JV.nota(corpo,'✕ '+eTxt(e))}};
  defs.forEach(([id,nome])=>tabs.append(H('button',{type:'button',role:'tab','data-id':id,text:nome,onclick:()=>{vib();troca(id)}})));sec.append(tabs,corpo);return{troca,recarrega:()=>troca(atual),atual:()=>atual,corpo}};
const{bt,inp,nota,sub,confirma,tentar}=JV;
const PN={proj:null,git:false,arq:null,ctx:null,saida:'',modo:'codigo'};
sec.append(H('div',{class:'tit'},'CÓDIGO E PROJETOS',H('span',{class:'esp'}),H('span',{class:'dim',id:'cdCtx',text:'sem arquivo no contexto'})));
const A=JV.abas(sec,[['prj','PROJETOS',tabPrj],['ger','GERAR / MELHORAR',tabGer]]);
const ctxTxt=()=>{$('#cdCtx').textContent=PN.ctx?'contexto: '+PN.ctx.p+'/'+PN.ctx.f:'sem arquivo no contexto'};
async function tabPrj(c){if(!JV.REAL){nota(c,'SEM SERVIDOR · RODE ./start.sh PARA USAR PROJETOS');return}
  if(!PN.proj){const j=await api('/api/projetos');if(!j.projetos.length)nota(c,'NENHUM PROJETO AINDA · CRIE OU CLONE ABAIXO');
    j.projetos.forEach(p=>c.append(H('div',{class:'lin'},H('span',{text:(p.git?'● ':'○ ')+p.nome}),bt('ABRIR',()=>{PN.proj=p.nome;PN.git=p.git;A.recarrega()}))));
    const n=inp('pj-nome','nome-do-projeto',38),u=inp('pj-url','https://github.com/usuario/repo',120);
    c.append(H('div',{class:'lin'},n,bt('NOVO',async()=>{const r=await tentar(()=>api('/api/projetos/novo',{nome:n.value.trim().toLowerCase()}),()=>'PROJETO CRIADO');if(r)A.recarrega()},'am')),
      H('div',{class:'lin'},u,bt('CLONAR',async()=>{aviso('CLONANDO...');const r=await tentar(()=>api('/api/projetos/clonar',{url:u.value.trim()}),r=>'CLONADO: '+r.nome);if(r)A.recarrega()},'am')));return}
  const rn=inp('pj-rn','novo nome',38);rn.value=PN.proj;
  c.append(H('div',{class:'lin'},bt('‹ VOLTAR',()=>{PN.proj=null;A.recarrega()}),H('span',{class:'br',text:PN.proj}),rn,bt('RENOMEAR',async()=>{const r=await tentar(()=>api('/api/projetos/renomear',{p:PN.proj,novo:rn.value.trim()}),()=>'RENOMEADO PARA '+rn.value);if(r){PN.proj=r.novo;A.recarrega()}},'am')));
  if(PN.git){const m=inp('pj-msg','mensagem do commit',100);c.append(H('div',{class:'lin'},...['status','pull','push'].map(a=>bt(a.toUpperCase(),()=>tentar(()=>api('/api/projetos/git',{p:PN.proj,acao:a}),r=>(r.saida||'OK').split('\n')[0].slice(0,70))))),
    H('div',{class:'lin'},m,bt('COMMIT',()=>tentar(()=>api('/api/projetos/git',{p:PN.proj,acao:'commit',msg:m.value}),r=>(r.saida||'OK').split('\n')[0].slice(0,70)),'am')))}
  const j=await api('/api/projetos/arquivos?p='+PN.proj);if(!j.arquivos.length)nota(c,'PROJETO VAZIO');
  j.arquivos.forEach(a=>c.append(H('div',{class:'lin'},H('span',{text:a.f}),bt('ABRIR',()=>abre(a.f)))))}
async function abre(f){try{const j=await api('/api/projetos/ler?p='+PN.proj+'&f='+encodeURIComponent(f));PN.arq=f;PN.ctx={p:PN.proj,f};PN.saida=j.conteudo;conta();ctxTxt();A.troca('ger');aviso('ARQUIVO NO CONTEXTO: '+PN.proj+'/'+f)}catch(e){aviso('✕ '+eTxt(e),4000,1)}}
const cod=t=>{const m=t.match(/```[\w+-]*\n([\s\S]*?)```/);return m?m[1].replace(/\n+$/,'')+'\n':null};
const ext=t=>{const m=t.match(/```(\w+)/);return({python:'py',py:'py',javascript:'js',js:'js',html:'html',bash:'sh',sh:'sh',css:'css',json:'json',markdown:'md',md:'md'})[(m&&m[1]||'').toLowerCase()]||'txt'};
function tabGer(c){const s=H('pre',{class:'saida',id:'cdSaida',text:PN.saida||'Escreva o pedido e toque em CÓDIGO ou PROMPT. Abra um arquivo em PROJETOS para trabalhar nele ("MELHORAR" aplica sozinho e guarda a versão anterior para DESFAZER).'}),i=inp('cd-in','o que você quer?',400);
  const cont=H('div',{class:'sub',id:'cdCont',text:'0 linhas · 0 caracteres'});
  const conta=()=>{const t=PN.saida||'';cont.textContent=t.split(/\r\n|\r|\n/).length+' linhas · '+t.length+' caracteres'};
  const ini=inp('cd-ini','linha de',8),fim=inp('cd-fim','até',8);
  const lerParte=async()=>{if(!PN.ctx){aviso('✕ ABRA UM ARQUIVO PRIMEIRO',3000,1);return}const r=await tentar(()=>api('/api/projetos/parte',{p:PN.ctx.p,f:PN.ctx.f,inicio:ini.value,fim:fim.value}),()=>'PARTE CARREGADA');if(r){s.textContent=r.texto;conta();sa.scrollTop=0}};
  c.append(s,cont,H('div',{class:'lin'},i),H('div',{class:'lin q'},ini,fim,bt('LER PARTE',lerParte,'am'),bt('CÓDIGO',()=>gera('codigo',i.value.trim()),'am'),bt('PROMPT',()=>gera('prompt',i.value.trim()),'am'),bt('MELHORAR ARQUIVO',()=>gera('codigo','Melhore este arquivo: corrija bugs, simplifique e mantenha o comportamento. Devolva o arquivo completo.',true),'am'),bt('COPIAR',copia),bt('SALVAR',salva),bt('DESFAZER',desfaz)))}
async function copia(){const t=PN.saida;try{await navigator.clipboard.writeText(cod(t)||t);aviso('COPIADO')}catch(e){const r=document.createRange(),s=$('#cdSaida');if(s){r.selectNodeContents(s);const g=getSelection();g.removeAllRanges();g.addRange(r)}aviso('SELECIONADO · COPIE MANUALMENTE')}}
async function salva(){const k=cod(PN.saida);if(!k||!JV.REAL){aviso(JV.REAL?'✕ NADA PARA SALVAR':'✕ SEM SERVIDOR',3000,1);return}let p=PN.ctx&&PN.ctx.p,f=PN.ctx&&PN.ctx.f;
  if(!p){p=PN.modo==='prompt'?'prompts':'rascunhos';try{await api('/api/projetos/novo',{nome:p})}catch(e){}f='saida-'+Date.now().toString(36)+'.'+(PN.modo==='prompt'?'md':ext(PN.saida))}
  await tentar(()=>api('/api/projetos/gravar',{p,f,conteudo:k}),()=>'SALVO EM '+p+'/'+f)}
async function desfaz(){if(!PN.ctx||!JV.REAL){aviso('✕ ABRA UM ARQUIVO PRIMEIRO',3000,1);return}const r=await tentar(()=>api('/api/projetos/desfazer',{p:PN.ctx.p,f:PN.ctx.f}),()=>'VERSÃO ANTERIOR RESTAURADA');if(r)abre(PN.ctx.f)}
let ocup=false;
async function gera(modo,pedido,auto){if(!pedido){aviso('✕ ESCREVA O PEDIDO',3000,1);return}if(!JV.REAL){aviso('✕ SEM SERVIDOR · RODE ./start.sh',4000,1);return}if(ocup)return;
  ocup=true;JV.setOcupado(true);PN.modo=modo;if(A.atual()!=='ger')await A.troca('ger');const sa=$('#cdSaida');sa.textContent='';JV.setEstado('pensando');aviso(modo==='prompt'?'CRIANDO PROMPT...':'GERANDO CÓDIGO...');
  const original=PN.ctx&&auto?PN.saida:'';
  try{const t=await JV.pedir([{role:'user',content:pedido}],{modo,ctx:PN.ctx},x=>{sa.textContent=x;sa.scrollTop=sa.scrollHeight});PN.saida=t;conta();
    if(auto){const k=cod(t),ok=(t.match(/```/g)||[]).length>=2;
      if(!k||!ok)aviso('✕ RESPOSTA INCOMPLETA · NADA APLICADO',5000,1);else if(original&&k.length<original.length*.4)aviso('✕ CÓDIGO SUSPEITO (MUITO CURTO) · NADA APLICADO',5000,1);
      else{await tentar(()=>api('/api/projetos/gravar',{p:PN.ctx.p,f:PN.ctx.f,conteudo:k}),()=>'APLICADO · DESFAZER VOLTA À VERSÃO ANTERIOR');JV.falar('Melhoria aplicada em '+PN.ctx.f)}}
    else{aviso('PRONTO · COPIAR OU SALVAR');JV.falar('Pronto. Veja no painel.')}JV.setEstado('ocioso')}
  catch(e){aviso('✕ '+eTxt(e),4000,1);JV.setEstado(navigator.onLine===false?'offline':'erro');setTimeout(()=>{if(JV.estado==='erro')JV.setEstado('ocioso')},4500)}ocup=false;JV.setOcupado(false)}
JV.gera=gera;
JV.vozCmds.push([/^(crie|cria|escreva|gere|faca)( um| uma)? (codigo|script|funcao|programa)/,(m,t)=>{JV.nav('codigo');gera('codigo',t)}],[/^(crie|cria|escreva|gere)( um| uma)? prompt/,(m,t)=>{JV.nav('codigo');gera('prompt',t)}]);
JV.secao('codigo',{on(){A.troca(A.atual()||'prj')},off(){}});
})();
