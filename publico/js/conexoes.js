/* FASE 8 \u00b7 Conexões: GitHub, Instagram, criar Sites, Blockbench.
   Tudo exige servidor real (./start.sh) e sessão aberta. Nada sai sem seu sim. */
(function(){'use strict';const J=window.JV;if(!J)return;
const{$,H,aviso,vib,api,mem,eTxt,confirma,tentar}=J;
const CX=$('#s-conexao');if(!CX)return;

/* ---------- monta UI ---------- */
function montar(){
  if(CX._montado)return;
  CX._montado=1;
  CX.append(H('div',{class:'tit'},'CONEXÕES'));
  const AS=J.abas(CX,[['github','GITHUB',tabGithub],['insta','INSTAGRAM',tabInsta],['sites','SITES',tabSites],['blockbench','BLOCKBENCH',tabBlockbench]]);
  J.secao('conexao',{on(){AS.troca(AS.atual()||'github')},off(){}});
  if(J.SEC){J.SEC.push(['conexao','CONEXÃO']);const btn=H('button',{type:'button','data-id':'conexao',onclick:function(){J.vib();J.nav('conexao')}},H('i',{text:pad(J.SEC.length-1)}),'CONEXÃO');const rail=$('#rail');if(rail)rail.append(btn)}
}
function pad(n){return String(n).padStart(2,'0');}

/* ---------- helpers ---------- */
function st(texto){return H('div',{class:'sub',text:texto});}
function nota(texto){return H('div',{class:'nota',text:texto});}
const inp=(id,ph,w,tipo)=>H('input',{id,type:tipo||'text',placeholder:ph,style:'flex:1;min-width:0',maxlength:w||200});
const bt=(id,label,fn,cls)=>{const b=H('button',{type:'button',class:'bt'+(cls?' '+cls:''),id,id,onclick:()=>{vib();fn()}});b.textContent=label;return b};

/* ---------- GITHUB ---------- */
async function tabGithub(c){
  if(!J.REAL){nota(c,'GITHUB PEDE O SERVIDOR LOCAL');return}
  let e={};try{e=await api('/api/chaves')}catch(e2){e={}}
  c.append(st('GITHUB (BACKUP / ATUALIZAR / CLONAR PROJETOS)'),
    H('div',{class:'grade g2'},H('div',{class:'cx'},H('h4',{text:'STATUS'}),H('b',{text:(e.github.token?'TOKEN OK':'SEM TOKEN')+(e.github.repo?' \u00b7 '+e.github.repo:'')}))));
  const pw=inp('cx-pw','SUA SENHA DO JARVIS (obrigatória)',128,'password'),t=inp('cx-t','token GitHub (ghp_...)',255,'password'),r=inp('cx-r','repositório: usuario/repositorio',100);r.value=e.github.repo||'';
  const salva=async(corpo,ok)=>{if(!pw.value){aviso('DIGITE SUA SENHA DO JARVIS',3000,1);return}const x=await tentar(()=>api('/api/chaves',Object.assign({senha:pw.value},corpo)),()=>ok);pw.value=t.value=r.value='';if(x){aviso(ok);J.emit('chave')}}
  c.append(st('CONFIRME COM A SENHA'),H('div',{class:'lin'},pw),
    st('TROCAR O TOKEN E REPOSITÓRIO'),H('div',{class:'lin'},t,r),
    H('div',{class:'lin q'},bt('cxSalvarGh','SALVAR GITHUB',()=>salva(Object.assign(t.value?{github_token:t.value.trim()}:{},{github_repo:r.value.trim()}),'GITHUB SALVO'),'am'),
      bt('cxTestarGh','TESTAR CHAVE',()=>tentar(()=>api('/api/chaves/testar',{}),x=>'CHAVE FUNCIONANDO \u00b7 '+x.modelo))));
  c.append(st('PROJETOS CLONADOS'),H('div',{class:'cx ci',id:'cxProjs',text:'carregando...'}));
  try{const pr=await api('/api/projetos');const p=H('div',{class:'lin'});pr.forEach(x=>p.append(H('div',{class:'lbi'},H('div',{class:'lin'},H('b',{text:x.nome}),H('span',{class:'dim',text:x.git?' \u00b7 git':' \u00b7 sem git'})))));$('#cxProjs').replaceWith(p)}catch(ee){$('#cxProjs').textContent='✕ '+eTxt(ee)}
  c.append(nota('O token e o repositório vivem só no .env do servidor (permissão 600), nunca são mostrados de volta nem enviados ao navegador. Use um token com escopo repo. Para clonar um projeto: CÓDIGO > PROJETOS > CLONAR.')+'');
}

/* ---------- INSTAGRAM ---------- */
function tabInsta(c){
  const u=inp('cx-insta-u','usuário do Instagram',60),tk=inp('cx-insta-t','token de acesso (opcional)',120,'password');
  const salvo=mem.ler('cx_insta')||{};
  u.value=salvo.u||'';tk.value=salvo.t||'';
  c.append(st('INSTAGRAM'),
    H('div',{class:'sub',text:'USUÁRIO E TOKEN (GUARDADO SÓ NO APARELHO)'}),
    H('div',{class:'lin'},u),H('div',{class:'lin'},tk),
    H('div',{class:'lin q'},bt('cxSalvarInsta','SALVAR',()=>{mem.grava('cx_insta',{u:u.value.trim(),t:tk.value.trim()});aviso('INSTAGRAM SALVO \u00b7 USUÁRIO: '+(u.value.trim()||'—'),3000)},'am')),
    nota('O Instagram não tem API pública simples e aberta. A autenticação real (login, código, acesso aos dados) precisa ser feita por você no app ou navegador do Instagram. Aqui o Jarvis guarda apenas o usuário/token que você digitar, só no aparelho (localStorage), para mencionar em conversas. Nunca é enviado ao servidor.'));
}

/* ---------- SITES ---------- */
async function tabSites(c){
  if(!J.REAL){nota(c,'SITES PEDIRAM O SERVIDOR LOCAL');return}
  c.append(st('CRIAR E EDITAR SITES (HTML/CSS/JS)'));
  const lista=H('div',{class:'cx ci',id:'cxSitesLista',text:'carregando...'});
  const ed=H('div',{class:'cx',style:'display:none'},st('EDITAR SITE'),H('div',{class:'lin'},H('span',{text:'ARQUIVO:'}),H('b',{id:'cxSiteArq',text:'—'})),
    H('div',{class:'lin'},H('textarea',{id:'cxSiteTexto',style:'flex:1;width:100%;height:260px;font:11px ui-monospace;background:#0a0602;color:#e9e4d8;border:1px solid var(--am2);padding:6px',placeholder:'<!doctype html>...'})),
    H('div',{class:'lin q'},bt('cxSalvarSite','SALVAR',salvarSite,'am'),bt('cxPreviaSite','PRÉVIA',previaSite),bt('cxVoltarLista','VOLTAR',()=>{ed.style.display='none';lista.style.display='block';carregarSites()}),bt('cxApagarSite','APAGAR',apagarSite,'er')));
  c.append(lista,ed);
  async function carregarSites(){
    lista.textContent='carregando...';
    try{const r=await api('/api/projetos/arquivos?p=sites');const itens=(r.arquivos||[]).filter(x=>x.f.endsWith('.html'));lista.innerHTML='';
      if(!itens.length){lista.append(nota('NENHUM SITE AINDA'));return}
      itens.forEach(function(x){
        const b=bt("cxEd"+x.f.replace(/\W/g,"_"),"EDITAR",function(){abrirSite(x.f)},"am");
        const lnk=document.createElement("a");lnk.className="bt";lnk.href="/projetos/sites/"+encodeURIComponent(x.f);lnk.target="_blank";lnk.textContent="ABRIR";
        const d=H("div",{class:"lin"},H("b",{text:x.f}),H("span",{class:"dim",text:" \u00b7 "+x.b+" bytes"}),b,lnk);lista.append(d)
      });
    }catch(err){lista.textContent='✕ '+eTxt(err)}
  }
  async function abrirSite(f){try{const r=await api('/api/projetos/ler?p=sites&f='+encodeURIComponent(f));$('#cxSiteArq').textContent=f;$('#cxSiteTexto').value=r.conteudo||'';lista.style.display='none';ed.style.display='block'}catch(e2){aviso('✕ '+eTxt(e2),4000,1)}}
  async function salvarSite(){const f=$('#cxSiteArq').textContent;if(f==='—'){aviso('SELECIONE UM SITE',2500);return}const x=await tentar(()=>api('/api/projetos/gravar',{nome:'sites',f,conteudo:$('#cxSiteTexto').value}),()=>'SITE SALVO');if(x)aviso('SITE SALVO \u00b7 '+f)}
  function apagarSite(){const f=$('#cxSiteArq').textContent;if(f==='—'){aviso('SELECIONE UM SITE',2500);return}aviso('NÃO HÁ ROTA DE APAGAR \u00b7 use o servidor (dados/projetos/sites/) diretamente',4000,1)}
  function previaSite(){const f=$('#cxSiteArq').textContent;if(f==='—'){aviso('SELECIONE UM SITE',2500);return}window.open('/projetos/sites/'+encodeURIComponent(f),'_blank')}
  c.append(H('div',{class:'sub',text:'CRIAR NOVO SITE'}),
    H('div',{class:'lin'},inp('cxSiteNome','nome do site (ex.: meu-site/index.html)',120)),
    H('div',{class:'lin q'},bt('cxNovoSite','CRIAR SITE',async function(){
      let n=''
      try{
        n=$('#cxSiteNome').value.trim();if(!n){aviso('DIGITE O NOME',2500);return}
        await api('/api/projetos/novo',{nome:'sites'})
      }catch(e2){if((e2.codigo||'')!=='ja_existe'){aviso('✕ '+eTxt(e2),4000,1);return}}
      try{await api('/api/projetos/gravar',{nome:'sites',f:n,conteudo:'<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>'+n+'</title></head><body><h1>Site '+n+'</h1><p>Edite este arquivo em CONEXÕES > SITES.</p></body></html>'});aviso('SITE CRIADO \u00b7 '+n);carregarSites()}catch(e2){aviso('✕ '+eTxt(e2),4000,1)}
    }, 'am')),
    nota('Os sites ficam salvos em dados/projetos/sites/ no servidor. Prévia abre em nova aba. Use apenas para seus próprios sites.'));
  carregarSites();
}

/* ---------- BLOCKBENCH ---------- */
function tabBlockbench(c){
  const a1=document.createElement('a');a1.className='bt am';a1.href='https://blockbench.net';a1.target='_blank';a1.rel='noopener';a1.textContent='ABRIR BLOCKBENCH (site oficial)';
  const a2=document.createElement('a');a2.className='bt';a2.href='https://github.com/JannisX11/blockbench';a2.target='_blank';a2.rel='noopener';a2.textContent='CÓDIGO FONTE (GitHub)';
  c.append(st('BLOCKBENCH — MODELOS 3D PARA MINECRAFT BEDROCK'),
    nota('O Blockbench é um editor de modelos 3D (blocos, entidades, itens) para Minecraft Bedrock. Não roda dentro do Termux; você instala no PC ou no Android e exporta .java/.json/.geo.json.'),
    H('div',{class:'lin q'},a1,a2),
    st('INTEGRAÇÃO COM MINECRAFT'),
    nota('Use o painel MINECRAFT para enviar comandos ao servidor Bedrock (build/break por coordenados, farm, hunt). Os modelos feitos no Blockbench podem ser usados como entidades personalizadas no Bedrock via resource pack.'),
    H('div',{class:'lin q'},bt('cxMc','IR PARA MINECRAFT',function(){J.nav('mc')},'am')));
}

/* ---------- expõe ---------- */
J.conexoes={montar};
montar();
})();
