/* Ask visitors to sign in before any edition download.
   This guides visitors in the browser; it does not protect the files themselves. */
(function(){
  'use strict';
  const KEY='astron-pending-download';
  const SEL='a[href$=".zip"],a[href$=".apk"]';
  const note=t=>{const m=document.getElementById('astron-auth-message');if(m)m.textContent=t;};
  const signedIn=()=>!!(window.ASTRON_AUTH_STATE&&window.ASTRON_AUTH_STATE.user);
  const store={get(){try{return sessionStorage.getItem(KEY);}catch(_){return null;}},set(v){try{v?sessionStorage.setItem(KEY,v):sessionStorage.removeItem(KEY);}catch(_){}}};
  function check(e){
    const a=e.target.closest&&e.target.closest(SEL);
    if(!a||signedIn())return;
    e.preventDefault();e.stopImmediatePropagation();
    store.set(a.getAttribute('href'));
    if(window.ASTRON_AUTH&&window.ASTRON_AUTH.open){window.ASTRON_AUTH.open();note('Please sign in or create an account to download.');}
    else alert('Sign-in is still loading or unavailable. Please refresh the page and try again.');
  }
  document.addEventListener('click',check,true);
  document.addEventListener('auxclick',check,true);
  /* After sign-in (including the return from Google), offer the file they chose. */
  function resume(){
    const href=store.get();
    if(!href||!signedIn())return;
    const a=[...document.querySelectorAll(SEL)].find(x=>x.getAttribute('href')===href);
    store.set(null);
    if(!a)return;
    const old=document.getElementById('astron-resume');if(old)old.remove();
    const b=a.cloneNode(false);b.id='astron-resume';b.className='btn btn-primary';b.textContent='Signed in. Tap to download your file';
    b.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:220;max-width:calc(100vw - 32px)';
    b.addEventListener('click',()=>setTimeout(()=>b.remove(),300));
    document.body.appendChild(b);
    const x=document.getElementById('astron-auth-overlay');if(x)x.hidden=true;document.body.classList.remove('astron-auth-open');
  }
  window.addEventListener('astron:auth-changed',()=>setTimeout(resume,0));
  addEventListener('load',resume);
})();
