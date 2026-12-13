'use strict';
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const app = express();
const PORT = Number(process.env.PORT || 3000);
const SITE_ORIGIN = process.env.SITE_ORIGIN || '';
app.disable('x-powered-by'); app.use(helmet()); app.use(express.json({limit:'12kb'}));
app.use('/api/', rateLimit({windowMs:15*60*1000,limit:30,standardHeaders:true,legacyHeaders:false}));
function clean(s,n=500){return typeof s==='string'?s.trim().slice(0,n):'';}
app.post('/api/assistant', async (req,res)=>{
 const question=clean(req.body && req.body.question,500);
 if(!question || question.length<2)return res.status(400).json({error:'Please enter a question.'});
 const system='You are the ASTRON website guide. Answer visitor questions using only these verified website facts: ASTRON is presented as a cinematic personal AI system focused on voice, vision, automation, memory and local intelligence, designed to run on the user’s machine. Feature availability depends on build/configuration. For current prices, tell users to check the website pricing cards; never invent prices. For installation requirements, direct users to the relevant product documentation. Do not invent guarantees, capabilities, policies, contact details or product claims. Be concise, friendly and transparent when information is unknown.';
 const key=process.env.AI_API_KEY;
 if(!key){
  const q=question.toLowerCase(); let answer='I do not have a verified answer to that specific question in the published website information yet. I can explain ASTRON’s listed features, getting started, or published pricing. The site owner can enable more flexible answers by configuring the secure AI backend.';
  if(/what is astron|about astron|what does astron do/.test(q))answer='ASTRON is presented on this website as a cinematic personal AI system focused on voice, vision, automation, memory and local intelligence, designed to run on your own machine.';
  else if(/feature|capabilit|what can it do|voice|vision|memory|automation/.test(q))answer='The website highlights voice assistance, vision tools, automation, memory and local AI. Exact capabilities depend on the specific ASTRON build and its configured components.';
  else if(/price|pricing|cost|free|₹|payment/.test(q))answer='Please check the pricing cards currently displayed on this website for the latest listed price and plan details. I will not guess prices or payment terms that may have changed.';
  else if(/get started|install|installation|download|how do i start/.test(q))answer='Use the Get Started buttons and follow the instructions on the relevant ASTRON page. Check the published requirements and choose the package that matches your device.';
  return res.json({answer,mode:'guide'});
 }
 try{
  const endpoint=(process.env.AI_API_URL||'https://api.openai.com/v1/chat/completions').replace(/\/$/,'');
  const model=process.env.AI_MODEL||'gpt-4o-mini';
  const upstream=await fetch(endpoint,{method:'POST',headers:{'Authorization':'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({model,temperature:0.3,max_tokens:350,messages:[{role:'system',content:system},{role:'user',content:question}] }),signal:AbortSignal.timeout(12000)});
  const payload=await upstream.json().catch(()=>({}));
  if(!upstream.ok)throw new Error('AI provider returned '+upstream.status);
  const answer=payload.choices&&payload.choices[0]&&payload.choices[0].message&&payload.choices[0].message.content;
  if(typeof answer!=='string'||!answer.trim())throw new Error('AI provider returned no answer');
  return res.json({answer:answer.trim().slice(0,3000),mode:'ai'});
 }catch(err){console.error('ASTRON assistant provider error:',err.message);return res.status(503).json({error:'Live AI is temporarily unavailable. Please try again.'});}
});

app.get('/api/health',(req,res)=>res.json({ok:true}));
if(SITE_ORIGIN)app.use((req,res,next)=>{res.setHeader('Access-Control-Allow-Origin',SITE_ORIGIN);res.setHeader('Vary','Origin');res.setHeader('Access-Control-Allow-Headers','Content-Type');res.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS');if(req.method==='OPTIONS')return res.sendStatus(204);next();});
app.listen(PORT,()=>console.log(`ASTRON assistant service listening on ${PORT}`));
