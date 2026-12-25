/* Painel Minecraft Bedrock + modulo azariel-mine.
   O Bedrock 1.26.71 (protocolo 2259) nao e suportado pelo bedrock-protocol ainda.
   O painel mostra o estado do modulo azariel-mine e gera comandos prontos para o chat do jogo. */
(function(){'use strict';
const{$,H,aviso,vib,api,eTxt,mem}=JV,sec=$('#s-mc');
const st={conectado:false};

sec.append(H('div',{class:'tit'},'MINECRAFT BEDROCK',H('span',{class:'esp'}),H('span',{class:'dim',id:'mcSt',text:'DESCONECTADO'}),H('span',{class:'dim',id:'mcProto',text:'protocolo 2259 sem suporte'})));

/* ---- painel do Azariel Mine (módulo azariel-mine) ---- */
const azPanel=H('div',{class:'cx fcol'},
  H('div',{class:'nt',id:'azVida',text:'VIDA: —'}),
  H('div',{class:'nt',id:'azFome',text:'FOME: —'}),
  H('div',{class:'nt',id:'azPos',text:'POS: —'}),
  H('div',{class:'nt',id:'azFila',text:'FILA: 0'}),
  H('div',{class:'nt',id:'azAtual',text:'ATUAL: —'}),
  H('button',{id:'azPara',class:'bt am',type:'button',text:'⏹ PARAR TUDO',disabled:true}) );
sec.append(azPanel);

/* ---- campos ---- */

/* ---- campos ---- */
const num=(id,label,valor,min)=>H('div',{class:'cx'},H('label',{text:label}),H('input',{id,type:'number',value:String(valor),min:String(min||-256),max:'256',style:'width:72px'}));
const txt=(id,label,valor)=>H('div',{class:'cx'},H('label',{text:label}),H('input',{id,type:'text',value:valor||'',style:'width:120px'}));

const painel=H('div',{class:'grade g4'},
  num('mcX','X',0,-300),num('mcY','Y',64,-300),num('mcZ','Z',0,-300),
  txt('mcBloco','BLOCO','stone'),
  H('div',{class:'cx fcol'},
    H('button',{id:'mcCon',class:'bt am',type:'button',text:'CONECTAR'}),
    H('button',{id:'mcDes',class:'bt',type:'button',text:'DESCONECTAR',disabled:true}) ),
  H('div',{class:'cx fcol'},
    H('button',{id:'mcBld',class:'bt',type:'button',text:'CONSTRUIR',disabled:true}),
    H('button',{id:'mcQue',class:'bt am',type:'button',text:'QUEBRAR',disabled:true}) ),
  H('div',{class:'cx fcol'},
    H('button',{id:'mcDesf',class:'bt',type:'button',text:'DESFAZER ÚLTIMO',disabled:true}),
    H('button',{id:'mcPar',class:'bt am',type:'button',text:'PARAR FILA',disabled:true}) ),
  H('div',{class:'cx fcol'},
    H('label',{text:'CONFIRMA QUEBRA'}),
    H('input',{id:'mcConf',type:'checkbox'}) ),
  H('div',{class:'cx fcol'},
    H('button',{id:'mcLim',class:'bt',type:'button',text:'LIMPAR FILA',disabled:true}) )
);

/* ---- imagem para construcao (etapa 4) ---- */
const imgInp=H('input',{type:'file',accept:'image/*',id:'mcImg',style:'display:none'});
const btnImg=H('button',{id:'mcImgBtn',class:'bt',type:'button',text:'IMAGEM → CONSTRUIR',disabled:true});
const lblImg=H('label',{class:'dim',id:'mcImgLbl',text:'Nenhuma imagem'});
imgInp.onchange=()=>{const f=imgInp.files[0];if(f){lblImg.textContent=f.name+' ('+(Math.round(f.size/1024))+'KB)';btnImg.disabled=!st.conectado;}};
btnImg.onclick=()=>{const f=imgInp.files[0];if(!f){aviso('SELECIONE UMA IMAGEM PRIMEIRO',2500,1);return}const r=new FileReader();r.onload=async()=>{const b64=r.result.split(',')[1];vib();try{const resp=await api('/api/mc/imagem',{imagem:b64,x:+v('#mcX')||0,y:+v('#mcY')||0,z:+v('#mcZ')||0,bloco:v('#mcBloco')||'stone'});escreve('▲ IMAGEM: '+resp.blocos+' blocos · '+resp.descricao);aviso('IMAGEM CONSTRUIDA · '+resp.blocos+' blocos')}catch(e){escreve('✕ IMAGEM: '+JV.eTxt(e));aviso(JV.eTxt(e),4000,1)}};r.onerror=()=>{aviso('✕ ERRO AO LER IMAGEM',3000,1)};r.readAsDataURL(f)};

/* ---- farm (etapa 6) ---- */
const farmSel=H('select',{id:'mcFarm',style:'width:140px'});
['plantar_trigo','colher','agua','limpar_area'].forEach(t=>{const o=H('option',{value:t,text:{plantar_trigo:'PLANTAR TRIGO',colher:'COLHER',agua:'AGUA',limpar_area:'LIMPAR AREA'}[t]});farmSel.append(o)});
const btnFarm=H('button',{id:'mcFarmBtn',class:'bt am',type:'button',text:'EXECUTAR FARM',disabled:true});
btnFarm.onclick=()=>{vib();acao('farm',{tipo:farmSel.value,x:+v('#mcX')||0,y:+v('#mcY')||0,z:+v('#mcZ')||0,raio:8})};

/* ---- personalidade (etapa 5) ---- */
const persSel=H('select',{id:'mcPers',style:'width:120px'});
['jarvis','azariel'].forEach(n=>{const o=H('option',{value:n,text:n.toUpperCase()});persSel.append(o)});
const persTxt=H('textarea',{id:'mcPersTxt',placeholder:'personalidade...',style:'width:100%;height:60px'});
const btnPers=H('button',{id:'mcPersBtn',class:'bt',type:'button',text:'SALVAR PERSONALIDADE',disabled:true});
btnPers.onclick=async()=>{vib();try{const r=await api('/api/mc/personalidade',{nome:persSel.value,texto:persTxt.value.trim()});escreve('▲ PERSONALIDADE '+r.nome+': '+r.texto);aviso('PERSONALIDADE SALVA') }catch(e){escreve('✕ PERSONALIDADE: '+JV.eTxt(e));aviso(JV.eTxt(e),4000,1)}};

/* carregar personalidades salvas */
(async()=>{try{const r=await api('/api/mc/personalidade',{},'GET');persTxt.value=r.azariel||'';persSel.value='azariel';btnPers.disabled=!st.conectado}catch(e){}})();

sec.append(painel,
  H('div',{class:'lin'},imgInp,lblImg,btnImg,farmSel,btnFarm),
  H('div',{class:'lin'},H('label',{text:'PERSONALIDADE'}),persSel,persTxt,btnPers),
  H('div',{class:'lin'},H('label',{class:'dim',text:'Área máxima por operação: 32×32×32 (blocos grandes são divididos automaticamente) · Bedrock precisa do addon Script API em ws://127.0.0.1:8766'}) ),
  H('pre',{id:'mcLog',class:'saida',text:'Aguardando conexão...\nO Bedrock precisa do addon Script API conectando em ws://127.0.0.1:8766\n'}));

/* ---- helpers ---- */
const v=(id)=>{const e=$(id);return e?e.value:''};
const coord=()=>({x:+v('#mcX')||0,y:+v('#mcY')||0,z:+v('#mcZ')||0});
const bloco=()=>v('#mcBloco')||'stone';
const escreve=(t)=>{const l=$('#mcLog');l.textContent+=t+'\n';l.scrollTop=l.scrollHeight};
const stConectado=(c)=>{st.conectado=c;$('#mcSt').textContent=c?'CONECTADO · ws 127.0.0.1:8766':'DESCONECTADO';$('#mcSt').className=c?'av':'dim';
  $('#mcCon').disabled=c;$('#mcDes').disabled=!c;$('#mcBld').disabled=!c;$('#mcQue').disabled=!c;$('#mcDesf').disabled=!c;$('#mcPar').disabled=!c;$('#mcLim').disabled=!c;$('#mcConf').disabled=!c;btnImg.disabled=!c;btnFarm.disabled=!c;btnPers.disabled=!c;$('#azPara').disabled=!c;
  $('#mcProto').textContent=c?'protocolo 2259 · conectado':'protocolo 2259 - sem suporte';
  $('#azVida').textContent=c?'VIDA: 20/20':'VIDA: —';
  $('#azFome').textContent=c?'FOME: 20/20':'FOME: —';
  $('#azPos').textContent=c?'POS: 0, 64, 0':'POS: —';
  $('#azFila').textContent='FILA: 0'};

/* ---- API ---- */
const acao=async(tipo,dados)=>{
  vib();
  try{const r=await api('/api/mc/acao',{acao:tipo,...dados});escreve('▲ '+tipo+': '+(r.msg||JSON.stringify(r)));return r}catch(e){escreve('✕ '+tipo+': '+JV.eTxt(e));aviso(JV.eTxt(e),4000,1);return null}};
$('#mcCon').onclick=async()=>{stConectado(true);try{const r=await api('/api/mc/conectar',{});escreve('▲ CONECTAR: '+r.msg);stConectado(r.ok)}catch(e){escreve('✕ CONECTAR: '+JV.eTxt(e));stConectado(false)}};
$('#mcDes').onclick=async()=>{try{const r=await api('/api/mc/desconectar',{});escreve('▲ '+r.msg);stConectado(false)}catch(e){escreve('✕ DESCONECTAR: '+JV.eTxt(e))}};
$('#mcBld').onclick=()=>acao('construir',{...coord(),bloco:bloco(),confirmar:false});
$('#mcQue').onclick=async()=>{if(!$('#mcConf').checked){aviso('MARQUE "CONFIRMA QUEBRA" ANTES DE QUEBRAR',2500,1);return}acao('quebrar',{...coord(),bloco:bloco(),confirmar:true});$('#mcConf').checked=false};
$('#mcDesf').onclick=()=>acao('desfazer',{});
$('#mcPar').onclick=()=>acao('pausar',{});
$('#mcLim').onclick=()=>acao('limpar',{});
$('#azPara').onclick=()=>{acao('parar',{});$('#azFila').textContent='FILA: 0';$('#azAtual').textContent='ATUAL: —'};

/* ---- estado periodico ---- */
const atualizaEstado=async()=>{
  if(!JV.REAL)return;
  try{const r=await api('/api/mc/estado',{},'GET');stConectado(!!r.conectado);if(r.fila!=null)st.fila=r.fila;if(r.area!=null)st.area=r.area;escreve('[estado] conectado='+r.conectado+' fila='+r.fila)}catch(e){/* sem servidor MC ainda */}
};
setInterval(atualizaEstado,3000);

JV.secao('mc',{on(){atualizaEstado()},off(){}});
})();
