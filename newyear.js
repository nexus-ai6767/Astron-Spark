/* ASTRON New Year celebration: animated rockets with rising trails and particle bursts. */
(function(){
  var d=new Date(),m=d.getMonth(),day=d.getDate();
  var active=(m===11&&day===31)||(m===0&&day<=7)||/[?&]newyear=1(?:&|$)/.test(location.search);
  if(!active)return;
  document.documentElement.classList.add('newyear');
  var year=m===11?d.getFullYear()+1:d.getFullYear();
  var nav=document.querySelector('.nav, .simple-nav');
  var banner=document.createElement('div');
  banner.className='newyear-banner';banner.setAttribute('role','img');banner.setAttribute('aria-label','ASTRON wishes you a Happy New Year '+year);
  var bannerImage=document.createElement('img');bannerImage.className='newyear-banner-image';bannerImage.src='astron-newyear-banner.webp';bannerImage.alt='ASTRON New Year celebration banner with fireworks, a festive city skyline and the year '+year;banner.appendChild(bannerImage);
  if(nav&&nav.parentNode)nav.parentNode.insertBefore(banner,nav);else document.body.insertBefore(banner,document.body.firstChild);
  var hero=document.querySelector('.hero-copy');
  if(hero){var greet=document.createElement('p');greet.className='newyear-greet';greet.textContent='✨ New year. New ideas. New possibilities.';hero.insertBefore(greet,hero.firstChild)}
  var footer=document.querySelector('footer');
  if(footer){var foot=document.createElement('p');foot.className='newyear-greet newyear-foot';foot.textContent='🎇 Happy New Year '+year+' — from ASTRON';footer.appendChild(foot)}
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;

  /* Fireworks are drawn only over the banner: rockets visibly travel upward,
     leave fading trails, then burst into expanding sparks affected by gravity. */
  var canvas=document.createElement('canvas');canvas.id='newyear-fireworks';canvas.setAttribute('aria-hidden','true');banner.appendChild(canvas);
  var c=canvas.getContext('2d'),w=0,h=0,rockets=[],sparks=[],last=0,nextLaunch=0;
  /* Audio is opt-in because browsers block autoplay. */
  var audioCtx=null,soundOn=false;
  var soundButton=document.createElement('button');soundButton.type='button';soundButton.className='newyear-sound-toggle';soundButton.textContent='🔇 Sound off';soundButton.setAttribute('aria-pressed','false');soundButton.setAttribute('aria-label','Enable fireworks sound');banner.appendChild(soundButton);
  soundButton.addEventListener('click',function(){
    var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    if(!audioCtx)audioCtx=new AC();
    if(audioCtx.state==='suspended')audioCtx.resume();
    soundOn=!soundOn;soundButton.textContent=soundOn?'🔊 Sound on':'🔇 Sound off';soundButton.setAttribute('aria-pressed',String(soundOn));soundButton.setAttribute('aria-label',soundOn?'Mute fireworks sound':'Enable fireworks sound');
    if(soundOn)playCrack(0.45);
  });
  function playCrack(intensity){if(!soundOn||!audioCtx)return;var now=audioCtx.currentTime, gain=audioCtx.createGain();gain.gain.setValueAtTime(0.0001,now);gain.gain.exponentialRampToValueAtTime(0.16*intensity,now+0.012);gain.gain.exponentialRampToValueAtTime(0.0001,now+0.32);gain.connect(audioCtx.destination);
    var length=Math.floor(audioCtx.sampleRate*0.28),buffer=audioCtx.createBuffer(1,length,audioCtx.sampleRate),data=buffer.getChannelData(0);for(var k=0;k<length;k++){var fade=1-k/length;data[k]=(Math.random()*2-1)*fade*fade;}var noise=audioCtx.createBufferSource();noise.buffer=buffer;var filter=audioCtx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1800+Math.random()*1400;noise.connect(filter);filter.connect(gain);noise.start(now);noise.stop(now+0.29);
    var boom=audioCtx.createOscillator(),bg=audioCtx.createGain();boom.type='sine';boom.frequency.setValueAtTime(105+Math.random()*65,now);boom.frequency.exponentialRampToValueAtTime(42,now+0.22);bg.gain.setValueAtTime(0.11*intensity,now);bg.gain.exponentialRampToValueAtTime(0.0001,now+0.24);boom.connect(bg);bg.connect(audioCtx.destination);boom.start(now);boom.stop(now+0.25);
  }
  var colors=['#ffd166','#ff5d73','#66d9ff','#c49bff','#fff1a8','#64e6b5'];
  function resize(){var r=Math.min(window.devicePixelRatio||1,2),rect=banner.getBoundingClientRect();w=Math.max(1,rect.width);h=Math.max(1,rect.height);canvas.width=Math.round(w*r);canvas.height=Math.round(h*r);c.setTransform(r,0,0,r,0,0)}
  function launch(){var x=w*(.12+Math.random()*.76),targetY=h*(.12+Math.random()*.48);rockets.push({x:x,y:h+4,px:x,py:h+4,vx:(Math.random()-.5)*1.1,vy:-(3.2+Math.random()*2.2),targetY:targetY,color:colors[(Math.random()*colors.length)|0],trail:[]})}
  function burst(x,y,color){playCrack(0.65+Math.random()*0.35);var n=48+((Math.random()*28)|0),base=Math.random()*Math.PI*2;for(var i=0;i<n;i++){var a=base+i/n*Math.PI*2+(Math.random()-.5)*.12,s=1.1+Math.random()*3.1;sparks.push({x:x,y:y,px:x,py:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:38+Math.random()*28,max:66,size:1+Math.random()*1.8,color:Math.random()<.18?'#ffffff':color,drag:.982+Math.random()*.012})}}
  function frame(t){var dt=Math.min((t-last)/16.67,2)||1;last=t;c.clearRect(0,0,w,h);
    if(t>nextLaunch){launch();nextLaunch=t+480+Math.random()*520}
    for(var i=rockets.length-1;i>=0;i--){var q=rockets[i];q.px=q.x;q.py=q.y;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=.018*dt;q.trail.push({x:q.x,y:q.y});if(q.trail.length>9)q.trail.shift();c.lineWidth=2;c.strokeStyle=q.color;c.globalAlpha=.75;c.beginPath();q.trail.forEach(function(p,j){if(j)c.lineTo(p.x,p.y);else c.moveTo(p.x,p.y)});c.stroke();c.globalAlpha=1;c.fillStyle='#fff7d1';c.shadowBlur=12;c.shadowColor=q.color;c.beginPath();c.arc(q.x,q.y,2.2,0,Math.PI*2);c.fill();c.shadowBlur=0;if(q.y<=q.targetY||q.vy>=-.15){burst(q.x,q.y,q.color);rockets.splice(i,1)}}
    for(var j=sparks.length-1;j>=0;j--){var p=sparks[j];p.px=p.x;p.py=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.pow(p.drag,dt);p.vy=p.vy*Math.pow(p.drag,dt)+.045*dt;p.life-=dt;var alpha=Math.max(0,p.life/p.max);c.globalAlpha=alpha;c.strokeStyle=p.color;c.lineWidth=p.size;c.beginPath();c.moveTo(p.px,p.py);c.lineTo(p.x,p.y);c.stroke();if(p.life<=0||p.y>h+12)sparks.splice(j,1)}
    c.globalAlpha=1;requestAnimationFrame(frame)}
  if('ResizeObserver'in window){new ResizeObserver(resize).observe(banner)}else addEventListener('resize',resize);resize();nextLaunch=performance.now()+150;requestAnimationFrame(frame);
})();
