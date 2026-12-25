/* Aba Claude Code dentro do Jarvis — protegida por senha fcc-claude.
   Permite perguntar, editar e executar via servidor local. */
(function(){'use strict';
const{$,H,api,aviso,vib,mem}=JV;
const SENHA='fcc-claude';
const sec=$('#s-claude');
let desbloqueado=false;

function desenhaBloqueado(){
  sec.innerHTML='';
  sec.append(H('div',{class:'cx'},H('b',{text:'CLAUDE CODE · ACESSO RESTRITO'}),
    H('div',{class:'nt',text:'Digite a senha para desbloquear a aba de perguntas, edição e execução.'}),
    H('div',{class:'lin q'},H('input',{id:'claude-senha',type:'password',placeholder:'senha fcc-claude'}),
      bt('DESBLOQUEAR',desbloquear,'am'))));
}
function bt(t,f,c=''){return H('button',{class:'bt '+(c||''),type:'button',onclick:e=>{vib();f(e)},text:t});}
function desbloquear(){
  const v=$('#claude-senha').value;
  if(v===SENHA){desbloqueado=true;mem.grava('jv_claude_ok',true);desenhaLiberado();JV.aviso('▲ CLAUDE CODE DESBLOQUEADO',3000)}
  else{aviso('✕ SENHA INCORRETA',2500,1)}}
function desenhaLiberado(){
  sec.innerHTML='';
  sec.append(H('div',{class:'cx'},H('b',{text:'CLAUDE CODE'}),
    H('div',{class:'nt',text:'Pergunte, edite e execute comandos via servidor local (./start.sh).'},
    H('div',{class:'lin q'},bt('TRAVAR',()=>{desbloqueado=false;mem.grava('jv_claude_ok',false);desenhaBloqueado()},'er')))));
  const pergunta=H('textarea',{id:'claude-pergunta',rows:4,placeholder:'Pergunte ao Claude Code... (ex.: melhore o arquivo server.py)'});
  const resposta=H('div',{class:'corpo',id:'claude-resposta'});
  sec.append(H('div',{class:'lin'},pergunta),H('div',{class:'lin q'},bt('PERGUNTAR',()=>enviar(pergunta.value),'am')),resposta);
  if(mem.ler('jv_claude_ultima')){$('#claude-resposta').textContent=mem.ler('jv_claude_ultima')}}
async function enviar(txt){
  if(!txt.trim()){aviso('DIGITE UMA PERGUNTA',2500,1);return}
  const r=$('#claude-resposta');r.textContent='PROCESSANDO...';JV.setEstado('pensando');
  try{const resp=await api('/api/chat',{mensagem:txt,persona:'jarvis'});r.textContent=resp.resposta||JSON.stringify(resp);mem.grava('jv_claude_ultima',r.textContent);JV.aviso('▲ RESPOSTA PRONTA',3000)}catch(e){r.textContent='✕ '+JV.eTxt(e);aviso('✕ ERRO',4000,1)}JV.setEstado('ocioso')}
JV.secao('claude',{on(){if(!desbloqueado&&!mem.ler('jv_claude_ok'))desenhaBloqueado();else{desbloqueado=true;desenhaLiberado()}},off(){}});
})();
