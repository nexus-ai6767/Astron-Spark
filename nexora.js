/* Nexora: typing reveal, animated orb, voice mode, site actions, tour, edition finder. */
(function(){
'use strict';
const id=x=>document.getElementById('astron-assistant-'+x);
const panel=id('panel'),box=id('messages'),form=id('form'),input=id('input'),chips=id('suggestions'),mic=id('mic'),note=id('note');
if(!panel||!box||!form||!input||!chips)return;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches, synth=window.speechSynthesis;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e;};
const down=()=>{box.scrollTop=box.scrollHeight;};
function say(text,who){const m=el('div','as-assistant-msg '+(who||'bot'),text);m.dataset.local='1';box.appendChild(m);down();return m;}
function buttons(list){const row=el('div','as-actions');list.forEach(([label,fn])=>{const b=el('button','',label);b.type='button';b.onclick=()=>{row.remove();fn(label);};row.appendChild(b);});box.appendChild(row);down();}
function go(sel){const t=document.querySelector(sel);if(!t||t.hidden)return;if(innerWidth<=700)id('close').click();
  t.scrollIntoView({behavior:still?'auto':'smooth'});t.classList.add('nx-spot');setTimeout(()=>t.classList.remove('nx-spot'),2600);}

/* edition finder: facts match the pricing section */
function result(name,why){say('I suggest '+name+'. '+why);buttons([['Show pricing',()=>go('#pricing')],['Start again',finder]]);}
function finder(){say('What will you use ASTRON on?');buttons([
  ['Windows PC',a=>{say(a,'user');say('Do you need vision, OCR or device automation?');buttons([
    ['Yes, I need those',b=>{say(b,'user');result('Astro Prime (₹599 one-time)','It is the edition that lists vision, OCR and device automation.');}],
    ['No, not yet',b=>{say(b,'user');say('What matters more to you?');buttons([
      ['Learning the basics',c=>{say(c,'user');result('Astro (free)','It is the beginner edition, with voice, local AI, notes, memory and basic PC commands. It needs Python 3.11+ and Ollama.');}],
      ['Gestures, TV control and experimenting',c=>{say(c,'user');result('Astro Nova (free)','It is more advanced than Astro, adding webcam gesture control and TV control. It needs a 64-bit Windows PC, Python 3.11+ and Ollama.');}]]);}]]);}],
  ['Android phone',a=>{say(a,'user');say('Use ASTRON for Android. It is a separate app, and the current build is a debug build for early testers.');buttons([['See the Android app',()=>go('#astron-android-download')]]);}]]);}

/* guided tour */
const stops=[['#capabilities','Here are the features: what ASTRON can do.'],['#compatibility','Next, check whether your PC can run it.'],['#pricing','These are the editions and prices.'],['#downloads','Finally, read what you are installing, then download.']];
function tour(i){i=i||0;const [sel,text]=stops[i];say((i+1)+' of '+stops.length+'. '+text);go(sel);
  buttons(i<stops.length-1?[['Next',()=>tour(i+1)],['End tour',()=>say('Tour ended. Ask me anything.')]]:[['Help me pick an edition',finder]]);}

/* site actions */
const places=[[/pric|plan|edition/,'#pricing','pricing'],[/feature|capabilit/,'#capabilities','features'],[/download/,'#downloads','downloads'],[/android|apk/,'#astron-android-download','the Android app'],[/system check|requirement|compatib/,'#compatibility','the system check'],[/faq|question/,'#faq','the FAQ'],[/how it works|architecture/,'#architecture','how it works'],[/command lab|demo/,'#command-playground','the command lab']];
function act(q){
  const s=q.toLowerCase(), lang=document.getElementById('langToggle');
  const want=/(switch|change|speak|show).*(hindi|हिन्दी|english)|^(hindi|english)$/.test(s);
  if(want&&lang){const hi=/hindi|हिन्दी/.test(s),on=lang.textContent.trim()==='EN';if(hi!==on)lang.click();return hi?'The website is now in Hindi. My replies stay in English.':'The website is now in English.';}
  if(/tour|show me around/.test(s))return tour;
  if(/(help me (pick|choose)|which (edition|one)|edition finder)/.test(s))return finder;
  if(/^(show|open|go to|take me|scroll)/.test(s)){
    if(/setup|docs|documentation/.test(s)){const p=/setup/.test(s)?'setup.html':'docs.html';setTimeout(()=>{location.href=p;},800);return 'Opening it now.';}
    const m=places.find(x=>x[0].test(s));if(m){go(m[1]);return 'Here is '+m[2]+'.';}
  }
  return null;
}
function handle(q,e){const r=act(q);if(r===null)return;e.preventDefault();e.stopImmediatePropagation();input.value='';say(q,'user');typeof r==='function'?r():say(r);}
document.addEventListener('submit',e=>{if(e.target===form&&input.value.trim())handle(input.value.trim(),e);},true);
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&chips.contains(b))handle(b.textContent,e);},true);

/* starter buttons */
const bar=el('div','nx-bar');[['Take the tour',()=>tour()],['Find my edition',finder]].forEach(([t,f])=>{const b=el('button','',t);b.type='button';b.onclick=f;bar.appendChild(b);});chips.before(bar);

/* word-by-word reveal */
let spoken=false;
function reveal(m){
  if(m.dataset.shown||/^Checking ASTRON/.test(m.textContent))return;
  const node=m.firstChild;if(!node||node.nodeType!==3)return;
  m.dataset.shown='1';const text=node.textContent;
  if(!still){const f=document.createDocumentFragment();let n=0;text.split(/(\s+)/).forEach(w=>{if(!w.trim()){f.append(w);return;}const s=el('span','nx-w',w);s.style.animationDelay=Math.min(n++*45,2500)+'ms';f.append(s);});node.replaceWith(f);}
  if(spoken&&synth){spoken=false;const v=id('voice');if(!v||v.getAttribute('aria-pressed')!=='true'){synth.cancel();synth.speak(new SpeechSynthesisUtterance(text));}}
}
new MutationObserver(()=>box.querySelectorAll('.as-assistant-msg.bot').forEach(reveal)).observe(box,{childList:true,subtree:true,characterData:true});
box.querySelectorAll('.as-assistant-msg.bot').forEach(m=>{m.dataset.shown='1';});

/* orb state */
const orb=panel.querySelector('.as-assistant-mark');if(orb)orb.textContent='';
let listening=false;
setInterval(()=>{if(panel.hidden)return;panel.dataset.state=listening?'listening':box.querySelector('.typing')?'thinking':synth&&synth.speaking?'speaking':'idle';},200);

/* one-tap voice conversation with waveform */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const wave=el('div','nx-wave');wave.hidden=true;for(let i=0;i<24;i++)wave.appendChild(el('i'));form.before(wave);
let rec=null,stream=null,ctx=null,raf=0;
function stop(){listening=false;wave.hidden=true;wave.classList.remove('live');cancelAnimationFrame(raf);if(stream)stream.getTracks().forEach(t=>t.stop());if(ctx)ctx.close();stream=ctx=null;if(rec){const r=rec;rec=null;r.abort();}}
async function meter(){
  /* Real mic levels on desktop; phones keep the CSS animation to avoid competing for the mic. */
  if(!matchMedia('(pointer:fine)').matches||!navigator.mediaDevices)return;
  try{const s=await navigator.mediaDevices.getUserMedia({audio:true});if(!listening){s.getTracks().forEach(t=>t.stop());return;}
    stream=s;ctx=new AudioContext();const a=ctx.createAnalyser();a.fftSize=64;ctx.createMediaStreamSource(s).connect(a);const d=new Uint8Array(a.frequencyBinCount);wave.classList.add('live');
    (function draw(){a.getByteFrequencyData(d);[...wave.children].forEach((b,i)=>{b.style.height=4+d[i]/255*30+'px';});raf=requestAnimationFrame(draw);})();}catch(_){}
}
document.addEventListener('click',e=>{
  if(!mic||!mic.contains(e.target))return;e.preventDefault();e.stopImmediatePropagation();
  if(listening){stop();return;}
  if(!SR){note.textContent='Voice input is not supported in this browser. Please type your question.';return;}
  if(synth)synth.cancel();
  rec=new SR();rec.lang='en-IN';
  rec.onresult=ev=>{const t=ev.results[0][0].transcript;stop();spoken=true;input.value=t;form.requestSubmit();};
  rec.onerror=()=>{stop();note.textContent='I could not hear you. Check microphone permission or type instead.';};
  rec.onend=()=>{if(listening)stop();};
  listening=true;wave.hidden=false;rec.start();meter();
},true);
id('close').addEventListener('click',()=>{stop();if(synth)synth.cancel();});
})();
