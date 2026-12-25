/* FASE 7 · Mais ferramentas + FASE 9 · Cartão de memória SD.
   Clima (wttr.in, sem chave), busca (DuckDuckGo, sem chave),
   gerenciador de arquivos, CPU/memória, lembretes, cartão SD via Termux:API. */
(function(){'use strict';const J=window.JV;if(!J)return;
const{$,H,aviso,vib,api,eTxt,mem}=JV;
SEC=J.SEC;if(!SEC.some(s=>s[0]==='ferrx'))SEC.push(['ferrx','FERRAMENTAS+']);

const btn=H('button',{type:'button','data-id':'ferrx',onclick:function(){J.vib();J.nav('ferrx')}},H('i',{text:pad(SEC.length-1)}),'FERR+');
const rail=$('#rail');if(rail)rail.append(btn);

function pad(n){return String(n).padStart(2,'0');}

/* ---------- montar seção ---------- */
const sec=H('section',{class:'sec',id:'s-ferrx'});
sec.append(H('div',{class:'tit'},'FERRAMENTAS + CARTÃO SD',H('span',{class:'esp'}),H('span',{class:'dim',id:'frxSt',text:'—'})));

/* ---- CLIMA ---- */
const climaBox=H('div',{class:'cx'},H('div',{class:'sub',text:'CLIMA (wttr.in · sem chave)'}),
  H('div',{class:'lin'},H('input',{id:'frxCidade',type:'text',placeholder:'cidade (ex: João Pessoa, PB)',style:'flex:1'}),
    H('button',{id:'frxClimaBtn',class:'bt am',type:'button',text:'CLIMA','am'})),
  H('pre',{id:'frxClimaRes',class:'saida',text:'',style:'flex:none;max-height:70px;margin-top:4px'}));
sec.append(climaBox);

/* ---- BUSCA ---- */
const buscaBox=H('div',{class:'cx'},H('div',{class:'sub',text:'BUSCA (DuckDuckGo · sem chave)'}),
  H('div',{class:'lin'},H('input',{id:'frxBusca',type:'text',placeholder='o que procurar?',style:'flex:1'}),
    H('button',{id:'frxBuscaBtn',class:'bt',type:'button',text:'BUSCAR'})),
  H('pre',{id:'frxBuscaRes',class:'saida',text:'',style:'flex:none;max-height:120px;margin-top:4px'}));
sec.append(buscaBox);

/* ---- ARQUIVOS ---- */
const arqBox=H('div',{class:'cx'},H('div',{class:'sub',text:'ARQUIVOS (dados / projetos / modulos)'}),
  H('div',{class:'lin q'},
    H('button',{id:'frxArqDados',class:'bt mini',type:'button',text:'DADOS'}),
    H('button',{id:'frxArqProj',class:'bt mini',type:'button',text:'PROJETOS'}),
    H('button',{id:'frxArqMod',class:'bt mini',type:'button',text:'MODULOS'})),
  H('pre',{id:'frxArqRes',class:'saida',text:'',style:'flex:none;max-height:120px;margin-top:4px'}));
sec.append(arqBox);

/* ---- SISTEMA ---- */
const sisBox=H('div',{class:'cx'},H('div',{class:'sub',text:'CPU / MEMÓRIA / TEMPERATURA'}),
  H('button',{id:'frxSisBtn',class:'bt',type:'button',text:'LER SISTEMA'}),
  H('pre',{id:'frxSisRes',class:'saida',text:'',style:'flex:none;max-height:80px;margin-top:4px'}));
sec.append(sisBox);

/* ---- LEMBRETES ---- */
const lemBox=H('div',{class:'cx'},H('div',{class:'sub',text:'LEMBRETES'}),
  H('div',{class:'lin'},H('input',{id:'frxLemTexto',type:'text',placeholder:'texto do lembrete',style:'flex:1'}),
    H('input',{id:'frxLemQuando',type:'text',placeholder='quando (ex: 15h)',style:'width:90px'}),
    H('button',{id:'frxLemAdd',class:'bt am',type:'button',text:'ADD','am'})),
  H('div',{id:'frxLemLista',style:'flex:1;overflow:auto;max-height:120px;display:flex;flex-direction:column;gap:3px;margin-top:4px'}));
sec.append(lemBox);

/* ---- CARTÃO SD (FASE 9) ---- */
const sdBox=H('div',{class:'cx'},H('div',{class:'sub',text:'CARTÃO SD (termux-setup-storage)'}),
  H('div',{class:'lin q'},
    H('button',{id:'frxSdSetup',class:'bt',type:'button',text:'CONFIGURAR SD'}),
    H('button',{id:'frxSdList',class:'bt',type:'button',text:'LISTAR SD'})),
  H('pre',{id:'frxSdRes',class:'saida',text:'',style:'flex:none;max-height:80px;margin-top:4px'}));
sec.append(sdBox);

document.getElementById('main').appendChild(sec);

/* ---------- helpers ---------- */
const $f=(id)=>$('#'+id);
const escrever=(id,t)=>{const e=$f(id);if(e){e.textContent=t;e.scrollTop=e.scrollHeight;}};
const mostrarErro=(id,e)=>{escrever(id,'✕ '+(eTxt?eTxt(e):String(e)));};

/* ---------- CLIMA ---------- */
$f('frxClimaBtn').onclick=async()=>{
  vib();const cidade=$f('frxCidade').value.trim();if(!cidade){aviso('DIGITE A CIDADE',2500);return}
  try{$f('frxClimaBtn').disabled=true;escrever('frxClimaRes','consultando clima...');const r=await api('/api/ferramentas/clima',{cidade:cidade});
    escrever('frxClimaRes',r.cidade+' · '+r.temperatura+' (sensação '+r.sensacao+') · '+r.descricao+' · umidade '+r.umidade+' · vento '+r.vento);}catch(e){mostrarErro('frxClimaRes',e)}finally{$f('frxClimaBtn').disabled=false;}
};

/* ---------- BUSCA ---------- */
$f('frxBuscaBtn').onclick=async()=>{
  vib();const termo=$f('frxBusca').value.trim();if(!termo){aviso('DIGITE O TERMO',2500);return}
  try{$f('frxBuscaBtn').disabled=true;escrever('frxBuscaRes','buscando...');const r=await api('/api/ferramentas/busca',{termo:termo});
    let txt='Resultados para "'+r.termo+'":\n\n';r.resultados.forEach((x,i)=>{txt+=(i+1)+'. '+x.titulo+'\n   '+x.link+'\n\n'});
    escrever('frxBuscaRes',txt||'sem resultados');}catch(e){mostrarErro('frxBuscaRes',e)}finally{$f('frxBuscaBtn').disabled=false;}
};

/* ---------- ARQUIVOS ---------- */
const listarArq=(caminho)=>async()=>{
  vib();try{escrever('frxArqRes','listando '+caminho+'...');const r=await api('/api/ferramentas/arquivos',{caminho:caminho});
    let txt='📁 '+r.caminho+'\n\n';r.itens.forEach(it=>{txt+=(it.dir?'📂 ':'📄 ')+it.nome+' '+(it.dir?'':(it.tamanho/1024).toFixed(1)+'KB')+' · '+it.modificado+'\n'});
    escrever('frxArqRes',txt||'vazio');}catch(e){mostrarErro('frxArqRes',e)};
};
$f('frxArqDados').onclick=listarArq('dados');
$f('frxArqProj').onclick=listarArq('projetos');
$f('frxArqMod').onclick=listarArq('publico/modulos');

/* ---------- SISTEMA ---------- */
$f('frxSisBtn').onclick=async()=>{
  vib();try{escrever('frxSisRes','lendo sistema...');const r=await api('/api/ferramentas/sistema');
    let txt='Carga (1,5,15 min): '+r.carga.join(', ')+'\n';
    if(r.mem_total_kb)txt+='Memória: '+(r.mem_disp_kb/1024/1024).toFixed(1)+' GB livre de '+(r.mem_total_kb/1024/1024).toFixed(1)+' GB\n';
    if(r.swap_total_kb)txt+='Swap: '+(r.swap_livre_kb/1024/1024).toFixed(1)+' GB livre de '+(r.swap_total_kb/1024/1024).toFixed(1)+' GB\n';
    if(r.temperatura_c!=null)txt+='Temperatura: '+r.temperatura_c+' °C\n';
    escrever('frxSisRes',txt);}catch(e){mostrarErro('frxSisRes',e);}
};

/* ---------- LEMBRETES ---------- */
let lemAtual=[];
const renderLem=()=>{
  const l=$f('frxLemLista');l.innerHTML='';
  lemAtual.forEach(it=>{const d=H('div',{class:'cx'},H('span',{text:(it.feito?'✔ ':'○ ')+it.texto+(it.quando?' · '+it.quando:''),style:'flex:1'}),
    it.feito?H('button',{class:'bt er mini',type:'button',text:'APAGAR',onclick:async()=>{vib();try{await api('/api/ferramentas/lembrete',{acao:'apagar',id:it.id});carregarLem()}catch(e){mostrarErro('frxLemLista',e)}}}):H('button',{class:'bt ci mini',type:'button',text:'FEITO',onclick:async()=>{vib();try{await api('/api/ferramentas/lembrete',{acao:'feito',id:it.id});carregarLem()}catch(e){mostrarErro('frxLemLista',e)}}}));
    l.append(d);});
};
const carregarLem=async()=>{try{const r=await api('/api/ferramentas/lembrete',{acao:'listar'});lemAtual=r.lembretes||[];renderLem()}catch(e){/* silencioso na lista */}};
$f('frxLemAdd').onclick=async()=>{
  vib();const texto=$f('frxLemTexto').value.trim();const quando=$f('frxLemQuando').value.trim();if(!texto){aviso('DIGITE O TEXTO',2500);return}
  try{await api('/api/ferramentas/lembrete',{acao:'criar',texto,quando});$f('frxLemTexto').value='';$f('frxLemQuando').value='';carregarLem();aviso('LEMBRETE SALVO')}catch(e){mostrarErro('frxLemLista',e);}
};
carregarLem();

/* ---------- CARTÃO SD (FASE 9) ---------- */
$f('frxSdSetup').onclick=async()=>{
  vib();try{escrever('frxSdRes','configurando cartão SD (termux-setup-storage)...');const r=await api('/api/termux',{acao:'setup-storage'});escrever('frxSdRes',JSON.stringify(r));aviso('SD CONFIGURADO')}catch(e){mostrarErro('frxSdRes',e);}
};
$f('frxSdList').onclick=async()=>{
  vib();try{escrever('frxSdRes','listando armazenamento compartilhado...');const r=await api('/api/termux',{acao:'listar-storage'});escrever('frxSdRes',JSON.stringify(r,null,2))}catch(e){mostrarErro('frxSdRes',e);}
};

/* ---------- navegação ---------- */
J.secao('ferrx',{on(){sec.style.display='flex';},off(){sec.style.display='none';}});
sec.style.display='none';

})();
