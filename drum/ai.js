// Claude 밖에서 악보 읽기: 사용자가 넣은 API 키로 Anthropic API를 직접 부른다. 키는 이 기기에만 저장
{
const K='ds-key',get=()=>{try{return localStorage.getItem(K)||''}catch{return''}};
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=no;r.readAsDataURL(b)});
async function json(prompt,{images=[],signal}={}){
  const content=[...await Promise.all(images.map(async b=>({type:'image',source:{type:'base64',media_type:'image/jpeg',data:await b64(b)}}))),{type:'text',text:prompt}];let r;
  try{r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal,headers:{'content-type':'application/json','x-api-key':get(),'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:'claude-opus-5-6',max_tokens:16000,messages:[{role:'user',content}]})})}
  catch(e){throw{code:signal?.aborted?'cancelled':'upstream_error'}}
  if(!r.ok)throw{code:r.status==401||r.status==403?'not_granted':r.status==429||r.status==402||r.status==400?'rate_limited':'upstream_error'};
  let t='';try{const d=await r.json();if(d.stop_reason=='refusal')throw{code:'refused'};t=(d.content||[]).filter(c=>c.type=='text').map(c=>c.text).join('')}catch(e){throw e?.code&&typeof e.code=='string'?e:{code:signal?.aborted?'cancelled':'upstream_error'}}
  const f=t.match(/```(?:json)?\s*([\s\S]*?)```/);for(const x of[t,f&&f[1],t.slice(t.indexOf('{'),t.lastIndexOf('}')+1)])try{if(x)return JSON.parse(x)}catch{}
  throw{code:'invalid_json',text:t};
}
window.claude={use:async n=>n=='sample'&&get()?Object.assign(()=>{},{json,limits:async()=>({images:{maxCount:3}})}):null};
addEventListener('DOMContentLoaded',()=>{const $=i=>document.getElementById(i),say=()=>$('kmsg').textContent=get()?'키가 저장되어 있어요.':'';say();
  Object.assign(MSG,{not_granted:'API 키가 맞지 않아요. 키를 확인해 주세요.',rate_limited:'지금은 읽을 수 없어요. API 크레딧이 남아 있는지 확인하고 잠시 뒤 다시 해 주세요.'});
  $('kf').onsubmit=e=>{e.preventDefault();const v=$('key').value.trim();if(!v)return;try{localStorage.setItem(K,v)}catch{}$('key').value='';say()};
  $('kdel').onclick=()=>{try{localStorage.removeItem(K)}catch{}$('kmsg').textContent='지웠어요.'}});
}
