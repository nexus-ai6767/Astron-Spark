(function(){
  'use strict';
  const cfg=window.ASTRON_AUTH_CONFIG||{};
  const $=id=>document.getElementById(id);
  const overlay=$('astron-auth-overlay'),form=$('astron-auth-form'),message=$('astron-auth-message');
  if(!overlay||!form)return;
  let mode='login',client=null,user=null;
  const configured=cfg.supabaseUrl&&cfg.supabaseAnonKey&&!/^YOUR_/.test(cfg.supabaseUrl)&&!/^YOUR_/.test(cfg.supabaseAnonKey);
  function say(text,error){message.textContent=text||'';message.classList.toggle('is-error',!!error);}
  function open(){overlay.hidden=false;document.body.classList.add('astron-auth-open');say('');}
  function close(){overlay.hidden=true;document.body.classList.remove('astron-auth-open');}
  function setMode(next){
    mode=next;const signup=mode==='signup',reset=mode==='reset';
    $('astron-auth-title').textContent=signup?'Create your ASTRON ID':reset?'Reset your password':'Welcome back.';
    $('astron-auth-sub').textContent=signup?'One account for your ASTRON experience.':reset?'We’ll email you a secure password-reset link.':'Sign in to your ASTRON account.';
    $('astron-auth-name').hidden=!signup;$('astron-auth-name-label').hidden=!signup;
    $('astron-auth-name').required=signup;
    $('astron-auth-password').hidden=reset;$('astron-auth-password-label').hidden=reset;
    $('astron-auth-password').required=!reset;
    $('astron-auth-password').autocomplete=signup?'new-password':'current-password';
    $('astron-auth-submit').textContent=signup?'Create account':reset?'Send reset link':'Sign in';
    $('astron-auth-google').hidden=reset;$('astron-auth-forgot').hidden=signup||reset;
    $('astron-auth-switch').hidden=reset;
    $('astron-auth-switch').innerHTML=signup?'Already have an account? <button type="button" id="astron-auth-mode">Sign in</button>':'New to ASTRON? <button type="button" id="astron-auth-mode">Create an account</button>';
    $('astron-auth-mode').addEventListener('click',()=>setMode(signup?'login':'signup'));
    say('');
  }
  function showUser(u){
    user=u;
    window.ASTRON_AUTH_STATE={user:u||null,client:client};
    window.dispatchEvent(new CustomEvent('astron:auth-changed',{detail:{user:u||null,client:client}}));
    const signed=!!u;
    $('astron-account-open').textContent=signed?'My account':'Sign in';
    const mobileAccount=$('astron-account-open-mobile');if(mobileAccount)mobileAccount.textContent=signed?'My account':'Sign in / Create account';
    $('astron-auth-form').hidden=signed;$('astron-auth-google').hidden=signed;
    $('astron-auth-forgot').hidden=true;$('astron-auth-switch').hidden=true;
    $('astron-auth-signout').hidden=!signed;$('astron-auth-user').hidden=!signed;
    $('astron-auth-user').textContent=signed?'Signed in as '+(u.email||'your ASTRON account'):'';
    if(signed){$('astron-auth-title').textContent='Your ASTRON ID';$('astron-auth-sub').textContent='Your account is connected.';}
    else setMode('login');
  }
  window.ASTRON_AUTH={getClient:()=>client,getUser:()=>user,open,close};
  async function init(){
    if(!configured){say('Account setup is not connected yet. Add your Supabase URL and public anon key in auth-config.js.',true);return;}
    if(!window.supabase||!window.supabase.createClient){say('Authentication library could not load. Check your internet connection and refresh.',true);return;}
    client=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
    const {data}=await client.auth.getSession();showUser(data.session&&data.session.user);
    client.auth.onAuthStateChange((_event,session)=>showUser(session&&session.user));
  }
  $('astron-account-open').addEventListener('click',open);
  const mobileAccountButton=$('astron-account-open-mobile');if(mobileAccountButton)mobileAccountButton.addEventListener('click',()=>{open();const m=$('mobile-nav');if(m)m.hidden=true;});
  $('astron-auth-close').addEventListener('click',close);
  overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!overlay.hidden)close();});
  $('astron-auth-mode').addEventListener('click',()=>setMode(mode==='signup'?'login':'signup'));
  $('astron-auth-forgot').addEventListener('click',()=>setMode('reset'));
  $('astron-auth-google').addEventListener('click',async()=>{
    if(!client){say('Connect Supabase first in auth-config.js.',true);return;}
    const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:window.location.origin+window.location.pathname}});
    if(error)say(error.message,true);
  });
  $('astron-auth-signout').addEventListener('click',async()=>{if(client){const {error}=await client.auth.signOut();if(error)say(error.message,true);else{say('You have signed out.');setMode('login');}}});
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(!client){say('Connect Supabase first in auth-config.js.',true);return;}
    const email=$('astron-auth-email').value.trim(),password=$('astron-auth-password').value,name=$('astron-auth-name').value.trim();
    const submit=$('astron-auth-submit');submit.disabled=true;say('Please wait…');
    try{
      let result;
      if(mode==='signup')result=await client.auth.signUp({email,password,options:{data:{full_name:name},emailRedirectTo:window.location.origin+window.location.pathname}});
      else if(mode==='reset')result=await client.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+window.location.pathname});
      else result=await client.auth.signInWithPassword({email,password});
      if(result.error)throw result.error;
      if(mode==='signup')say('Account created. Check your email to verify your address before signing in.');
      else if(mode==='reset')say('If an account exists for this email, a password-reset link has been sent.');
      else{say('Signed in successfully.');setTimeout(close,650);}
    }catch(err){say(err.message||'Something went wrong. Please try again.',true);}
    finally{submit.disabled=false;}
  });
  init().catch(()=>say('Could not initialize ASTRON ID. Please refresh and try again.',true));
  setMode('login');
})();
