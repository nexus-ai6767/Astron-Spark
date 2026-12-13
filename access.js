(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const requestBtn=$('astron-pro-request'),statusEl=$('astron-pro-status'),desc=$('astron-access-description'),userEl=$('astron-access-user'),adminLink=$('astron-admin-link');
  if(!requestBtn&&!document.querySelector('[data-astron-download]'))return;
  let currentUser=null,client=null,busy=false,pendingPortal=false;
  const downloadList=document.querySelector('#downloads .dl-list'),verifyGrid=document.querySelector('#downloads .verify-grid');
  function setPortalVisible(visible){if(downloadList)downloadList.hidden=!visible;if(verifyGrid)verifyGrid.hidden=!visible;}
  const functionsBase=(window.ASTRON_AUTH_CONFIG?.supabaseUrl||'').replace(/\/$/,'')+'/functions/v1/';
  function say(message,state){if(statusEl){statusEl.textContent=message;statusEl.dataset.state=state||'';}}
  function openAuth(){window.ASTRON_AUTH?.open?.();}
  async function callFunction(name,body){
    if(!client)throw new Error('Authentication is not ready. Please refresh the page.');
    const {data:{session},error}=await client.auth.getSession();
    if(error||!session?.access_token)throw new Error('Please sign in to your ASTRON ID first.');
    const response=await fetch(functionsBase+name,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+session.access_token,'apikey':window.ASTRON_AUTH_CONFIG.supabaseAnonKey},body:JSON.stringify(body||{})});
    const payload=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(payload.error||'The request could not be completed.');
    return payload;
  }
  function renderStatus(data){
    const state=data?.status||'none';
    if(!requestBtn)return;
    requestBtn.disabled=false;
    requestBtn.hidden=false;
    if(state==='pending'){requestBtn.dataset.action='request';requestBtn.textContent='Request Pending';requestBtn.disabled=true;say('Your Pro access request is waiting for administrator review.');}
    else if(state==='approved'){requestBtn.dataset.action='download';requestBtn.textContent='Download ASTRON Pro';requestBtn.disabled=false;requestBtn.dataset.action='download';say('Your ASTRON Pro access is approved.');}
    else if(state==='rejected'){requestBtn.dataset.action='request';requestBtn.textContent='Request Rejected';requestBtn.disabled=true;say('Your request was rejected. Please contact ASTRON support if you need clarification.','error');}
    else if(state==='revoked'){requestBtn.dataset.action='request';requestBtn.textContent='Pro Access Revoked';requestBtn.disabled=true;say('Your Pro entitlement has been revoked. New Pro download links are disabled.','error');}
    else{requestBtn.dataset.action='request';requestBtn.textContent='Request Pro Access';requestBtn.disabled=false;requestBtn.dataset.action='request';say('Request Pro access with one click.');}
  }
  async function refresh(){
    if(!currentUser||!client){setPortalVisible(false);if(requestBtn){requestBtn.disabled=false;requestBtn.textContent='Request Pro Access';requestBtn.dataset.action='request';}say('Sign in to view your Pro access status.');if(location.hash==='#downloads')openAuth();if(desc)desc.textContent='Sign in with your ASTRON ID to access authenticated downloads and request ASTRON Pro.';if(userEl)userEl.hidden=true;if(adminLink)adminLink.hidden=true;return;}
    if(!currentUser.email_confirmed_at){setPortalVisible(false);say('Please verify your email address before accessing downloads.','error');if(requestBtn)requestBtn.disabled=true;return;}
    setPortalVisible(true);if(pendingPortal){pendingPortal=false;document.getElementById('downloads')?.scrollIntoView({behavior:'smooth'});}
    if(desc)desc.textContent='Your account is signed in. Free downloads are available, and your Pro approval status is shown here.';
    if(userEl){userEl.hidden=false;userEl.textContent=currentUser.email||currentUser.id;}
    try{const data=await callFunction('my-access',{});renderStatus(data);if(adminLink)adminLink.hidden=!data.is_admin;}
    catch(e){say(e.message,'error');if(requestBtn)requestBtn.disabled=true;}
  }
  async function download(product){
    if(!currentUser){openAuth();say('Sign in to access ASTRON downloads.');return;}
    const buttons=[...document.querySelectorAll('[data-astron-download]')];buttons.forEach(b=>b.disabled=true);
    try{say('Checking access and preparing a secure download…');const data=await callFunction('protected-download',{product});if(!data.url)throw new Error('The download service did not return a link.');window.location.assign(data.url);say('Your secure download is ready.','success');}
    catch(e){say(e.message,'error');if(/sign in/i.test(e.message))openAuth();}
    finally{buttons.forEach(b=>b.disabled=false);}
  }
  document.addEventListener('click',e=>{const portalLink=e.target.closest('a[href="#downloads"]');if(portalLink&&!currentUser){e.preventDefault();pendingPortal=true;openAuth();say('Sign in or create an ASTRON ID to open the download portal.');return;}const b=e.target.closest('[data-astron-download]');if(b){e.preventDefault();download(b.dataset.astronDownload);}});
  if(requestBtn)requestBtn.addEventListener('click',async()=>{
    if(!currentUser){openAuth();say('Sign in before requesting Pro access.');return;}
    if(requestBtn.dataset.action==='download'){download('pro');return;}
    if(busy)return;busy=true;requestBtn.disabled=true;say('Submitting your Pro access request…');
    try{await callFunction('pro-access-request',{});await refresh();say('Your Pro access request has been submitted.','success');}
    catch(e){say(e.message,'error');requestBtn.disabled=false;}
    finally{busy=false;}
  });
  window.addEventListener('astron:auth-changed',e=>{currentUser=e.detail?.user||null;client=e.detail?.client||window.ASTRON_AUTH?.getClient?.()||null;refresh();});
  const wait=setInterval(()=>{if(window.ASTRON_AUTH_STATE){clearInterval(wait);currentUser=window.ASTRON_AUTH_STATE.user;client=window.ASTRON_AUTH_STATE.client;refresh();}},100);
  setTimeout(()=>clearInterval(wait),10000);
})();
