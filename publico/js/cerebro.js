/* Cérebro: fatos, episódios, objetivos, agente (plano → execução com ações validadas), reflexão e módulos auto-evolutivos */
(function(){'use strict';const{$,H,aviso,vib,api,eTxt,mem}=JV,{bt,inp,nota,sub,confirma,tentar}=JV,sec=$('#s-cerebro');
sec.append(H('div',{class:'tit'},'CÉREBRO',H('span',{class:'esp'}),H('span',{class:'dim',id:'cbSt',text:''})));
const A=JV.abas(sec,[['ag','AGENTE',tabAg],['obj','OBJETIVOS',tabObj],['fat','FATOS',tabFatos],['ep','EPISÓDIOS',tabEp],['ref','REFLEXÃO',tabRef],['pesq','PESQUISA',tabPesq],['mod','MÓDULOS',tabMods],['cat','CATÁLOGO',tabCat],['dir','DIRETOR',tabDir]]);
const SEGURAS=['nota','tarefa','lembrar','biblioteca','holograma','modulo'];
const kvLer=async n=>{try{return(await api('/api/kv?nome='+n)).valor||[]}catch(e){return[]}},kvGrava=(n,v)=>api('/api/kv',{nome:n,valor:v});
const semServ=c=>{if(!JV.REAL){nota(c,'O CÉREBRO PEDE O SERVIDOR LOCAL (./start.sh)');return true}return false};
const ROT={holograma:p=>'criar holograma: '+p.descricao,modulo:p=>'módulo '+p.nome+': '+p.pedido,codigo:p=>'código '+p.projeto+'/'+p.arquivo+': '+p.pedido,nota:p=>'nota: '+p.texto,tarefa:p=>'tarefa: '+p.texto,lembrar:p=>'lembrar: '+p.texto,biblioteca:p=>'biblioteca: '+p.titulo,ir:p=>'abrir '+p.secao,mostrar_holo:p=>'mostrar '+p.nome,falar:p=>'falar: '+p.texto};
const rotulo=p=>(ROT[p.acao]?ROT[p.acao](p.args):p.acao).slice(0,90);
function aplicaUi(uis){uis.forEach(u=>{if(u.tipo==='carregar_modulo')JV.carregaMod&&JV.carregaMod(u.nome);else if(u.tipo==='falar')JV.falar(u.texto,true);else if(u.tipo==='mostrar_holo'){JV.holo.carrega().then(()=>{JV.nav('holo');setTimeout(()=>JV.holo.mostra(u.nome),250)})}else if(u.tipo==='ir')JV.nav(u.secao)})}
/* executa passos em sequência; devolve resultados; efeitos de tela ficam para o fim */
async function executa(passos,onPasso){const uis=[],res=[];JV.setEstado('pensando');
  for(let i=0;i<passos.length;i++){let r;try{r=await api('/api/agente/executar',{passo:passos[i]})}catch(e){r={ok:false,msg:eTxt(e)};api('/api/cerebro/erro',{origem:'agente',msg:passos[i].acao+': '+eTxt(e)}).catch(()=>{})}
    res.push(r);onPasso&&onPasso(i,r);if(r.ui)uis.push(r.ui);if(!r.ok)break}
  JV.setEstado('ocioso');aplicaUi(uis);JV.emit('memoria');return res}
/* ---------- AGENTE ---------- */
function tabAg(c){if(semServ(c))return;const o=H('textarea',{id:'ag-o',rows:2,maxlength:500,placeholder:'diga um objetivo: "crie um holograma de uma nave e guarde um prompt para gerar outros", "anote que preciso renovar a CNH e crie uma tarefa"'}),plano=H('div',{class:'corpo plano'});
  const auto=H('button',{class:'bt',type:'button','aria-pressed':String(mem.ler('jv_auto_ag',true))});const atA=()=>{auto.textContent='APLICAR SOZINHO: '+(mem.ler('jv_auto_ag',true)?'SIM':'NÃO')};atA();auto.onclick=()=>{vib();mem.grava('jv_auto_ag',!mem.ler('jv_auto_ag',true));auto.setAttribute('aria-pressed',String(mem.ler('jv_auto_ag',true)));atA()};
  const mostraPlano=(pl)=>{plano.innerHTML='';nota(plano,pl.resumo||'');if(!pl.passos.length){nota(plano,'NENHUM PASSO APLICÁVEL');return}const els=pl.passos.map((p,i)=>{const e=H('div',{class:'lin'},H('b',{class:'br',text:String(i+1)+'.'}),H('span',{text:rotulo(p)}),H('i',{class:'st dim',text:'aguardando'}));plano.append(e);return e});
    const roda=async()=>{const r=await executa(pl.passos,(i,r)=>{const s=els[i].querySelector('.st');s.textContent=(r.ok?'✓ ':'✕ ')+(r.msg||'');s.className='st '+(r.ok?'az':'vm')});JV.vib(r.every(x=>x.ok)?20:60)};
    if(mem.ler('jv_auto_ag',true))roda();else plano.append(H('div',{class:'lin q'},bt('EXECUTAR TUDO',roda,'am')))};
  const planeja=async txt=>{txt=txt.trim();if(txt.length<3){aviso('DIGITE UM OBJETIVO',2500,1);return}JV.fechaTeclado();plano.innerHTML='';nota(plano,'PLANEJANDO...');JV.setEstado('pensando');
    try{const pl=await api('/api/agente/planejar',{objetivo:txt,sensores:JV.sensores?JV.sensores():{}});JV.setEstado('ocioso');mostraPlano(pl)}catch(e){JV.setEstado('ocioso');plano.innerHTML='';nota(plano,'✕ '+eTxt(e));aviso('✕ '+eTxt(e),4000,1)}};
  JV.agentePlanejar=t=>{JV.nav('cerebro');A.troca('ag');setTimeout(()=>{const x=$('#ag-o');if(x)x.value=t;planeja(t)},150)};
  c.append(o,H('div',{class:'lin q'},bt('PLANEJAR E FAZER',()=>planeja(o.value),'am'),auto),plano);
  nota(c,'O agente só pode usar ações da lista (holograma, módulo, código, nota, tarefa, lembrar, biblioteca, ir, mostrar_holo, falar). O servidor valida cada passo; arquivos de código guardam a versão anterior (CÓDIGO > desfazer).')}
/* ---------- OBJETIVOS ---------- */
async function tabObj(c){if(semServ(c))return;let L=await kvLer('objetivos');const i=inp('ob-in','novo objetivo (ex.: aprender Rust, terminar o app)',100);
  const nova=async()=>{const v=i.value.trim();if(!v)return;L.push({t:v,ok:false});await kvGrava('objetivos',L);A.recarrega()};
  c.append(H('div',{class:'lin'},i,bt('ADICIONAR',nova,'am')));if(!L.length)nota(c,'SEM OBJETIVOS · OS ABERTOS ENTRAM NO CONTEXTO DO JARVIS (NÃO NO WHATSAPP)');
  L.forEach((k,x)=>c.append(H('div',{class:'lin'},H('button',{class:'bt mini',type:'button','aria-pressed':String(k.ok),text:k.ok?'FEITO':'ABERTO',onclick:async()=>{k.ok=!k.ok;await kvGrava('objetivos',L);A.recarrega()}}),H('span',{style:k.ok?'text-decoration:line-through;color:#6B6259':'',text:k.t}),
    bt('PLANEJAR',()=>JV.agentePlanejar('Ajude-me a avançar neste objetivo com passos práticos: '+k.t)),bt('✕',async()=>{L.splice(x,1);await kvGrava('objetivos',L);A.recarrega()}))))}
/* ---------- FATOS ---------- */
async function tabFatos(c){if(semServ(c))return;const j=await api('/api/memoria');
  nota(c,j.fatos.length?j.fatos.length+' FATO(S) · ENVIADOS À GROQ COMO CONTEXTO NAS CONVERSAS COM VOCÊ (NUNCA NAS RESPOSTAS A TERCEIROS NO WHATSAPP)':'AINDA NADA · CONVERSE, OU DIGA "LEMBRA: ..."');
  j.fatos.slice().reverse().forEach(f=>c.append(H('div',{class:'lin'},H('span',{text:f.t}),bt('✕',()=>tentar(()=>api('/api/memoria/apagar',{id:f.id}),()=>'APAGADO').then(()=>A.recarrega())))));
  const n=inp('m-f','ensinar um fato ao Jarvis',60);c.append(H('div',{class:'lin'},n,bt('ENSINAR',async()=>{if(n.value.trim()){await tentar(()=>api('/api/memoria',{fato:n.value}),()=>'ANOTADO');A.recarrega()}},'am'),
    bt('APRENDER DA CONVERSA',()=>tentar(()=>api('/api/aprender',{messages:mem.ler('jv_hist',[]).slice(-8)}),r=>r.novos+' NOVO(S)').then(()=>A.recarrega()),'am')))}
/* ---------- EPISÓDIOS ---------- */
async function tabEp(c){if(semServ(c))return;const j=await api('/api/cerebro');
  nota(c,'Resumos curtos das conversas passadas (memória episódica). Os 5 mais recentes viajam como contexto. Gerados sozinhos a cada ~10 trocas.');
  c.append(H('div',{class:'lin q'},bt('RESUMIR A CONVERSA ATUAL',async()=>{const r=await tentar(()=>api('/api/cerebro/resumir',{messages:mem.ler('jv_hist',[]).slice(-10)}),x=>x.resumo?'GUARDADO':'CURTA DEMAIS');if(r)A.recarrega()},'am')));
  if(!j.episodios.length)nota(c,'NENHUM EPISÓDIO AINDA');j.episodios.slice().reverse().forEach(e=>c.append(H('div',{class:'cx'},H('h4',{text:e.ts.replace(/(\d{4})(\d\d)(\d\d)-(\d\d)(\d\d).*/,'$3/$2/$1 $4:$5')}),H('div',{class:'br',text:e.t}))));
  if(j.erros.length){sub(c,'ERROS RECENTES (O CÉREBRO USA NA REFLEXÃO)');j.erros.slice().reverse().forEach(e=>c.append(H('div',{class:'lin dim'},H('span',{text:e.o+': '+e.m}))))}}
/* ---------- REFLEXÃO ---------- */
const ULT='jv_reflexao';
async function reflete(auto){JV.setEstado('pensando');try{const r=await api('/api/cerebro/refletir',{sensores:JV.sensores?JV.sensores():{}});JV.setEstado('ocioso');mem.grava(ULT,{t:Date.now(),r});
  if(auto){const seg=r.sugestoes.filter(s=>SEGURAS.includes(s.passo.acao));if(seg.length){const res=await executa(seg.map(s=>s.passo));aviso('▲ AUTO-MELHORIA: '+res.filter(x=>x.ok).length+' AJUSTE(S) APLICADO(S)',5000)}}return r}catch(e){JV.setEstado('ocioso');throw e}}
function tabRef(c){if(semServ(c))return;const d=H('div',{class:'corpo'}),ult=mem.ler(ULT,null);
  const auto=H('button',{class:'bt',type:'button'});const atA=()=>{auto.textContent='REFLETIR SOZINHO (1×/DIA): '+(mem.ler('jv_auto_ref',true)?'SIM':'NÃO');auto.setAttribute('aria-pressed',String(mem.ler('jv_auto_ref',true)))};atA();auto.onclick=()=>{mem.grava('jv_auto_ref',!mem.ler('jv_auto_ref',true));atA()};
  const mostra=r=>{d.innerHTML='';nota(d,r.analise||'');if(!r.sugestoes.length)nota(d,'SEM SUGESTÕES');r.sugestoes.forEach(s=>{const e=H('div',{class:'lin'},H('span',{text:s.titulo+' → '+rotulo(s.passo)}));e.append(bt('APLICAR',async()=>{const x=await executa([s.passo]);aviso(x[0].ok?'▲ '+x[0].msg:'✕ '+x[0].msg,4000,!x[0].ok)},'am'));d.append(e)})};
  c.append(H('div',{class:'lin q'},bt('REFLETIR AGORA',async()=>{d.innerHTML='';nota(d,'ANALISANDO MÓDULOS, ERROS, OBJETIVOS...');try{mostra(await reflete(false))}catch(e){d.innerHTML='';nota(d,'✕ '+eTxt(e))}},'am'),auto),d);
  if(ult)mostra(ult.r);nota(c,'A reflexão lê módulos, falhas, erros, hologramas, episódios e objetivos e propõe melhorias pequenas. Sozinho, o Jarvis só aplica as seguras (nota, tarefa, lembrar, biblioteca, holograma e módulo, que tem validação e reversão automática).')}
/* ---------- PESQUISA NA INTERNET ---------- */
async function tabPesq(c){if(semServ(c))return;const i=inp('pq-q','pesquisar na internet (ex.: o que e um reator de fusao)',160);const res=H('div',{class:'corpo'});c.append(H('div',{class:'lin'},i,bt('BUSCAR',async()=>{const t=i.value.trim();if(!t)return;res.innerHTML='';nota(res,'BUSCANDO...');try{const j=await api('/api/ferramentas/busca',{termo:t});res.innerHTML='';if(!j||!j.resultados.length)nota(res,'SEM RESULTADOS PARA "'+t+'"');j.resultados.forEach(r=>{const e=H('div',{class:'lin cx'},H('b',{text:r.titulo}),H('a',{href:r.link,target:'_blank',rel:'noopener noreferrer',text:r.link,class:'dim'}),bt('GUARDAR COMO FATO',async()=>{const f='Pesquisa: '+t+' · '+r.titulo+' · '+r.link;await tentar(()=>api('/api/memoria',{fato:f}),()=>'FATO SALVO NA MEMÓRIA'),'am'}));res.append(e)}),aviso((j.resultados.length||0)+' RESULTADO(S)',3000)}catch(e){res.innerHTML='';nota(res,'✕ '+eTxt(e))}},'am')),res);nota(c,'Busca via DuckDuckGo sem chave de API. Guardar como fato envia o título e o link para a memória do Jarvis — apenas o que você escolher.');}

/* ---------- MÓDULOS ---------- */
async function tabMods(c){if(semServ(c))return;const j=await api('/api/modulos');
  nota(c,'O Jarvis escreve módulos JS pequenos e restritos (sem rede, sem eval). Se um módulo falha, ele tenta se corrigir até 2 vezes; se não resolver, volta à versão anterior ou desliga.');
  if(!j.modulos.length)nota(c,'NENHUM MÓDULO AINDA');
  async function versoesDe(nome){
    const el=$('#vers-'+nome);if(el){el.remove();return}
    const j=await api('/api/modulos/versoes?nome='+encodeURIComponent(nome));const v=H('div',{id:'vers-'+nome,class:'lin vers'});
    if(!j.versoes.length){nota(v,'SEM VERSÕES SALVAS');c.append(v);return}
    j.versoes.forEach(function(x){
      const ts=H('span',{text:x.ts+' · '+x.kb+' KB'});
      const br=bt('RESTAURAR',async function(){await tentar(function(){return api('/api/modulos/restaurar',{nome:nome,versao:x.arquivo})},function(r){return 'RESTAURADO V'+r.v}).then(function(){A.recarrega()}),'am'});
      const bv=bt('VER',async function(){const j2=await api('/api/modulos/versao?nome='+encodeURIComponent(nome)+'&arquivo='+encodeURIComponent(x.arquivo));const pre=H('pre',{style:'white-space:pre-wrap;font-size:8.5px;overflow:auto;max-height:150px;margin:4px 0 0;padding:4px;background:#101010;color:#FF9A2E',text:j2.codigo});e.append(pre);bt('ESCONDER',function(){pre.remove()},'am')});
      const e=H('div',{class:'lin'},ts,br,bv);v.append(e)
    });c.append(v)
  }
  j.modulos.forEach(m=>c.append(H('div',{class:'lin'},H('span',{text:m.nome+' v'+m.v+(m.ativo?'':' · OFF')}),
    bt('REVERTER',()=>tentar(()=>api('/api/modulos/reverter',{nome:m.nome}),r=>r.acao.toUpperCase()).then(()=>{JV.carregaMod(m.nome);A.recarrega()})),
    bt(m.ativo?'DESLIGAR':'LIGAR',()=>tentar(()=>api('/api/modulos/ativar',{nome:m.nome,ativo:!m.ativo}),()=>'OK').then(()=>{if(m.ativo)JV.limpaMod(m.nome);else JV.carregaMod(m.nome);A.recarrega()})),
    bt('VER',()=>versoesDe(m.nome),'am'))));
  const n=inp('md-n','nome-do-modulo',38),p=inp('md-p','o que ele deve fazer',300);
  c.append(H('div',{class:'lin'},n),H('div',{class:'lin'},p),H('div',{class:'lin q'},bt('CRIAR OU EVOLUIR',async()=>{aviso(await JV.evoluiMod(n.value.trim(),p.value.trim()));A.recarrega()},'am'),
    bt('AUTO-MELHORAR',async()=>{const d=new Date();aviso(await JV.evoluiMod('auto-'+JV.pad(d.getMonth()+1)+JV.pad(d.getDate()),'Com base nos fatos que você conhece sobre o usuário, crie ou melhore um módulo útil para o dia a dia dele.'));A.recarrega()},'am')))}
const AGENTES=[
 {id:'jarvis',nome:'Jarvis',cor:'am',especialidade:'Geral',desc:'Assistente principal.',acoes:['falar','nota']},
 {id:'azariel',nome:'Azariel',cor:'er',especialidade:'Filosofia',desc:'Modo supremo.',acoes:['falar']}
];
const POR_PALAVRA={'3d':'hologramas',holograma:'hologramas',codigo:'programador',video:'video',voz:'jarvis',minecraft:'minecraft',whatsapp:'wpp',filosofia:'azariel'};
function diretor(obj){const o=obj.toLowerCase();const hits={};for(const k in POR_PALAVRA){if(o.includes(k))hits[POR_PALAVRA[k]]=(hits[POR_PALAVRA[k]]||0)+1}const ordem=Object.entries(hits).sort((a,b)=>b[1]-a[1]).map(e=>e[0]);return ordem.length?ordem:['jarvis']}
function tabCat(c){if(semServ(c))return;c.innerHTML='';nota(c,'CATALOGO');AGENTES.forEach(function(a){const escolher=function(){JV.nav('cerebro');A.troca('dir');JV.dirAgente=a.id};c.append(H('div',{class:'cx'},H('b',{text:a.nome,class:a.cor}),bt('ESCOLHER',escolher,'am')))});}
function tabDir(c){if(semServ(c))return;c.innerHTML='';const i=inp('dir-obj','Objetivo',200);const res=H('div',{class:'corpo'});c.append(i,bt('ANALISAR',function(){const v=i.value.trim();const esc=diretor(v);res.innerHTML='DIRETOR: '+esc.join(', ')},'am'),res);}
JV.secao('cerebro',{on(){A.troca(A.atual()||'ag')},off(){}});JV.on('memoria',()=>{if(JV.atual==='cerebro'&&A.atual()==='fat')A.recarrega()});
/* reflexão diária automática (depois do login) */
JV.on('login',()=>{if(!JV.REAL||!mem.ler('jv_auto_ref',true))return;const u=mem.ler(ULT,null);if(u&&Date.now()-u.t<864e5)return;setTimeout(()=>{if(!JV.travado)reflete(true).catch(()=>{})},20000)});
JV.vozCmds.push([/\b(planeja|planeje|faca por mim|objetivo:)\b ?(.{4,})/,(m,t)=>{if(!JV.REAL)return false;JV.falar('Planejando, senhor.');JV.agentePlanejar(t.replace(/^.*?(planeja|planeje|faca por mim|objetivo:) ?/i,'').trim()||t);return true}]);
})();
