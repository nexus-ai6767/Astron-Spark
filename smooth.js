/* Gliding mouse-wheel and trackpad scrolling. Phones keep their own native momentum.
   To change the feel, edit lerp: lower is more slippery, higher is tighter (0.05 to 0.15). */
(function(){
  'use strict';
  if(!window.Lenis||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const OWN='#astron-assistant-panel,#astron-auth-overlay,.mobile-nav,dialog,[role="dialog"],textarea,select,pre';
  function prevent(node){
    if(node.matches&&node.matches(OWN))return true;
    /* leave other inner scroll boxes alone */
    return node!==document.body&&node!==document.documentElement&&node.scrollHeight>node.clientHeight+1&&/(auto|scroll)/.test(getComputedStyle(node).overflowY);
  }
  const lenis=new window.Lenis({lerp:0.05,wheelMultiplier:1,smoothWheel:true,syncTouch:false,prevent});
  document.documentElement.style.scrollBehavior='auto';
  requestAnimationFrame(function raf(t){lenis.raf(t);requestAnimationFrame(raf);});
  document.addEventListener('click',e=>{
    if(e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey)return;
    const a=e.target.closest('a[href^="#"]');if(!a)return;
    const id=a.getAttribute('href').slice(1),t=id&&document.getElementById(id);if(!t)return;
    e.preventDefault();history.pushState(null,'','#'+id);
    const nav=document.querySelector('.nav');
    setTimeout(()=>lenis.scrollTo(t,{offset:-((nav?nav.offsetHeight:0)+28),duration:1.4}),0);
  });
})();
