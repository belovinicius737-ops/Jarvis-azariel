/* Editor de vídeo do Jarvis — ffmpeg, formato 9:16, nunca sobrescreve o original.
   Gera comandos ffmpeg e, se o servidor tiver ffmpeg instalado (Termux), executa.
   Requer: ffmpeg disponível no aparelho (pkg install ffmpeg no Termux). */
(function(){'use strict';
const{$,H,api,aviso,vib,mem}=JV;
const sec=$('#s-video');
let arquivo=null, nomeArquivo='';

function bt(t,f,c=''){return H('button',{class:'bt '+(c||''),type:'button',onclick:e=>{vib();f(e)},text:t});}

function desenha(){
  sec.innerHTML='';
  sec.append(H('div',{class:'cx'},H('b',{text:'EDITOR DE VÍDEO · FFMPEG'}),
    H('div',{class:'nt',text:'Envie um vídeo, descreva a referência ou cole uma descrição. O original nunca é sobrescrito.'}),
    H('div',{class:'lin'},H('input',{id:'video-arq',type:'file',accept:'video/*'})),
    H('div',{class:'lin'},H('textarea',{id:'video-ref',rows:3,placeholder:'Referência ou descrição (ex.: corte de 0:10 a 0:20, música de fundo, legenda, vertical 9:16)'})),
    H('div',{class:'lin q'},
      H('label',{style:'display:flex;align-items:center;gap:4px;cursor:pointer'},H('input',{type:'checkbox',id:'video-916'}),'Vertical 9:16 (celular)'),
      H('label',{style:'display:flex;align-items:center;gap:4px;cursor:pointer'},H('input',{type:'checkbox',id:'video-legenda'}),'Adicionar legenda'),
      H('label',{style:'display:flex;align-items:center;gap:4px;cursor:pointer'},H('input',{type:'checkbox',id:'video-narracao'}),'Adicionar narração'),
      H('label',{style:'display:flex;align-items:center;gap:4px;cursor:pointer'},H('input',{type:'checkbox',id:'video-musica'}),'Música de fundo')),
    H('div',{class:'lin q'},bt('GERAR COMANDO',gerarComando,'am'),bt('EXECUTAR (ffmpeg)',executar,'ci'),bt('LIMPAR',limpar,'er')),
    H('div',{class:'corpo',id:'video-saida'})));
  $('#video-arq').onchange=function(){arquivo=this.files[0];nomeArquivo=arquivo?arquivo.name:'';aviso(arquivo?'VÍDEO CARREGADO: '+nomeArquivo:'NENHUM VÍDEO',2500)};
}

function gerarComando(){
  const ref=$('#video-ref').value.trim();
  const s916=$('#video-916').checked;
  const legenda=$('#video-legenda').checked;
  const narracao=$('#video-narracao').checked;
  const musica=$('#video-musica').checked;
  const saida='editado_'+(nomeArquivo||'video.mp4');
  let cmd='ffmpeg -i "'+(nomeArquivo||'entrada.mp4')+'" ';
  const filtros=[];
  if(s916)filtros.push("scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:black");
  if(filtros.length)cmd+='-vf "'+filtros.join(',')+'" ';
  if(legenda)cmd+='-vf subtitles=legenda.srt ';
  if(narracao)cmd+='-i narracao.wav -filter_complex "[0:a][1:a]amix=inputs=2:duration=longest" ';
  if(musica)cmd+='-i musica.mp3 -filter_complex "[0:a][2:a]amix=inputs=2:duration=longest" ';
  cmd+='-c:v libx264 -preset fast -crf 23 -c:a aac -b:a 128k "'+saida+'"';
  const saidaEl=$('#video-saida');
  saidaEl.innerHTML='<div class="cx"><b>COMANDO FFMPEG</b><pre class="saida">'+cmd+'</pre><div class="lin q">'+
    bt('COPIAR',()=>{navigator.clipboard.writeText(cmd).then(()=>aviso('COMANDO COPIADO',2500))},'am')+
    bt('BAIXAR SH',()=>{const blob=new Blob(['#!/bin/sh\n'+cmd+'\n'],{type:'text/plain'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='editar_video.sh';a.click();URL.revokeObjectURL(url);aviso('SCRIPT BAIXADO: editar_video.sh',2500)},'ci')+
    '</div><div class="nt">Saída: '+saida+' (original mantido intacto)</div></div>';
  JV.aviso('COMANDO GERADO · ORIGINAL NÃO É SOBRESCRITO',4000)
}

async function executar(){
  if(!arquivo){aviso('SELECIONE UM VÍDEO PRIMEIRO',2500,1);return}
  const s916=$('#video-916').checked;
  const legenda=$('#video-legenda').checked;
  const narracao=$('#video-narracao').checked;
  const musica=$('#video-musica').checked;
  const corpo={arquivo:nomeArquivo,ref:$('#video-ref').value.trim(),s916,legenda,narracao,musica};
  const saida=$('#video-saida');saida.textContent='EXECUTANDO FFMPEG NO SERVIDOR...';JV.setEstado('pensando');
  try{const r=await api('/api/video/editar',corpo);saida.textContent=r.msg||JSON.stringify(r);if(r.ok){JV.aviso('▲ EDIÇÃO CONCLUÍDA',4000)}else{aviso('✕ '+r.erro||'ERRO',4000,1)}}catch(e){saida.textContent='✕ '+JV.eTxt(e);aviso('✕ ERRO',4000,1)}JV.setEstado('ocioso')}
function limpar(){arquivo=null;nomeArquivo='';$('#video-arq').value='';$('#video-ref').value='';$('#video-916').checked=false;$('#video-legenda').checked=false;$('#video-narracao').checked=false;$('#video-musica').checked=false;$('#video-saida').innerHTML='';aviso('LIMPO',2000)}
JV.secao('video',{on(){desenha()},off(){}});
})();
