/* Ask visitors to sign in before any edition download.
   This guides visitors in the browser; it does not protect the files themselves. */
(function(){
  'use strict';
  const KEY='astron-pending-download';
  const SEL='a[href$=".zip"],a[href$=".apk"]';
  const PAY='a[href^="upi:"],a[href="#astro-prime-payment"],.astron-upi-qr';
  const note=t=>{const m=document.getElementById('astron-auth-message');if(m)m.textContent=t;};
  /* Also read the saved Supabase session, in case an older cached auth.js is still running. */
  function saved(){
    try{
      const ref=new URL(window.ASTRON_AUTH_CONFIG.supabaseUrl).hostname.split('.')[0];
      const v=JSON.parse(localStorage.getItem('sb-'+ref+'-auth-token'));
      return !!(v&&v.user&&(v.refresh_token||v.expires_at*1000>Date.now()));
    }catch(_){return false;}
  }
  const signedIn=()=>window.ASTRON_AUTH_STATE?!!window.ASTRON_AUTH_STATE.user:saved();
  const store={get(){try{return sessionStorage.getItem(KEY);}catch(_){return null;}},set(v){try{v?sessionStorage.setItem(KEY,v):sessionStorage.removeItem(KEY);}catch(_){}}};
  function check(e){
    const a=e.target.closest&&e.target.closest(SEL);
    if(!a||signedIn())return;
    store.set(a.getAttribute('href'));
    ask(e);
  }
  function ask(e){
    e.preventDefault();e.stopImmediatePropagation();
    if(window.ASTRON_AUTH&&window.ASTRON_AUTH.open){window.ASTRON_AUTH.open();note('Please sign in or create an account to continue.');}
    else alert('Sign-in could not load. Please refresh the page and try again.');
  }
  function pay(e){if(!signedIn()&&e.target.closest&&e.target.closest(PAY))ask(e);}
  document.addEventListener('click',pay,true);
  document.addEventListener('auxclick',pay,true);
  /* Every form needs sign-in, except the sign-in form itself and the guide chat. */
  document.addEventListener('submit',e=>{if(!signedIn()&&!/^astron-(auth|assistant)-form$/.test(e.target.getAttribute('id')))ask(e);},true);
  const flag=()=>document.documentElement.classList.toggle('signed-in',signedIn());
  window.addEventListener('astron:auth-changed',flag);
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
  addEventListener('load',()=>{flag();resume();});
})();
