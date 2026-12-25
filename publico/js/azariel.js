/* AZARIEL: a outra face do J.A.R.V.I.S. Partículas 3D desenhadas direto em pixels. */
(function(){'use strict';
const J=window.JV,SOLO=!!window.AZ_SOLO;
const R=[['mao','As mãos','Elas querem te levar.'],['toque','O toque','Que nunca se encontrem.'],['serafim','Arcanjo','Seis asas, muitos olhos.'],['humano','Humano','Agora podemos conversar.'],['roda','Roda','Nada escapa ao olhar.'],['vigia','Vigia','Eu guardo a porta.'],['olho','Olho','Estou vendo.'],['ouro','Ouroboros','O fim morde o começo.'],['osso','Ossos','Abro o que escondo.']];
const el=document.createElement('div');el.id='az';el.hidden=true;
el.innerHTML='<style>#az{position:fixed;inset:0;z-index:50;background:#000;color:#e9e4d8}#az[hidden],#az [hidden]{display:none!important}#az canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}#az h1,#az p{margin:0}#az p{position:absolute;color:#8a847a}#az button{background:none;border:0}#az footer{display:flex}#az.intro p{visibility:hidden}</style><canvas aria-label="Relíquia 3D: arraste para girar, segure para dispersar"></canvas><header><h1>AZARIEL</h1><span>VIGÍLIA</span><span id="rel"></span><footer><button data-a="rever">REVER</button><button data-a="voz" aria-pressed="true">VOZ</button><button data-a="sair">JARVIS</button></footer></header><div id="rail"></div><p></p><aside><nav></nav><div id="acoes"></div></aside><div id="boot"></div>';
document.body.append(el);
const cv=el.querySelector('canvas'),g=cv.getContext('2d'),nav=el.querySelector('nav');
let W,H,D,img,buf,P,aberto=false,intro=true,t0=0,cur=0,nuvem=[],de=[],morph=0,rx=0,ry=0,dedo=null,voz=true,passo=1,antes=0,raf=0,maos=[],puxam=[],esq=[],dir=[],ultDesenho=0;
function size(){D=Math.min(devicePixelRatio||1,1.5);W=cv.width=innerWidth*D|0;H=cv.height=innerHeight*D|0;img=g.createImageData(W,H);buf=new Uint32Array(img.data.buffer)}
addEventListener('resize',()=>{if(aberto)size()});
const ease=v=>{v=v<0?0:v>1?1:v;return v*v*(3-2*v)};
function pontos(im){const k=(im.src.includes('humano')||im.height>im.width*1.25?360:260)/Math.max(im.width,im.height),w=im.width*k|0,h=im.height*k|0,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(im,0,0,w,h);const d=x.getImageData(0,0,w,h).data,p=[],m=Math.max(w,h);
for(let j=0;j<h;j++)for(let i=0;i<w;i++){const l=d[(j*w+i)*4]/255;if(l>.2&&i>5&&i<w-6)p.push([(i-w/2)/m,(j-h/2)/m,(l-.5)*.16+Math.cos((i/w-.5)*3)*.08-.05,l,i/w,j/h])}
const max=20000;if(p.length<=max)return p;const s=p.length/max,o=[];for(let n=0;n<max;n++)o.push(p[n*s|0]);return o}
function carrega(){return P?Promise.resolve():Promise.all([...R,['balanca']].map(r=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok([r[0],pontos(i)]);i.onerror=no;i.src=window.AZ_SRC?window.AZ_SRC[r[0]]:'azariel/'+r[0]+'.jpg'}))).then(a=>{P=Object.fromEntries(a);fazOlhos();cur=R.findIndex(r=>r[0]==='serafim');
const corpo=p=>p[5]<.43||(p[5]<.52&&p[4]>.38&&p[4]<.54);maos=P.mao.filter(corpo).map(p=>[p[0],p[1]+.24,p[2],p[3]]);puxam=P.mao.filter(p=>!corpo(p));esq=P.toque.filter(p=>p[4]<.5);dir=P.toque.filter(p=>p[4]>=.5)})}
function draw(pts,ox,oy,s,ay,ax,al,jit){if(al<=0)return;const ca=Math.cos(ay),sa=Math.sin(ay),cb=Math.cos(ax),sb=Math.sin(ax),raio=70*D,dot=s/pts.length**.5>2.4?2:1,big=Math.max(dot,s/300|0);
for(let n=0;n<pts.length;n+=passo){const p=pts[n];let x=p[0]*ca+p[2]*sa,z=p[2]*ca-p[0]*sa,y=p[1]*cb-z*sb;z=p[1]*sb+z*cb;const f=2/(2+z);let X=ox+x*s*f,Y=oy+y*s*f;
if(jit){X+=(Math.random()-.5)*jit;Y+=(Math.random()-.5)*jit}
if(dedo){const dx=X-dedo[0],dy=Y-dedo[1],q=dx*dx+dy*dy;if(q<raio*raio){const e=raio/(Math.sqrt(q)+1)-1;X+=dx*e;Y+=dy*e}}
X|=0;Y|=0;if(X<0||Y<0||X>=W-2||Y>=H-2)continue;let v=al*(.3+p[3])*(1-z*.7)*255;v=v>255?255:v|0;const cor=p[6]?0xff000000|(v*.95)<<16|(v*.85)<<8|(v*.15):0xff000000|(v*.88)<<16|(v*.96)<<8|v,i=Y*W+X;buf[i]=cor;if(big>1){buf[i+1]=cor;buf[i+W]=cor;buf[i+W+1]=cor}}}
function abertura(t){const cx=W/2,cy=H/2,s=H*1.15;
if(t<6){const sobe=ease(t/1.8),luta=ease((t-2.6)/2.8),al=ease(t)*(1-ease((t-5.3)/.7)),tr=t>2.5?6*D:0;
draw(maos,cx+Math.sin(t*14)*tr,cy+H*.6*(1-sobe)+H*.75*luta*luta,s,Math.sin(t)*.4,0,al,tr);
draw(puxam,cx,cy+H*(1-ease((t-1)/1.7))+H*.6*luta*luta,s,Math.sin(t*1.3)*.25,0,al,tr)}
else if(t<12){const u=t-6,barra=ease((u-2)/1.2),recua=ease((u-3.2)/.8),abre=W*(.42*(1-ease(u/3))+.03+.32*recua),al=ease(u)*(1-ease(u-5)),w=W*1.05,o=Math.sin(u*.8)*.2;
draw(esq,cx-abre+W*.03,cy,w,o,0,al,0);draw(dir,cx+abre-W*.03,cy,w,-o,0,al,0);
draw(maos,cx,cy+H*1.1*(1-barra)+H*.12,s,o,0,al,recua<1&&barra>.8?8*D:0);
const fl=1-Math.abs(u-3.3)/.25;if(fl>0){const v=fl*190|0;buf.fill(0xff000000|v<<16|v<<8|v)}}
else{const k=ease((t-12)/1.4),a=k*(1-ease((t-16.4)/.6));aneis(t*1000,a);draw(P.olho.map(p=>[p[0],p[1]*k,p[2],p[3]]),W/2,H/2,H*1.1,Math.sin(t)*.2,0,a,0)}
boot.textContent=LOG.slice(0,1+t/2.6|0).join('\n');if(t>=17)fim();const q=t<6?0:t<12?1:2;if(intro&&q!==ato){ato=q;legenda(ATOS[q])}}
function frame(now){raf=requestAnimationFrame(frame);
if((H>W&&!document.body.classList.contains('pe'))||el.querySelector('#despertar')){t0+=now-antes;antes=now;return}
const dt=now-antes;antes=now;
	if(now-ultDesenho<33){return} // no máximo ~30 fps
	ultDesenho=now;
	if(dt>34&&passo<3)passo++;else if(dt<19&&passo>1&&Math.random()<.02)passo--;
buf.fill(0xff000000);
if(intro)abertura((now-t0)/1000);
else{const m=(now-morph)/1200;let pts=nuvem;if(m<1){const k=ease(m),e=Math.sin(k*Math.PI)*.35;pts=nuvem.map((p,i)=>{const a=de[i];return[a[0]+(p[0]-a[0])*k+Math.sin(i)*e*.4,a[1]+(p[1]-a[1])*k+Math.cos(i*1.7)*e*.4,a[2]+(p[2]-a[2])*k+Math.sin(i*3)*e,p[3]]})}
aneis(now,R[cur][0]==='humano'?.35:1);if(now<pesa)draw(balanca(now),W*.5,H*.52,Math.min(H*.8,W*.56),Math.sin(now/1400)*.25,0,1,0);else viva(pts,now,m,W*.5,H*.54,Math.min(H*.74,W*.52),ry+(gira?Math.sin(now/1700)*.5:0),rx,1,0)}
if(!intro&&now-morph<350)glitch();g.putImageData(img,0,0)}
function fim(){if(!intro)return;intro=false;el.classList.remove('intro');sel(cur)}
function falar(x){if(!(voz||(J&&J.VZ.on)))return;
if(J){const V=J.VOZES&&J.VOZES.azariel,a=V.pitch,b=V.rate;V.pitch=tom;V.rate=vel;J.falarAzariel(x,{forcar:true});V.pitch=a;V.rate=b;return}
if(window.speechSynthesis){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(x);u.lang='pt-BR';u.pitch=tom;u.rate=vel;speechSynthesis.speak(u)}}
function sel(n){const old=nuvem.length?nuvem:maos;cur=n;nuvem=P[R[n][0]];de=nuvem.map((_,i)=>old[i*7%old.length]);morph=performance.now();el.querySelector('p').textContent=R[n][2];[...nav.children].forEach((b,i)=>b.setAttribute('aria-pressed',i==n));}
function rever(){pesa=0;ato=-1;intro=true;el.classList.add('intro');t0=antes=performance.now()}
function abrir(){if(aberto||(J&&J.travado))return;aberto=true;el.hidden=false;document.body.classList.add('az-on');size();carrega().then(()=>{if(!aberto)return;cancelAnimationFrame(raf);rever();raf=requestAnimationFrame(frame)}).catch(()=>{el.querySelector('p').textContent='Faltam as imagens na pasta publico/azariel.';el.classList.remove('intro')})}
function fechar(){aberto=false;el.hidden=true;document.body.classList.remove('az-on');para();clearInterval(show);ambiente(false);cancelAnimationFrame(raf);dedo=null}
R.forEach((r,i)=>{const b=document.createElement('button');b.textContent=r[1];b.onclick=()=>sel(i);nav.append(b)});
el.querySelector('footer').onclick=e=>{const a=e.target.dataset.a;if(a==='sair')fechar();if(a==='rever'&&P)rever();if(a==='voz'){voz=!voz;e.target.setAttribute('aria-pressed',voz);if(voz)filosofa();else window.speechSynthesis&&speechSynthesis.cancel()}};
let ult=null;const pos=e=>[e.clientX*D,e.clientY*D];
cv.onpointerdown=e=>{if(intro){if(P)fim();return}ult=dedo=pos(e);cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!ult)return;const q=pos(e);ry+=(q[0]-ult[0])/200;rx=Math.max(-1,Math.min(1,rx-(q[1]-ult[1])/250));ult=dedo=q};
cv.onpointerup=cv.onpointercancel=()=>{ult=dedo=null};
window.Azariel={abrir,fechar};
/* ---- console de comandos ---- */
const sty=document.createElement('style');sty.textContent='body.az-on #teclado{z-index:60}#az form{position:absolute;left:190px;right:150px;bottom:8px;display:flex}#az input{flex:1;min-width:0;background:#000c;border:1px solid #55504a;color:#e9e4d8;padding:6px 10px;font:14px serif}#az output{position:absolute;left:22px;top:86px;width:min(30ch,28vw);max-height:calc(100% - 140px);overflow:auto;white-space:pre-wrap;font-size:13px;color:#cfc8bb}#az.intro form,#az.intro output{visibility:hidden}#az.inv canvas{filter:invert(1)}body.retrato #az #rail,body.retrato #az aside{display:none}body.retrato #az form{left:8px;right:8px}body.retrato #az output{left:8px;right:8px;width:auto}';el.append(sty);
const fm=document.createElement('form'),inp=document.createElement('input'),out=document.createElement('output');inp.placeholder='Ordene. Digite "ajuda"';inp.autocomplete='off';inp.setAttribute('aria-label','Comando');fm.append(inp);el.append(fm,out);
const ler=(k,d)=>{try{return JSON.parse(localStorage.getItem('az_'+k))??d}catch(e){return d}},grava=(k,v)=>{try{localStorage.setItem('az_'+k,JSON.stringify(v))}catch(e){diz('Não consegui salvar.')}};
let tom=ler('tom',.25),vel=ler('vel',.72),relogio=0,som=null,show=0,gira=true;
function diz(x,mudo){out.textContent=x;if(!mudo)falar(x)}
const sem=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const lista=(k,nome)=>{const a=ler(k,[]);return a.length?a.map((x,i)=>(i+1)+'. '+x).join('\n'):'Nenhum registro em '+nome+'.'};
const poe=(k,v)=>{const a=ler(k,[]);a.push(v);grava(k,a);diz('Registrado.')};
const sorte=a=>a[Math.random()*a.length|0];
function para(){clearInterval(relogio);relogio=0}
function timer(min){para();const fim=Date.now()+min*60000;relogio=setInterval(()=>{const s=Math.max(0,Math.ceil((fim-Date.now())/1000));out.textContent='Foco  '+(s/60|0)+':'+String(s%60).padStart(2,'0');if(!s){para();diz('O tempo acabou.');navigator.vibrate&&navigator.vibrate([300,100,300])}},250);falar('Foco por '+min+' minutos.')}
function ambiente(liga){if(som){som.close();som=null}if(!liga)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;som=new A();const v=som.createGain();v.gain.value=.05;v.connect(som.destination);[55,55.6,82.4].forEach(f=>{const o=som.createOscillator();o.frequency.value=f;o.connect(v);o.start()})}
const CMDS=[
[/^(ajuda|comandos)$/,'ajuda',()=>diz(CMDS.map(c=>c[1]).filter(Boolean).join('\n'),true)],
[/^(que )?horas?( sao)?$/,'horas',()=>diz('São '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+'.')],
[/^(que )?(data|dia)( e hoje)?$/,'data',()=>diz(new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}))],
[/^bateria$/,'bateria',()=>navigator.getBattery?navigator.getBattery().then(b=>diz('Bateria em '+Math.round(b.level*100)+'%.')):diz('Este aparelho não informa a bateria.')],
[/^(?:foco|timer)(?: (\d+))?.*$/,'foco 25',m=>timer(Math.min(600,+m[1]||25))],
[/^parar( foco| timer)?$/,'parar',()=>{para();diz('Interrompido.')}],
[/^(?:nova )?missao (.+)/,'missão <texto>',(m,o)=>poe('missoes',o.replace(/^(nova )?miss[aã]o /i,''))],
[/^missoes$/,'missões',()=>diz(lista('missoes','missões'),true)],
[/^(?:concluir|feito) (\d+)$/,'concluir 1',m=>{const a=ler('missoes',[]);if(!a[m[1]-1])return diz('Essa missão não existe.');a.splice(m[1]-1,1);grava('missoes',a);diz('Missão cumprida.')}],
[/^diario (.+)/,'diário <texto>',(m,o)=>poe('diario',new Date().toLocaleDateString('pt-BR')+': '+o.replace(/^di[aá]rio /i,''))],
[/^(ler )?diario$/,'ler diário',()=>diz(lista('diario','diário'),true)],
[/^sonho (.+)/,'sonho <texto>',(m,o)=>poe('sonhos',o.slice(6))],
[/^sonhos$/,'sonhos',()=>diz(lista('sonhos','sonhos'),true)],
[/^oraculo.*/,'oráculo',()=>diz(sorte(['Espere antes de agir.','O caminho curto cobra depois.','Termine o que começou.','Pergunte de novo amanhã.','A resposta está no que você evita.']))],
[/^(?:tribunal|decidir) (.+) ou (.+)/,'decidir A ou B',m=>diz('A balança pende para: '+sorte([m[1],m[2]])+'.')],
[/^moeda$/,'moeda',()=>diz(sorte(['Cara.','Coroa.']))],
[/^dado(?: (\d+))?$/,'dado 20',m=>diz('Saiu '+(1+Math.random()*(+m[1]||6)|0)+'.')],
[/^(?:calcular|quanto e) (-?[\d.,]+) ?([+\-*x\/]|mais|menos|vezes|dividido por) ?(-?[\d.,]+)$/,'calcular 8 x 7',m=>{const n=s=>+s.replace(',','.'),a=n(m[1]),b=n(m[3]),o=m[2],r=/\+|mais/.test(o)?a+b:/^-|menos/.test(o)?a-b:/\*|x|vezes/.test(o)?a*b:a/b;diz(Number.isFinite(r)?'Resultado: '+(+r.toFixed(6)):'Conta inválida.')}],
[/^voz (mais )?grave$/,'voz grave / voz aguda',()=>{tom=Math.max(.1,tom-.15);grava('tom',tom);diz('Assim está mais grave.')}],
[/^voz (mais )?aguda$/,null,()=>{tom=Math.min(2,tom+.15);grava('tom',tom);diz('Assim está mais aguda.')}],
[/^(fala )?mais (rapido|devagar)$/,'mais rápido / devagar',m=>{vel=Math.max(.4,Math.min(2,vel+(m[2]=='rapido'?.12:-.12)));grava('vel',vel);diz('Ritmo ajustado.')}],
[/^som( (on|off|ligar|desligar))?$/,'som / som off',m=>{const l=m[2]?!/off|desl/.test(m[2]):!som;ambiente(l);diz(l?'As profundezas respiram.':'Silêncio.')}],
[/^apresentacao( off)?$/,'apresentação',m=>{clearInterval(show);if(!m[1])show=setInterval(()=>sel((cur+1)%R.length),5000);diz(m[1]?'Parei.':'Contemple.')}],
[/^(girar|parar giro)$/,'girar / parar giro',m=>{gira=m[1]=='girar';diz('Feito.')}],
[/^inverter$/,'inverter',()=>{el.classList.toggle('inv')}],
[/^tela cheia$/,'tela cheia',()=>{document.documentElement.requestFullscreen?.().catch(()=>diz('Tela cheia recusada.'))}],
[/^(rever|abertura)$/,'rever',()=>rever()],
[/^briefing$/,'briefing',()=>diz('São '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+'. Missões pendentes: '+ler('missoes',[]).length+'.')],
[/^(voltar|sair)( ao jarvis)?$/,SOLO?null:'voltar',()=>SOLO?diz('Este artefato é só o Azariel.'):fechar()],
[/^anjo (.+)/,'anjo <caminho>',(m,o)=>{grava('az_anjo_src',o);diz('Anjo em '+o+'. Reabra o Azariel.')}],
];
function comando(txt){const o=txt.trim().replace(/^azariel[, ]*/i,'').replace(/[.?!]+$/,''),t=sem(o);if(!t)return;
for(const[re,,fn]of CMDS){const m=t.match(re);if(m){fn(m,o);return}}
const i=R.findIndex(r=>sem(r[1]).replace(/^(as|o) /,'')===t.replace(/^(mostrar )?((as|o|a) )?/,''));if(i>=0&&P){out.textContent='';sel(i);return}
conversa(o)}
fm.onsubmit=e=>{e.preventDefault();if(!intro){comando(inp.value);inp.value=''}};
/* ---- HUD no molde do Jarvis ---- */
const hs=document.createElement('style');hs.textContent='#az{font-family:ui-monospace,"Courier New",monospace}#az::after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,#ffffff08 0 1px,transparent 1px 3px)}#az header{position:absolute;left:0;right:0;top:0;height:30px;display:flex;align-items:center;gap:10px;padding:0 8px;border-bottom:1px solid #e9e4d844;background:#000c;font-size:10px;color:#8a847a}#az h1{position:static;font:18px "Pirata One",serif;letter-spacing:.22em;color:#fff;text-shadow:0 0 8px #fff8}#az footer{position:static;margin-left:auto;gap:4px}#az button{font:11px ui-monospace,monospace;text-align:left;cursor:pointer}#az footer button{border:1px solid #e9e4d855;padding:2px 7px;color:#e9e4d8}#az #rail{position:absolute;left:0;top:30px;bottom:0;width:80px;display:flex;flex-direction:column;gap:2px;padding:3px;border-right:1px solid #e9e4d844;background:#000b}#az #rail button{flex:1;border:1px solid transparent;color:#8a847a;padding:0 5px}#az #rail button[aria-current=true]{background:#e9e4d8;color:#000}#az aside{position:absolute;right:6px;top:36px;bottom:6px;width:136px;overflow:auto;border:1px solid #e9e4d844;background:#000a;padding:4px;clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)}#az nav,#az #acoes{position:static;display:flex;flex-direction:column}#az aside button{border:0;border-left:2px solid transparent;color:#aaa398;padding:5px 7px;text-align:left}#az aside button[aria-pressed=true]{background:#e9e4d822;border-color:#b3151d;color:#fff}#az p{left:92px;top:38px;font-size:12px}#az output{left:92px;top:60px;width:min(24ch,24vw);max-height:calc(100% - 112px);text-shadow:0 0 4px #000}#az form{left:92px;right:150px;bottom:6px}#az input{font:12px ui-monospace,monospace}#az #boot{position:absolute;left:14px;bottom:12px;white-space:pre;font-size:11px;color:#8a847a;visibility:hidden}#az.intro #boot{visibility:visible}#az.intro :is(header,#rail,aside){visibility:hidden}';el.append(hs);
const acoes=el.querySelector('#acoes'),boot=el.querySelector('#boot'),rail=el.querySelector('#rail');
const anel=Array.from({length:300},(_,i)=>{const a=i/300*Math.PI*2,r=.5+(i%25?0:.02);return[Math.cos(a)*r,Math.sin(a)*r,0,i%25<18?.55:1,0,0]});
function aneis(n,k=1){for(let i=0;i<3;i++)draw(anel,W*.5,H*.54,H*(.82+i*.08),n/2600*(i+1)*.5+i*2,i*1.1+Math.sin(n/3000+i)*.3,.4*k,0)}
function glitch(){for(let i=0;i<9;i++){const y=Math.random()*(H-20)|0,h=4+Math.random()*14|0,d=(Math.random()-.5)*60|0;for(let r=y;r<y+h;r++)buf.copyWithin(r*W+Math.max(0,d),r*W+Math.max(0,-d),(r+1)*W+Math.min(0,d))}}
const LOG=['> abrindo o abismo','> contando as mãos','> negando o toque','> firmando os anéis','> abrindo o olho','> AZARIEL desperto'];
const LINGUAS={'English':['en-US','Hello','Thank you','Good night'],'Español':['es-ES','Hola','Gracias','Buenas noches'],'Français':['fr-FR','Bonjour','Merci','Bonne nuit'],'Italiano':['it-IT','Ciao','Grazie','Buonanotte'],'Deutsch':['de-DE','Hallo','Danke','Gute Nacht'],'日本語':['ja-JP','こんにちは','ありがとう','おやすみ'],'Latina':['it-IT','Salve','Gratias tibi ago','Bonam noctem']};
function idioma(n){const l=LINGUAS[n];diz(n+'\nOlá: '+l[1]+'\nObrigado: '+l[2]+'\nBoa noite: '+l[3],true);if(voz&&window.speechSynthesis){const u=new SpeechSynthesisUtterance(l.slice(1).join('. '));u.lang=l[0];u.rate=.8;speechSynthesis.speak(u)}}
const SEC={'Relíquias':null,'Núcleo':['briefing','horas','data','bateria','foco 25','parar'],'Missões':['missões','missão …','concluir …'],'Diário':['ler diário','diário …','sonhos','sonho …'],'Oráculo':['oráculo','moeda','dado 20','decidir …'],'Babel':Object.keys(LINGUAS),'Sistema':['som','apresentação','apresentação off','inverter','parar giro','girar','voz grave','voz aguda','tela cheia','ajuda']};
function secao(k){[...rail.children].forEach(b=>b.setAttribute('aria-current',b.textContent===k));const l=SEC[k];nav.hidden=!!l;acoes.textContent='';for(const c of l||[]){const b=document.createElement('button');b.textContent=c;b.onclick=()=>{if(k==='Babel')idioma(c);else if(c.endsWith('…')){inp.value=c.slice(0,-1);inp.focus()}else comando(c)};acoes.append(b)}}
for(const k in SEC){const b=document.createElement('button');b.textContent=k;b.onclick=()=>secao(k);rail.append(b)}
secao('Relíquias');
setInterval(()=>{if(aberto)el.querySelector('#rel').textContent=new Date().toLocaleTimeString('pt-BR')},1000);
/* ---- falas e legendas ---- */
const FIL=['Deus fez a pergunta. O homem ainda é a resposta.','O demônio não empurra. Ele apenas convida.','O anjo obedece. O humano escolhe. Qual pesa mais?','Entre o dedo de Deus e o do homem cabe o livre-arbítrio.','Todo demônio lembra o céu que perdeu.','Anjos não têm coragem, pois não sentem medo. Você sente.','Se Deus vê tudo, seja digno de ser visto.','O homem teme o inferno e constrói o próprio.','Há anjos que ferem para salvar, e demônios que afagam para perder.','O silêncio de Deus é o espaço onde o homem cresce.'];
const ATOS=['Do abismo, mãos chamam o homem. Nem todo chamado é destino.','Deus estende o dedo. O homem hesita. O anjo guarda.','O olho se abre. Nem anjo nem demônio escolhe por você.'];
const ls=document.createElement('style');ls.textContent='#az #leg{position:absolute;left:12%;right:12%;bottom:44px;text-align:center;font:italic 17px "IM Fell English",serif;color:#fff;text-shadow:0 0 6px #000,0 0 3px #000;pointer-events:none;transition:opacity .6s;opacity:0}#az.intro #leg{bottom:22px}#az #leg.on{opacity:1}#az.intro #boot{top:10px;bottom:auto}#az #despertar{position:absolute;inset:0;background:#000;color:#e9e4d8;font:24px "Pirata One",serif;text-align:center;z-index:5}';el.append(ls);
const leg=document.createElement('div');leg.id='leg';leg.setAttribute('aria-live','polite');el.append(leg);
let ato=-1,legT=0,ultima=0;
function legenda(x){if(!intro)pesa=performance.now()+5000;leg.textContent=x;leg.classList.add('on');clearTimeout(legT);legT=setTimeout(()=>leg.classList.remove('on'),6000);ultima=Date.now();falar(x)}
function filosofa(){legenda(FIL[Math.random()*FIL.length|0])}
setInterval(()=>{if(aberto&&!intro&&!relogio&&Date.now()-ultima>30000)filosofa()},5000);
addEventListener('visibilitychange',()=>{if(document.hidden){para();clearInterval(show);ambiente(false)}else if(aberto){ambiente(true);raf=requestAnimationFrame(frame)}});
/* ---- a balança: só aparece quando ele pesa uma resposta ---- */
let pesa=0;
function balanca(now){const t=Math.sin(now/520)*.2,c=Math.cos(t),s=Math.sin(t),py=-.21,L=.215;
return P.balanca.map(p=>{const x=p[0],y=p[1];if(y<-.16)return[x*c-(y-py)*s,py+x*s+(y-py)*c,p[2],p[3]];const l=x<0?-L:L;return[x+l*(c-1),y+l*s,p[2],p[3]]})}
CMDS.unshift([/^(?:pesquisar|pesquise|perguntar?) (?:sobre )?(.+)/,'pesquisar <assunto>',async(m,o)=>{if(!J||!J.pedir){legenda('Para pesquisar, preciso estar dentro do Jarvis.');return}
pesa=Infinity;out.textContent='Pesando a resposta…';try{const r=await J.pedir([{role:'user',content:'Você é Azariel, solene e filosófico. Responda em português, em até 80 palavras, e termine com uma frase sobre Deus, anjos, demônios e humanos. Assunto: '+o.replace(/^\S+ (sobre )?/i,'')}]);if(aberto){out.textContent=r;falar(r)}}catch(e){out.textContent='Não consegui pesquisar. Confira a internet e a chave da Groq.'}pesa=performance.now()+4000;ultima=Date.now()}]);
/* ---- formas vivas, olhos amarelos, forma humana ---- */
const OLHOS={serafim:[736,893,[328,455,11],[411,455,11],[282,524,11],[466,524,11],[330,601,10],[410,601,10],[306,272,8],[436,272,8],[278,362,8],[463,362,8]],vigia:[736,736,[363,262,17],[273,284,8],[292,235,7],[397,306,8]],roda:[735,638,[364,333,30]],osso:[736,758,[334,196,11],[372,168,10]],humano:[695,895,[186,272,6],[158,277,5]]};
let olhos={},fala=0,pensando=false;const hist=[];
/* ---- corpo humano: poses e gestos (coordenadas em pixels da foto) ---- */
/* [braço esq, antebraço dir, cabeça, asa] */
const POSES={calma:[0,0,0,0],saudar:[1.15,-.1,.08,.1],explicar:[.5,-.85,-.07,.04],ofertar:[.85,-.6,.12,.08],refletir:[.1,-1.35,.18,-.05],gloria:[1.3,-1,-.12,.28]};
let pose=[0,0,0,0],alvo='calma',trocaPose=0;
function posar(t,f){if(t>trocaPose){const l=f?['explicar','ofertar','saudar','explicar']:['calma','calma','refletir','gloria','saudar'];alvo=sorte(l);trocaPose=t+(f?1.6:4.5)}
const a=POSES[alvo],g=f?Math.sin(t*5)*.09:Math.sin(t*1.2)*.02;pose=pose.map((v,i)=>v+(a[i]+(i<2?g*(i?-1:1):0)-v)*.06)}
function corpo(p,t,f){let[x,y,z,l,a,b,o]=p,X=x*895+357.5,Y=y*895+662.5;
const gira=(cx,cy,g,raio)=>{const d=Math.hypot(X-cx,Y-cy),w=Math.min(1,d/raio),c=Math.cos(g*w),s=Math.sin(g*w),u=X-cx,v=Y-cy;X=cx+u*c-v*s;Y=cy+u*s+v*c};
const d=Math.hypot(X-193,Y-455);
if(!o&&d>122&&d<166&&(Y<455||X<95))gira(193,455,t*.25,1);
else if((X<178&&Y>760)||(X<135&&Y>690))gira(175,665,pose[0],110);
else if(X>420&&Y>645&&Y<925&&(X>445||Y<800))gira(478,648,pose[1],90);
else if(X>330&&Y<645&&!(Y>570&&X<500)){const w=Math.min(1,(X-330)/90);gira(340,590,(Math.sin(t*(f?2.6:1.3))*.07-pose[3])*w,1);z-=w*Math.sin(t*1.3)*.04}
else if(X<330&&Y<590){gira(215,590,pose[2]+Math.sin(t*.7)*.025+(dedo?Math.sign(dedo[0]-W/2)*.04:0),140);if(f&&!o&&Y>522&&Y<560&&X>150&&X<215)Y+=Math.abs(Math.sin(t*13))*7}
const balanco=Math.sin(t*.9)*5*Math.max(0,(1100-Y)/700);X+=balanco;Y+=Math.sin(t*1.8)*(Y<800?2.5:1);
return[(X-357.5)/895,(Y-662.5)/895,z,l,a,b,o]}
function fazOlhos(){for(const k in OLHOS){const[w,h,...l]=OLHOS[k],m=Math.max(w,h);olhos[k]=[];l.forEach(([px,py,r],n)=>{const cx=(px-w/2)/m,cy=(py-h/2)/m,R2=r/m;for(let i=0;i<110;i++){const q=Math.sqrt((i+.5)/110)*R2,a=i*2.4,dx=Math.cos(a)*q,dy=Math.sin(a)*q*.65;if(Math.abs(dx)<R2*.16)continue;olhos[k].push([cx+dx,cy+dy,Math.cos(cx*3)*.08-.13,1,cx,cy,n+1])}})}}
function mexe(k,p,t,f){if(k==='humano'){let q=p;if(p[6]){const v=((t+p[6]*.01)%4)<.16?.1:1;q=[p[0],p[5]+(p[1]-p[5])*v,p[2],p[3],p[4],p[5],p[6]]}return corpo(q,t,f)}let[x,y,z,l,a,b,o]=p;
if(o){const pisca=((t+o*1.7)%(3.5+o%4))<.16?.1:1;y=b+(y-b)*pisca;x+=rx*0+(dedo?Math.sign(dedo[0]-W/2)*.004:Math.sin(t*.7)*.002)}
if(k==='serafim'){const d=Math.max(0,Math.abs(x)-.07),g=Math.sin(t*(f?4:1.8)-d*5+y*3)*(f?.55:.3);z+=d*Math.sin(g);x-=Math.sign(x)*d*(1-Math.cos(g));y+=d*Math.sin(g)*.25}
else if(k==='roda'){const q=Math.hypot(x,y);if(q>.17){const g=t*(f?.9:.3),c=Math.cos(g),s=Math.sin(g);[x,y]=[x*c-y*s,x*s+y*c]}}
else if(k==='humano'){if(y<-.03){const g=Math.sin(t*.8)*.04+(f?Math.sin(t*5)*.015:0);x+=(y+.03)*-g}if(f&&!o&&y>-.115&&y<-.02&&Math.abs(x)<.06)y+=Math.abs(Math.sin(t*13))*.014}
else{x+=Math.sin(t*1.4+y*7)*.009;if(k==='vigia'&&y<-.25)x+=Math.sin(t*6+y*30)*.012}
const r=1+Math.sin(t*1.5)*.015;return[x*r,y*r+Math.sin(t*.9)*.012,z,l,a,b,o]}
function viva(pts,now,m,ox,oy,s,ay,ax,al,jit){const k=R[cur][0],t=now/1000,f=now<fala;if(m<1){draw(pts,ox,oy,s,ay,ax,al,jit);return}if(k==='humano'){ay*=.3;posar(t,f);s*=.96}
draw(pts.map(p=>mexe(k,p,t,f)),ox,oy,s,ay,ax,al,jit);if(olhos[k])draw(olhos[k].map(p=>mexe(k,p,t,f)),ox,oy,s,ay,ax,1,0)}
const forma=k=>sel(R.findIndex(r=>r[0]===k));
function dizHumano(x){out.textContent=x;leg.textContent=x.length>140?x.slice(0,137)+'…':x;leg.classList.add('on');clearTimeout(legT);fala=performance.now()+Math.min(20000,x.length*75);legT=setTimeout(()=>leg.classList.remove('on'),fala-performance.now()+2000);ultima=Date.now();falar(x)}
async function conversa(o){if(pensando||!P)return;if(R[cur][0]!=='humano')forma('humano');
if(!J||!J.pedir){dizHumano(/^(oi|ola|bom|boa)/.test(sem(o))?'Saudações, humano. Aqui você vê meu rosto. Dentro do Jarvis eu respondo.':'Para conversar de verdade preciso estar dentro do Jarvis.');return}
pensando=true;pesa=Infinity;hist.push({role:'user',content:o});
try{const r=await J.pedir([{role:'user',content:'Interprete Azariel, arcanjo em forma humana: solene, caloroso, filosófico. Responda em português em até 60 palavras.'},...hist.slice(-9)]);hist.push({role:'assistant',content:r});pesa=0;if(aberto)dizHumano(r)}catch(e){hist.pop();out.textContent='Não consegui responder. Confira a internet e a chave da Groq.'}pesa=0;pensando=false}
const RONDA=['serafim','vigia','serafim','roda','serafim','osso'];let volta=0;
setInterval(()=>{if(aberto&&!intro&&!pensando&&!dedo&&performance.now()>pesa&&performance.now()>fala&&R[cur][0]!=='humano')forma(RONDA[++volta%RONDA.length])},14000);
if(J){const b=document.getElementById('bAz');if(b)b.onclick=abrir;J.vozCmds.unshift([/\bazariel\b/,()=>abrir()],[/^(voltar|volta|sair)( ao| pro)?( jarvis)?$/,()=>{if(!aberto)return false;fechar()}]);J.vozCmds.unshift([/.*/,(m,t)=>aberto?(comando(t),true):false]);J.on('trava',fechar)}
if(SOLO){el.querySelector('[data-a=sair]').remove();const d=document.createElement('button');d.id='despertar';d.textContent='Toque para despertar Azariel';d.onclick=()=>{d.remove();rever()};abrir();el.append(d)}
})();
