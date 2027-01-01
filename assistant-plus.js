/* Assistant extras: shortcuts, follow-up questions, typing state, expand and reset. */
(function(){
  'use strict';
  const $=id=>document.getElementById('astron-assistant-'+id);
  const panel=$('panel'),box=$('messages'),chips=$('suggestions'),close=$('close'),input=$('input');
  if(!panel||!box||!chips||!close)return;
  const topics=[
    [/android|apk|phone/i,[['Android download','#astron-android-download']],['Will my PC run it?','Which edition should I choose?']],
    [/price|pric|cost|free|pay|edition|nova|prime|which/i,[['Compare editions','#pricing']],['What is the refund policy?','How do I get started?']],
    [/refund|cancel/i,[['Refund policy','refund.html']],['What are the prices?','How can I get support?']],
    [/install|download|start|setup|set up/i,[['Setup guide','setup.html'],['Downloads','#downloads']],['Will my PC run it?','Is there an Android app?']],
    [/require|hardware|windows|\bpc\b|computer|run it/i,[['Check my system','#compatibility']],['How do I get started?','Is there an Android app?']],
    [/privacy|data|offline/i,[['Privacy policy','privacy.html']],['What features does it have?','How do I get started?']],
    [/feature|voice|vision|memory|automat|what is|about/i,[['See features','#capabilities'],['Try the command lab','#command-playground']],['What are the prices?','How do I get started?']],
    [/custom/i,[['Custom build','custom.html']],['What are the prices?','Who made ASTRON?']],
    [/support|help|problem|error|contact/i,[['Documentation','docs.html'],['FAQ','#faq']],['How do I get started?','What is the refund policy?']]
  ];
  const first=chips.innerHTML;
  const make=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;return e;};
  function setChips(list){chips.replaceChildren(...list.map(t=>{const b=make('button','',t);b.type='button';return b;}));}
  let done=null,timer;
  function update(){
    box.querySelectorAll('.as-assistant-msg.bot').forEach(m=>m.classList.toggle('typing',/^Checking ASTRON/.test(m.textContent)));
    const users=box.querySelectorAll('.as-assistant-msg.user'),bots=box.querySelectorAll('.as-assistant-msg.bot');
    const q=users[users.length-1],a=bots[bots.length-1];
    if(!q||!a||a===done||a.dataset.local||a.classList.contains('typing')||!(q.compareDocumentPosition(a)&4))return;
    done=a;
    const t=topics.find(x=>x[0].test(q.textContent));
    if(!t)return;
    const row=make('div','as-actions');
    t[1].forEach(([label,href])=>{const l=make('a','',label);l.href=href;
      l.addEventListener('click',()=>{if(href[0]==='#'&&innerWidth<=700)close.click();});row.appendChild(l);});
    a.after(row);setChips(t[2]);box.scrollTop=box.scrollHeight;
  }
  new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(update,60);}).observe(box,{childList:true,subtree:true,characterData:true});
  function tool(label,fn){const b=make('button','as-tool',label);b.type='button';b.addEventListener('click',()=>fn(b));close.before(b);}
  tool('Clear',()=>{while(box.children.length>1)box.lastElementChild.remove();chips.innerHTML=first;done=null;input.focus();});
  tool('Expand',b=>{b.textContent=panel.classList.toggle('wide')?'Shrink':'Expand';});
})();

/* Move the menu bar below the seasonal banner while the banner is on screen. */
(function(){
  'use strict';
  function place(){
    const b=document.querySelector('.newyear-banner');
    document.documentElement.style.setProperty('--banner-bottom',(b?Math.max(0,b.getBoundingClientRect().bottom):0)+'px');
  }
  addEventListener('scroll',place,{passive:true});addEventListener('resize',place);addEventListener('load',place);place();
})();
