/* WhatsApp: conexão por código de pareamento (como bots tipo Takeshi), modo por contato, fila de aprovação e análise */
(function(){'use strict';const{$,$$,H,aviso,vib,api,eTxt}=JV,sec=$('#s-wpp'),{bt,inp,nota,sub,confirma,tentar}=JV;
sec.append(H('div',{class:'tit'},'WHATSAPP',H('span',{class:'esp'}),H('span',{id:'wBadge',class:'dim',text:'—'})));
const A=JV.abas(sec,[['con','CONEXÃO',tabCon],['ctt','CONTATOS',tabCtt],['fila','FILA',tabFila],['ajs','AJUSTES',tabAjs]]);
let E=null,sig='',tm=0;
const ESTADOS={parada:'PONTE PARADA',conectando:'CONECTANDO',aguardando_numero:'AGUARDANDO NÚMERO',pareando:'DIGITE O CÓDIGO NO CELULAR',conectado:'CONECTADO',reconectando:'RECONECTANDO',desconectado:'DESCONECTADO',erro:'ERRO'};
async function carrega(){E=await api('/api/wpp/estado');const p=E.ponte;$('#wBadge').textContent=(ESTADOS[p.estado]||p.estado)+(E.ligado?' · ATENDENDO':' · PAUSADO')+(E.fila.length?' · '+E.fila.length+' NA FILA':'');return E}
async function tabCon(c){if(!JV.REAL){nota(c,'SEM SERVIDOR · O WHATSAPP PRECISA DO ./start.sh');return}await carrega();const p=E.ponte;
  c.append(H('div',{class:'grade g3'},H('div',{class:'cx'},H('h4',{text:'PONTE'}),H('b',{text:ESTADOS[p.estado]||p.estado})),H('div',{class:'cx ci'},H('h4',{text:'NÚMERO'}),H('b',{text:p.numero||'—'})),
    H('div',{class:'cx'},H('h4',{text:'ATENDIMENTO'}),H('b',{text:E.ligado?'LIGADO':'PAUSADO'}))));
  if(!E.node)nota(c,'⚠ NODE NÃO ENCONTRADO · NO TERMUX: pkg install -y nodejs');else if(!E.modulos)nota(c,'⚠ FALTA INSTALAR A PONTE · NO TERMUX: cd ponte && npm install (1 vez, precisa de internet)');
  c.append(H('div',{class:'lin q'},bt(p.online?'PARAR PONTE':'INICIAR PONTE',async()=>{await tentar(()=>api(p.online?'/api/wpp/parar':'/api/wpp/iniciar',{}),()=>p.online?'PONTE PARADA':'PONTE INICIADA');setTimeout(()=>A.recarrega(),1500)},'am'),
    bt(E.ligado?'PAUSAR ATENDIMENTO (KILL SWITCH)':'LIGAR ATENDIMENTO',async()=>{await tentar(()=>api('/api/wpp/config',{ligado:!E.ligado}),()=>E.ligado?'ATENDIMENTO PAUSADO':'ATENDIMENTO LIGADO');A.recarrega()},E.ligado?'er':'ci')));
  if(p.online&&p.estado!=='conectado'){const n=inp('w-num','seu número com DDI e DDD (ex: 5511999990000)',20,'tel');
    c.append(H('div',{class:'lin'},n,bt('GERAR CÓDIGO',()=>tentar(()=>api('/api/wpp/parear',{numero:n.value}),()=>'PEDIDO ENVIADO · AGUARDE O CÓDIGO'),'am')));
    if(p.codigo)c.append(H('div',{class:'cx ci'},H('h4',{text:'CÓDIGO DE PAREAMENTO'}),H('b',{text:p.codigo}),H('span',{class:'nt',text:'No celular: WhatsApp › Aparelhos conectados › Conectar um aparelho › Conectar com número de telefone'})))}
  if(p.estado==='conectado'){const b=bt('DESCONECTAR ESTE APARELHO',()=>{});confirma(b,()=>tentar(()=>api('/api/wpp/desconectar',{}),()=>'DESCONECTANDO'));c.append(H('div',{class:'lin'},b))}
  nota(c,'Cada contato nasce DESLIGADO. Você escolhe por contato: RASCUNHO (você aprova antes de enviar) ou AUTO (responde sozinho, com limite por hora, e passa para rascunho em assunto sensível ou dúvida). Grupos são ignorados. Se você digitar no celular, o Jarvis se cala naquela conversa por 30 min.');
  nota(c,'⚠ A ponte usa uma biblioteca NÃO oficial (Baileys). Automatizar o WhatsApp viola os termos do serviço e o número pode ser banido. As mensagens dos contatos são enviadas à Groq para gerar a resposta.')}
async function tabCtt(c){if(!JV.REAL){nota(c,'SEM SERVIDOR');return}await carrega();if(!E.contatos.length)nota(c,'NENHUM CONTATO AINDA · QUANDO ALGUÉM TE ESCREVER COM A PONTE ATIVA, APARECE AQUI (DESLIGADO)');
  const res=H('pre',{class:'saida',hidden:'',style:'flex:none;max-height:90px'});
  E.contatos.forEach(k=>{const nome=(k.nome||k.jid.split('@')[0]).slice(0,22),modos=['off','rascunho','auto'];
    c.append(H('div',{class:'lin'},H('span',{class:k.modo==='auto'?'az':'',text:nome+(k.pausa_ate>Date.now()/1000?' · HUMANO ATIVO':'')+(k.analise&&k.analise.analise?' · '+k.analise.analise.slice(0,40):'')}),
      ...modos.map(m=>H('button',{class:'bt mini',type:'button','aria-pressed':String(k.modo===m),text:m.toUpperCase(),onclick:async()=>{vib();await tentar(()=>api('/api/wpp/contato',{jid:k.jid,modo:m}),()=>nome+': '+m.toUpperCase());A.recarrega()}})),
      bt('ANALISAR',async()=>{res.hidden=false;res.textContent='analisando…';try{const r=await api('/api/wpp/analisar',{jid:k.jid});res.textContent='RESUMO: '+r.resumo+'\nTOM: '+r.tom_do_contato+'\nINTENÇÃO: '+r.intencao+'\nRISCOS: '+r.riscos+'\nPRÓXIMO PASSO: '+r.proximo_passo+'\nSUGESTÃO: '+r.sugestao}catch(e){res.textContent='✕ '+eTxt(e)}}),
      (()=>{const b=bt('✕',()=>{});confirma(b,()=>tentar(()=>api('/api/wpp/apagar',{jid:k.jid}),()=>'CONTATO E HISTÓRICO APAGADOS').then(()=>A.recarrega()));return b})()))});c.append(res)}
async function tabFila(c){if(!JV.REAL){nota(c,'SEM SERVIDOR');return}await carrega();if(!E.fila.length)nota(c,'NADA PARA APROVAR');
  E.fila.forEach(f=>{const t=inp('f-'+f.id,'resposta',600);t.value=f.rascunho;c.append(H('div',{class:'cx'},H('h4',{text:(f.nome||f.jid.split('@')[0])+' · '+({sensivel:'ASSUNTO SENSÍVEL',humano:'IA PEDIU HUMANO',baixa_confianca:'BAIXA CONFIANÇA',modo:'MODO RASCUNHO'})[f.motivo]}),H('div',{class:'br',text:'« '+f.entrada}),H('div',{class:'nt',text:'análise: '+f.analise+' · próximo: '+f.proximo}),
    H('div',{class:'lin'},t,bt('ENVIAR',async()=>{await tentar(()=>api('/api/wpp/aprovar',{id:f.id,texto:t.value}),()=>'ENFILEIRADO PARA ENVIO');A.recarrega()},'am'),bt('DESCARTAR',async()=>{await tentar(()=>api('/api/wpp/rejeitar',{id:f.id}),()=>'DESCARTADO');A.recarrega()}))))})}
async function tabAjs(c){if(!JV.REAL){nota(c,'SEM SERVIDOR');return}await carrega();const p=H('textarea',{id:'w-pers',rows:5,maxlength:600,placeholder:'Como você fala e o que o Jarvis deve fazer. Ex: Sou o Vitor, informal, respondo curto. Trabalho com X. Não marco horários sem confirmar comigo.'});p.value=E.persona;
  const l=inp('w-lim','mensagens automáticas por hora, por contato',3,'number');l.value=E.limite_hora;
  c.append(H('div',{class:'sub',text:'PERSONA (O QUE O JARVIS SABE SOBRE COMO VOCÊ FALA)'}),p,H('div',{class:'sub',text:'LIMITE AUTOMÁTICO POR HORA (1–30)'}),H('div',{class:'lin'},l),bt('SALVAR',()=>tentar(()=>api('/api/wpp/config',{persona:p.value,limite_hora:+l.value||6}),()=>'SALVO'),'am'),
    H('p',{class:'nt',text:'O Jarvis também aprende seu estilo pelas mensagens que VOCÊ escreve nas conversas monitoradas. Memórias gerais suas NÃO são usadas nas respostas a terceiros.'}))}
JV.secao('wpp',{on(){A.troca(A.atual()||'con');clearInterval(tm);tm=setInterval(async()=>{if(JV.atual!=='wpp'||JV.travado)return;if(document.activeElement&&A.corpo.contains(document.activeElement))return;if(!JV.REAL)return;
  try{const e=await api('/api/wpp/estado');const s=JSON.stringify([e.ponte.estado,e.ponte.codigo,e.ponte.online,e.fila.map(f=>f.id),e.ligado,e.contatos.length]);if(s!==sig){sig=s;A.recarrega()}}catch(x){}},3000)},off(){clearInterval(tm)}});
})();
