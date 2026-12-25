/* Sons de interface do Jarvis — gerados via Web Audio API (offline, sem arquivos externos).
   Tocar só após gesto do usuário (AudioContext precisa ser iniciado por interação). */
(function(){'use strict';
const S={on:true,vol:.35,ctx:null,iniciado:false};
function ctx(){
  if(S.ctx===null&&window.AudioContext){try{S.ctx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){S.ctx=false}}
  return S.ctx||false
}
function iniciar(){const c=ctx();if(c&&!S.iniciado){try{if(c.state==='suspended')c.resume()}catch(e){}S.iniciado=true}}
function tocar(tipo){
  if(!S.on)return;const c=ctx();if(!c)return;const t=c.currentTime;
  const o=c.createOscillator(),g=c.createGain();g.gain.value=S.vol;g.connect(c.destination);o.connect(g);
  switch(tipo){
    case 'clique':
      o.frequency.setValueAtTime(600,t);
      o.frequency.exponentialRampToValueAtTime(900,t+.05);
      g.gain.setValueAtTime(S.vol,t);
      g.gain.exponentialRampToValueAtTime(.001,t+.08);
      o.start(t);o.stop(t+.08);break;
    case 'clique2':
      o.frequency.setValueAtTime(400,t);
      o.frequency.linearRampToValueAtTime(700,t+.06);
      g.gain.setValueAtTime(S.vol,t);
      g.gain.exponentialRampToValueAtTime(.001,t+.12);
      o.start(t);o.stop(t+.12);break;
    case 'navegacao':
      o.frequency.setValueAtTime(800,t);
      o.frequency.exponentialRampToValueAtTime(1200,t+.04);
      g.gain.setValueAtTime(S.vol,t);
      g.gain.exponentialRampToValueAtTime(.001,t+.06);
      o.start(t);o.stop(t+.06);break;
    case 'ativa':
      o.frequency.setValueAtTime(150,t);
      o.frequency.exponentialRampToValueAtTime(900,t+.15);
      g.gain.setValueAtTime(S.vol,t);
      g.gain.exponentialRampToValueAtTime(.001,t+.3);
      o.start(t);o.stop(t+.3);break;
    case 'erro':
      o.frequency.setValueAtTime(120,t);
      o.frequency.linearRampToValueAtTime(60,t+.2);
      g.gain.setValueAtTime(S.vol,t);
      g.gain.linearRampToValueAtTime(0,t+.2);
      o.start(t);o.stop(t+.2);break;
    case 'sucesso':
      [600,900,1200].forEach(function(fr,i){
        var oo=c.createOscillator(),gg=c.createGain();
        oo.type='sine';oo.frequency.value=fr;
        gg.gain.setValueAtTime(S.vol,t+i*.08);
        gg.gain.exponentialRampToValueAtTime(.001,t+i*.08+.2);
        oo.connect(gg);gg.connect(c.destination);
        oo.start(t+i*.08);oo.stop(t+i*.08+.2);
      });break;
    case 'reator':
      o.frequency.setValueAtTime(110,t);
      o.frequency.linearRampToValueAtTime(140,t+.5);
      g.gain.setValueAtTime(S.vol*.4,t);
      g.gain.linearRampToValueAtTime(0,t+.5);
      o.start(t);o.stop(t+.5);break;
    case 'alerta':
      o.frequency.setValueAtTime(900,t);
      o.frequency.linearRampToValueAtTime(1100,t+.08);
      g.gain.setValueAtTime(S.vol,t);
      g.gain.exponentialRampToValueAtTime(.001,t+.15);
      o.start(t);o.stop(t+.15);break;
  }
}
window.JSOM={tocar:tocar,on:function(v){S.on=!!v},vol:function(v){var n=Number(v);if(n<0)n=0;if(n>1)n=1;S.vol=n},iniciar:iniciar};
})();
