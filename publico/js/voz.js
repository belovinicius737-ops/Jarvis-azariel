/* Voz: fala (speechSynthesis) e escuta (SpeechRecognition). Offline só se o aparelho tiver pacote de voz instalado.
   Vozes separadas por persona: JARVIS (calmo, elegante) e AZARIEL (grave, lento, solene). */
(function(){'use strict';const{$,mem,aviso}=JV;
const VZ=JV.VZ={on:false,rec:null,ouvindo:false,falando:false,soFala:mem.ler('jv_sofala',false),sem:0};
const NATFALA=()=>!!(window.JarvisAndroid&&typeof window.JarvisAndroid.falar==='function');
const NAT=()=>!!(window.JarvisAndroid&&typeof window.JarvisAndroid.ouvir==='function');
const SR=window.SpeechRecognition||window.webkitSpeechRecognition,TTS='speechSynthesis' in window;
JV.semAc=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const limpa=t=>String(t).replace(/```[\s\S]*?```/g,' código no painel. ').replace(/[`*_#>]/g,'').replace(/\s+/g,' ').trim().slice(0,400);
/* Configuracoes de voz por persona, salvas no localStorage. */
const DEFAIS={jarvis:{pitch:.85,rate:1.0},azariel:{pitch:.5,rate:0.8}};
const load=(p,k,d)=>{try{const v=mem.ler(k);return v==null?d:+v}catch(e){return d}};
JV.VOZES={
  jarvis:{voz:mem.ler('jv_voz_jarvis',''),pitch:load('jarvis','jv_pitch_jarvis',DEFAIS.jarvis.pitch),rate:load('jarvis','jv_rate_jarvis',DEFAIS.jarvis.rate),termux:mem.ler('jv_tts_jarvis',false)},
  azariel:{voz:mem.ler('jv_voz_azariel',''),pitch:load('azariel','jv_pitch_azariel',DEFAIS.azariel.pitch),rate:load('azariel','jv_rate_azariel',DEFAIS.azariel.rate),termux:mem.ler('jv_tts_azariel',false)}
};
JV.setVoz=(persona,k,v)=>{JV.VOZES[persona][k]=v;mem.grava('jv_'+k+'_'+persona,v);};
JV.getVoz=(persona)=>JV.VOZES[persona||'jarvis'];
function marca(){$('#bVoz').setAttribute('aria-pressed',VZ.on);document.body.classList.toggle('falando',VZ.falando);JV.emit('voz',VZ)}
function calar(){try{speechSynthesis.cancel()}catch(e){}try{NATFALA()&&window.JarvisAndroid.calar()}catch(e){}VZ.falando=false}
/* pessoa: 'jarvis' | 'azariel' */
function cfgDa(pessoa){return JV.getVoz(pessoa||'jarvis');}
JV.falar=function(txt,opts){if(!opts&&typeof arguments[1]==='string')opts={persona:arguments[1]};opts=opts||{};const pessoa=opts.persona||'jarvis';if(!(VZ.on||opts.forcar))return;txt=limpa(txt);if(!txt)return;const c=cfgDa(pessoa);
  if(c.termux&&JV.REAL){VZ.falando=true;paraOuvir();marca();JV.api('/api/termux',{acao:'falar',arg:txt,pitch:c.pitch,rate:c.rate}).catch(()=>{}).finally(()=>{VZ.falando=false;marca();if(VZ.on)setTimeout(ouvir,300)});return}
  if(NATFALA()){VZ.falando=true;paraOuvir();marca();try{window.JarvisAndroid.falar(txt,c.pitch,c.rate)}catch(e){VZ.falando=false;marca()}return}
  if(!TTS)return;
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt);u.lang='pt-BR';const v=vozPt(c.voz);if(v)u.voice=v;u.rate=c.rate;u.pitch=c.pitch;u.volume=Number(load('jarvis','jv_vol_jarvis',1));
    vozLeg(txt);u.onstart=()=>{VZ.falando=true;paraOuvir();marca();vozLeg(txt)};u.onend=u.onerror=()=>{VZ.falando=false;marca();vozLeg('');if(VZ.on)setTimeout(ouvir,300)};speechSynthesis.speak(u)}catch(e){}};
JV.falarJarvis=(txt,opts)=>{opts=opts||{};opts.persona='jarvis';return JV.falar(txt,opts);};
JV.falarAzariel=(txt,opts)=>{opts=opts||{};opts.persona='azariel';return JV.falar(txt,opts);};
function vozPt(vozUri){try{const v=speechSynthesis.getVoices();if(vozUri){const m=v.find(x=>x.voiceURI===vozUri);if(m)return m}return v.find(x=>/pt-BR/i.test(x.lang))||v.find(x=>/^pt/i.test(x.lang))||null}catch(e){return null}}
function paraOuvir(){try{VZ.rec&&VZ.rec.abort()}catch(e){}try{NAT()&&window.JarvisAndroid.parar&&window.JarvisAndroid.parar()}catch(e){}VZ.ouvindo=false}
function ouvir(){if(!VZ.on||VZ.soFala||!(SR||NAT())||VZ.ouvindo||VZ.falando||JV.travado||JV.ocupado)return;
  if(NAT()){VZ.ouvindo=true;marca();try{window.JarvisAndroid.ouvir()}catch(e){VZ.ouvindo=false}return}
  try{const r=new SR();r.lang='pt-BR';r.interimResults=true;r.continuous=false;r.maxAlternatives=1;
    r.onstart=()=>{VZ.ouvindo=true;marca()};
    r.onresult=e=>{let fin='',par='';for(const x of e.results){if(x.isFinal)fin+=x[0].transcript;else par+=x[0].transcript}JV.emit('ouvindo',(par||fin).slice(0,60));if(fin.trim()){VZ.sem=0;JV.processaFala&&JV.processaFala(fin.trim())}};
    r.onerror=e=>{VZ.ouvindo=false;if(e.error==='not-allowed'||e.error==='service-not-allowed'){VZ.soFala=true;aviso('▲ MICROFONE NEGADO · SÓ FALA',4000,1)}else if(e.error==='no-speech')VZ.sem++;marca()};
    r.onend=()=>{VZ.ouvindo=false;marca();if(VZ.on&&!VZ.falando&&!VZ.soFala&&!JV.ocupado){if(VZ.sem>=4){aviso('▲ SEM FALA · TOQUE EM VOZ PARA REATIVAR');VZ.sem=0;VZ.on=false;marca()}else setTimeout(ouvir,350)}};
    VZ.rec=r;r.start()}catch(e){VZ.ouvindo=false}}
JV.ouvir=ouvir;
window.JVNativo={falou(){VZ.falando=false;marca();if(VZ.on)setTimeout(ouvir,300)},res(t,fin){JV.emit('ouvindo',String(t).slice(0,60));if(fin&&String(t).trim()){VZ.sem=0;JV.processaFala&&JV.processaFala(String(t).trim())}},
  fim(erro){VZ.ouvindo=false;marca();if(erro==='permissao'){VZ.soFala=true;aviso('▲ MICROFONE NEGADO · SÓ FALA',4000,1)}else if(erro==='nada')VZ.sem++;
    if(VZ.on&&!VZ.falando&&!VZ.soFala&&!JV.ocupado){if(VZ.sem>=4){aviso('▲ SEM FALA · TOQUE EM VOZ PARA REATIVAR');VZ.sem=0;VZ.on=false;marca()}else setTimeout(ouvir,350)}}};
JV.alternaVoz=()=>{VZ.on=!VZ.on;VZ.sem=0;if(VZ.on){if(!TTS&&!SR&&!NAT()&&!NATFALA())aviso('▲ VOZ INDISPONÍVEL NESTE NAVEGADOR',4000,1);else if(!SR&&!NAT())aviso('▲ SEM RECONHECIMENTO · SÓ FALA',4000);JV.falarJarvis('Voz ativada, Senhor.')}else{calar();paraOuvir();VZ.falando=false}marca()};
$('#bVoz').onclick=()=>{JV.vib();JV.alternaVoz()};
JV.setSoFala=v=>{VZ.soFala=v;mem.grava('jv_sofala',v);if(v)paraOuvir();else ouvir()};
JV.vozCmds=[];
JV.processaFala=function(t){t=t.replace(/^(ei |oi |ok )?(jarvis|azariel)[, ]*/i,'').trim();const l=JV.semAc(t);if(!l){
  const soAzariel=/^(ei |oi |ok )?azariel[, ]*$/i.test(t);
  if(soAzariel){JV.falarAzariel('Estou aqui, Senhor. Em que posso ajudar?',{forcar:true});return}
  return
}
  const pessoa=l.startsWith('azariel')?'azariel':'jarvis';
  for(const[re,fn]of JV.vozCmds){const m=l.match(re);if(m){const r=fn(m,t,pessoa);if(r!==false)return}}
  if(JV.enviaChat){JV.nav('chat');JV.enviaChat(t,true)}};
JV.on('trava',()=>{if(VZ.on){VZ.on=false;calar();paraOuvir();marca()}});
const vl=document.createElement('div');vl.id='vozLeg';vl.setAttribute('aria-live','polite');Object.assign(vl.style,{position:'fixed',left:'50%',bottom:'74px',transform:'translateX(-50%)',background:'rgba(2,1,0,.82)',color:'#FF9A2E',padding:'6px 12px',borderRadius:'8px',font:'.85rem "Courier New",monospace,serif',pointerEvents:'none',zIndex:9999,display:'none',border:'1px solid #FF9A2E44'});document.body.append(vl);function vozLeg(t){vl.textContent=t;vl.style.display=t?'block':'none'};
})();
