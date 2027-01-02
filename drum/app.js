{
const KITS={"nk":{"kn":[[0.302,0.55],[0.8724,0.55]],"ka":[[1.4429,0.55],[2.0133,0.55]],"sn":[[2.5837,0.75],[3.3541,0.75],[4.1245,0.75]],"sa":[[4.8949,0.75],[5.6653,0.75],[6.4357,0.75]],"gn":[[7.2061,0.4],[7.6265,0.4],[8.0469,0.4],[8.4673,0.4],[8.8878,0.4],[9.3082,0.4]],"in":[[9.7286,0.45]],"xn":[[10.199,0.24],[10.4594,0.24],[10.7198,0.24]],"xa":[[10.9802,0.24],[11.2406,0.24]],"on":[[11.501,0.95]],"oa":[[12.4714,0.95]],"pn":[[13.4418,0.28]],"rn":[[13.7422,1.5],[15.2627,1.5]],"ra":[[16.7831,1.5]],"bn":[[18.3035,1.4]],"cn":[[19.7239,2.4]],"ca":[[22.1443,2.4]],"tn":[[24.5647,0.8]],"ta":[[25.3851,0.8]],"mn":[[26.2055,0.95]],"ma":[[27.1759,0.95]],"fn":[[28.1463,1.15]],"fa":[[29.3167,1.15]]},"dr":{"kn":[[0.302,0.55],[0.8724,0.55]],"ka":[[1.4429,0.55],[2.0133,0.55]],"sn":[[2.5837,0.75],[3.3541,0.75],[4.1245,0.75]],"sa":[[4.8949,0.75],[5.6653,0.75],[6.4357,0.75]],"gn":[[7.2061,0.4],[7.6265,0.4],[8.0469,0.4],[8.4673,0.4],[8.8878,0.4],[9.3082,0.4]],"in":[[9.7286,0.45]],"xn":[[10.199,0.24],[10.4594,0.24],[10.7198,0.24]],"xa":[[10.9802,0.24],[11.2406,0.24]],"on":[[11.501,0.95]],"oa":[[12.4714,0.95]],"pn":[[13.4418,0.28]],"rn":[[13.7422,1.5],[15.2627,1.5]],"ra":[[16.7831,1.5]],"bn":[[18.3035,1.4]],"cn":[[19.7239,2.4]],"ca":[[22.1443,2.4]],"tn":[[24.5647,0.8]],"ta":[[25.3851,0.8]],"mn":[[26.2055,0.95]],"ma":[[27.1759,0.95]],"fn":[[28.1463,1.15]],"fa":[[29.3167,1.15]]},"tt":{"kn":[[0.302,0.412],[0.7349,0.412]],"ka":[[1.1678,0.412],[1.6007,0.412]],"sn":[[2.0337,0.375],[2.429,0.375],[2.8244,0.375]],"sa":[[3.2198,0.375],[3.6152,0.375],[4.0106,0.375]],"gn":[[4.406,0.4],[4.8264,0.4],[5.2468,0.4],[5.6673,0.4],[6.0877,0.4],[6.5081,0.4]],"in":[[6.9285,0.45]],"xn":[[7.3989,0.24],[7.6593,0.24],[7.9197,0.24]],"xa":[[8.1801,0.24],[8.4405,0.24]],"on":[[8.7009,0.76]],"oa":[[9.4813,0.76]],"pn":[[10.2617,0.28]],"rn":[[10.5622,1.5],[12.0826,1.5]],"ra":[[13.603,1.5]],"bn":[[15.1234,1.4]],"cn":[[16.5438,2.04]],"ca":[[18.6042,2.04]],"tn":[[20.6646,0.56]],"ta":[[21.245,0.56]],"mn":[[21.8254,0.665]],"ma":[[22.5107,0.665]],"fn":[[23.1961,0.805]],"fa":[[24.0215,0.805]]}};
const SND=[['nk','스튜디오'],['dr','따뜻하게'],['tt','타이트']];
const $=i=>document.getElementById(i),copy=o=>JSON.parse(JSON.stringify(o));
const jget=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
// ---- 내 악보: 이 기기에 저장하고, Claude 안에서는 내 계정에도 저장한다. 다른 사람에게는 보이지 않는다
const DEMO={id:'demo',title:'기본 8비트 (예시)',bpm:80,num:4,den:4,swing:0,sec:[],rep:{s:[],e:[],f:[]},chk:[],line:[],at:0,sync:true,
  bars:[['Ck x','xs x','xk xk','xs x'],['xk x','xs x','xk xk','xs xo'],['xk x','xs x','xk xk','xs x'],['xk x','xs x','s s t t','m m f f']]};
let lib=jget('ds-lib',{}),gone=jget('ds-gone',[]),col=null,me='';if(!lib.demo||lib.demo.at==0)lib.demo=DEMO;
const mine=s=>s.id!='demo';
const valid=s=>s&&Array.isArray(s.bars)&&s.bars.length&&s.bars.every(b=>Array.isArray(b)&&b.length)&&s.num>0&&s.den>0;
const nums=x=>(Array.isArray(x)?x:[]).filter(Number.isInteger);
// 남이 저장한 값도 들어오므로 모든 칸을 정해진 형태로 바꾼다
const tidy=s=>{const o={id:String(s.id||''),title:String(s.title||'').slice(0,80),bpm:+s.bpm>=30&&+s.bpm<=220?Math.round(+s.bpm):0,num:Math.max(1,Math.min(12,Math.round(+s.num)||4)),den:+s.den==8?8:4,swing:[8,16].includes(+s.swing)?+s.swing:0,
  sec:(Array.isArray(s.sec)?s.sec:[]).filter(q=>Number.isInteger(q?.bar)).map(q=>({bar:q.bar,name:String(q.name||'').slice(0,16)})),rep:{s:nums(s.rep?.s),e:nums(s.rep?.e),f:nums(s.rep?.f)},chk:nums(s.chk),line:nums(s.line),at:+s.at||0,by:String(s.by||''),sync:!!s.sync};if(Number.isFinite(s.pos))o.pos=s.pos;if(s.src){o.src=String(s.src).slice(0,64);o.srcAt=+s.srcAt||0}
  const nb=beatsOf(o);o.bars=s.bars.slice(0,500).map(b=>Array.from({length:nb},(_,i)=>cleanBeat(b[i])));return o};
for(const k in lib)valid(lib[k])?lib[k]=tidy(lib[k]):delete lib[k];
const pend={},busyDoc={};
// ---- 공용 악보: 주인이 고른 곡만 올라간다. 다른 사람은 '가져오기'에서 골라 자기 악보로 복사한다
let PUB=null,pubCol=null,boss=false;
const pubDoc=s=>{const {title,bpm,num,den,swing,sec,rep,bars,at,pos}=s;return{json:JSON.stringify({id:s.id,title,bpm,num,den,swing,sec,rep,bars,at,pos}),at}};
async function publish(id,on){if(!pubCol)return false;try{const s=lib[id];if(on&&s)await pubCol.doc(id).set(pubDoc(s));else await pubCol.doc(id).delete();return true}catch{return false}}
// 내 악보를 고치면 공용 사본도 따라간다. 중간에 끊겼던 것도 다음에 열 때 여기서 맞춰진다
function follow(){if(boss&&PUB&&col)for(const k in PUB){const s=lib[k];if(s?.sync&&s.at>PUB[k].at)publish(k,true)}}
// 공용 악보 전체를 구글 시트에 그대로 옮긴다. 웹앱은 이 시트를 읽는다. 늘 전체를 덮어쓰므로 다시 보내도 괜찮다
const SHEET='1IqPwTa_txDdrZw0jK_pauZdhU5xDqdz_-MnaTAiXZ4k',SHMAX=300;
let shT=0,shBusy=false,shTry=0;
const shSay=(t,again)=>{const p=$('syncmsg');p.textContent=t;if(again){const b=document.createElement('button');b.textContent='다시 보내기';b.style.marginInlineStart='8px';b.onclick=()=>{shTry=0;toSheet(0)};p.append(b)}};
const shRows=()=>{const L=Object.values(PUB).sort((x,y)=>(x.pos??-1)-(y.pos??-1)||y.at-x.at).slice(0,SHMAX),a=[['곡명','원래 속도','마디 수','악보 데이터 (앱이 자동으로 씁니다. 고치지 마세요)'],...L.map(s=>["'"+(s.title||'제목 없음'),s.bpm||'',s.bars.length,pubDoc(s).json])];while(a.length<=SHMAX)a.push(['','','','']);return a};
function toSheet(ms=600){if(!boss||!PUB)return;clearTimeout(shT);shT=setTimeout(async()=>{if(shBusy)return;const v=shRows(),key=JSON.stringify(v);if(jget('ds-sheet','')==key)return;
  shBusy=true;shSay('웹앱 공용 목록에 반영하는 중이에요.');let e=null;
  try{const m=await window.claude.use('mcp');if(!m)throw{code:'none'};await m.callTool('Google Sheets','update_values',{spreadsheetId:SHEET,range:'A1:D'+(SHMAX+1),values:v});jset('ds-sheet',key);shTry=0;shSay('웹앱 공용 목록에도 반영됐어요.')}catch(x){e=x||{}}
  shBusy=false;
  if(e){if(e.retryable&&shTry++<1){toSheet(Math.max(4000,+e.retryAfterMs||0));return}
    shSay(({needs_reauth:'구글 시트 연결이 풀려서 웹앱 공용 목록에 반영하지 못했어요. Claude 설정의 커넥터에서 Google Sheets를 다시 연결해 주세요.',server_not_connected:'Google Sheets 커넥터를 찾지 못해 웹앱 공용 목록에 반영하지 못했어요. Claude 설정의 커넥터를 확인해 주세요.',approval_required:'구글 시트 사용을 허용해야 웹앱 공용 목록에 반영돼요.',user_declined:'구글 시트 사용을 허용해야 웹앱 공용 목록에 반영돼요.',blocked_by_policy:'구글 시트 쓰기가 막혀 있어 웹앱 공용 목록에 반영하지 못했어요.'})[e.code]||'웹앱 공용 목록에 반영하지 못했어요. 인터넷 연결을 확인해 주세요.',true)}
  else toSheet()},ms)}
// 웹앱에서 시트를 읽는다
async function fromSheet(){const u='https://docs.google.com/spreadsheets/d/'+SHEET;
  for(const q of['/gviz/tq?tqx=out:csv&headers=1&tq=select%20D&_='+Date.now(),'/export?format=csv&_='+Date.now()])try{const r=await fetch(u+q,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout?.(8000)});if(!r.ok)continue;const t=await r.text();if(!t.includes('악보 데이터'))continue;
    const L=[];for(const m of t.matchAll(/"((?:[^"]|"")*)"/g)){if(m[1][0]!='{')continue;try{const s=JSON.parse(m[1].replace(/""/g,'"'));if(valid(s))L.push(tidy(s))}catch{}}
    jset('ds-pub',L);return L}catch{}
  return null}
async function push(id){if(!col||id=='demo')return;if(busyDoc[id]){pend[id]=1;return}busyDoc[id]=1;const s=lib[id],at=s?.at;
  try{if(s){const {sync,...d}=s;d.by=s.by||me;await col.doc(id).set({json:JSON.stringify(d),at,by:d.by});s.by=d.by;if(s.at==at)s.sync=true}else{await col.doc(id).delete()}
    if(boss&&PUB?.[id])await publish(id,!!s);if(boss&&PUB&&s&&PUB[id])follow()}
  catch{}
  busyDoc[id]=0;jset('ds-lib',lib);if(!$('home').hidden)home(true);if(pend[id]){pend[id]=0;push(id)}}
let tm={};const store=s=>{if(s.id=='demo'){delete lib.demo;s.id='s'+Date.now().toString(36);history.replaceState(null,'','#'+s.id);lib.demo=copy(DEMO)}s.at=Date.now();s.sync=false;lib[s.id]=s;jset('ds-lib',lib);clearTimeout(tm[s.id]);tm[s.id]=setTimeout(()=>push(s.id),800)};
const parse=x=>{try{const d=x.data(),s=JSON.parse(d.json);return valid(s)?{...tidy(s),id:x.id,by:String(d.by||s.by||''),sync:true}:null}catch{return null}};
if(document.documentElement.dataset.web)for(const k in lib)if(lib[k].sync&&k!='demo')delete lib[k]; // 예전 공용 목록에서 받아 둔 것은 지운다
(async()=>{try{const d=await window.claude?.use?.('db'),u=await window.claude?.use?.('user');if(!d)return;
  const pc=d.collection('scores');pc.onSnapshot(g=>{if(g.metadata?.fromCache)return;pubCol=pc;PUB={};for(const x of g.docs){const s=parse(x);if(s)PUB[x.id]=s}follow();toSheet();if(!$('imp').hidden)shop();if(man&&!$('home').hidden)home(true)},()=>{});
  if(!u)return;try{boss=await u.isOwner()||false}catch{}toSheet();me=await u.id()||'';if(!me)return;const c=d.collection('data/users/'+me);let first=true;
  c.onSnapshot(g=>{if(g.metadata?.fromCache)return;const seen={},cur=S&&lib[S.id];
    for(const x of g.docs){const s=parse(x);seen[x.id]=1;if(!s||gone.includes(x.id))continue;const l=lib[x.id];if(!l||l.at<s.at||(l.at==s.at&&!l.sync))lib[x.id]=s}
    for(const k in lib)if(!seen[k]&&lib[k].sync&&k!='demo')delete lib[k];
    if(first){first=false;col=c;for(const k in lib)if(!lib[k].sync&&k!='demo')push(k)}
    jset('ds-lib',lib);follow();
    if(!$('home').hidden)home(true);else if(S&&cur&&lib[S.id]!==cur&&lib[S.id]&&edit==null&&!timer&&$('fix').hidden)open(S.id)
  },()=>{})}catch{}})();
// 원본 사진 조각은 이 기기에만
const idb=f=>new Promise(r=>{try{const q=indexedDB.open('drumscan',1);q.onupgradeneeded=()=>q.result.createObjectStore('p');q.onerror=()=>r(null);q.onsuccess=()=>{try{const t=q.result.transaction('p','readwrite').objectStore('p'),x=f(t);x.onsuccess=()=>r(x.result);x.onerror=()=>r(null)}catch{r(null)}}}catch{r(null)}});
let strips=[];

// ---- 화면 전환
let S=null,V={},geo=null,head=null,lit=null,edit=null,eb=0,undo=[];
const show=v=>{for(const k of['home','prog','prac'])$(k).hidden=k!=v;scrollTo(0,0)};
// 순서: 새 악보가 맨 위, 나머지는 정해 둔 순서, 예시는 맨 아래
let man=false,sure='';
const listOf=()=>Object.values(lib).filter(s=>s.id!='demo').sort((x,y)=>(x.pos??-1)-(y.pos??-1)||y.at-x.at);
const number=a=>a.forEach((s,i)=>{if(s.pos!==i){s.pos=i;store(s)}});
function home(keep){
  if(!keep){show('home');man=false;sure='';$('imp').hidden=true;$('impb').setAttribute('aria-pressed',false)}
  if(document.activeElement?.matches?.('#lib input:not([type=checkbox])'))return; // 이름을 적는 중에는 다시 그리지 않는다
  const a=listOf(),ul=$('lib');$('manb').textContent=man?'완료':'수정';$('manb').setAttribute('aria-pressed',man);$('manb').hidden=!a.length;if(!a.length)man=false;ul.textContent='';
  a.concat(man?[]:lib.demo||[]).forEach((s,i)=>{const li=document.createElement('li'),sub=`${s.num}/${s.den}박자, ${s.bars.length}마디${s.bpm?', 원래 속도 '+s.bpm:''}`;
    if(!man){li.innerHTML='<button class="go"><b></b><small></small></button>';li.querySelector('b').textContent=s.title||'제목 없음';li.querySelector('small').textContent=sub;li.firstChild.onclick=()=>location.hash=s.id;return ul.append(li)}
    li.className='man';li.innerHTML='<input maxlength="80" autocomplete="off" enterkeyhint="done" aria-label="곡명"><div><small></small><button class="u" aria-label="위로">▲</button><button class="d" aria-label="아래로">▼</button><button class="x"></button></div><label class="pb">원래 속도 <input class="sp" type="text" inputmode="numeric" enterkeyhint="done" maxlength="3" autocomplete="off" placeholder="없음"></label>';
    const q=c=>li.querySelector(c),t=q('input');t.value=s.title;q('small').textContent=sub;
    t.onchange=()=>{const v=t.value.trim();if(v&&v!=s.title){lib[s.id].title=v;store(lib[s.id])}else t.value=s.title};t.onkeydown=e=>{if(e.key=='Enter'&&!e.isComposing){e.preventDefault();t.blur()}};
    const sp=q('.sp');sp.value=s.bpm||'';sp.oninput=()=>sp.value=sp.value.replace(/\D/g,'');sp.onchange=()=>{setOrig(lib[s.id],sp.value);sp.value=lib[s.id].bpm||'';q('small').textContent=`${s.num}/${s.den}박자, ${s.bars.length}마디`};sp.onkeydown=t.onkeydown=e=>{if(e.key=='Enter'&&!e.isComposing){e.preventDefault();e.target.blur()}};q('small').textContent=`${s.num}/${s.den}박자, ${s.bars.length}마디`;
    q('.u').disabled=!i;q('.d').disabled=i==a.length-1;
    const mv=(by,c)=>{const b=listOf();[b[i],b[i+by]]=[b[i+by],b[i]];number(b);home(true);const n=$('lib').children[i+by]?.querySelector(c);(n?.disabled?$('lib').children[i+by].querySelector(c=='.u'?'.d':'.u'):n)?.focus({preventScroll:true})};
    q('.u').onclick=()=>mv(-1,'.u');q('.d').onclick=()=>mv(1,'.d');
    const x=q('.x');x.textContent=sure==s.id?'정말 삭제':'삭제';x.classList.toggle('sure',sure==s.id);
    x.onclick=()=>{if(sure==s.id){sure='';delete lib[s.id];gone=[...gone,s.id].slice(-200);jset('ds-gone',gone);jset('ds-lib',lib);push(s.id);idb(t=>t.delete(s.id))}else{sure=s.id;setTimeout(()=>{if(sure==s.id){sure='';if(man)home(true)}},4000)}home(true)};
    if(boss&&PUB){const l=document.createElement('label');l.className='pb';l.innerHTML='<input type="checkbox">공용으로 올리기';const c=l.firstChild;c.checked=!!PUB[s.id];c.onchange=async()=>{c.disabled=true;const on=c.checked,ok=await publish(s.id,on);c.disabled=false;if(!ok)c.checked=!on;$('manmsg').textContent=ok?(on?'공용으로 올렸어요.':'공용에서 내렸어요.'):'공용 목록을 바꾸지 못했어요. 잠시 뒤 다시 해 주세요.'};li.append(l)}
    ul.append(li)});if(!man)$('manmsg').textContent=''}
// ---- 가져오기
let shopMsg='';
const same=(a,b)=>JSON.stringify([a.title,a.bars])==JSON.stringify([b.title,b.bars]);
async function shop(){
  let L,old=false;const web=!!document.documentElement.dataset.web;if(PUB)L=Object.values(PUB);else if(web&&(L=await fromSheet()));else if(web&&jget('ds-pub',null)){old=true;L=jget('ds-pub',[]).filter(valid).map(tidy)}else{try{const r=await fetch('public.json',{cache:'no-cache'});if(!r.ok)throw 0;L=(await r.json()).filter(valid).map(x=>({...tidy(x)}))}catch{$('impmsg').textContent='공용 악보를 불러오지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.';return}}
  L.sort((x,y)=>(x.pos??-1)-(y.pos??-1)||y.at-x.at);$('impmsg').textContent=L.length?shopMsg||(old?'새 목록을 받지 못해 전에 받아 둔 목록을 보여 드려요.':''):'아직 공용으로 올라온 악보가 없어요.';const ul=$('implist');ul.textContent='';
  for(const s of L){const li=document.createElement('li');li.innerHTML='<div><b></b><small></small></div><button></button>';li.querySelector('b').textContent=s.title||'제목 없음';li.querySelector('small').textContent=`${s.num}/${s.den}박자, ${s.bars.length}마디${s.bpm?', 원래 속도 '+s.bpm:''}`;
    const all=Object.values(lib).filter(x=>x.id!='demo'),own=lib[s.id],got=all.find(x=>x.src==s.id&&x.srcAt>=s.at)||all.find(x=>same(x,s)),older=!got&&all.some(x=>x.src==s.id),b=li.querySelector('button');
    b.disabled=!!(own||got);b.textContent=own||got?'추가됨':older?'새 버전 추가':'추가';
    b.onclick=()=>{const n=tidy({...s,chk:[],line:[],src:s.id,srcAt:s.at});n.id='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);delete n.pos;store(n);shopMsg=`"${s.title||'제목 없음'}" 악보를 내 악보에 넣었어요.`;home(true);shop()};ul.append(li)}
}
$('impb').onclick=()=>{const p=$('imp');if(!p.hidden){p.hidden=true;$('impb').setAttribute('aria-pressed',false);return}shopMsg='';p.hidden=false;$('impb').setAttribute('aria-pressed',true);$('impmsg').textContent='공용 악보를 불러오는 중이에요.';$('implist').textContent='';shop()};
$('impx').onclick=()=>$('impb').onclick();
$('manb').onclick=()=>{document.activeElement?.blur();man=!man;sure='';if(man)number(listOf());home(true)};
function open(id){S=lib[id];if(!S)return home();V={bpm:S.bpm||90,sw:S.swing?'full':'off',click:true,drum:true,count:true,rest:false,auto:false,awake:true,mute:[],...jget('ds-v-'+id,{}),mode:'all',from:0,to:S.bars.length};
  edit=null;undo=[];$('sheet').hidden=true;strips=[];idb(t=>t.get(id)).then(r=>{strips=r||[];if(edit!=null)sheet()});$('fix').hidden=true;$('shmsg').textContent='';$('shbox').hidden=true;show('prac');ui();draw()}
function route(){stop();fctl?.abort();if(location.hash.startsWith('#a=')){fromLink(location.hash).then(s=>{if(!s){history.replaceState(null,'',location.pathname);home();$('err').textContent='악보 링크가 잘렸거나 잘못됐어요. 링크를 다시 받아 주세요.';$('err').hidden=false;return}if(!lib[s.id])store(s);history.replaceState(null,'','#'+s.id);route()});return}const h=location.hash.slice(1);h&&lib[h]?open(h):home()}
addEventListener('hashchange',route);$('back').onclick=()=>{location.hash='';if(!location.hash)route()};
const saveV=()=>jset('ds-v-'+S.id,{bpm:V.bpm,sw:V.sw,click:V.click,drum:V.drum,count:V.count,rest:V.rest,auto:V.auto,awake:V.awake,mute:V.mute});

// ---- 올리기
let ctl=null;
async function claudeEye(){const sample=await Promise.race([window.claude?.use?.('sample')??null,new Promise(r=>setTimeout(r,15000,null))]).catch(()=>null);return{sample,lim:await sample?.limits?.().catch(()=>null)}}
async function take(files){files=[...files];if(!files.length)return;const er=t=>{$('err').textContent=t;$('err').hidden=!t};er('');
  const {sample,lim}=await claudeEye();
  if(!sample||!lim?.images)return openAi();
  ctl=new AbortController();show('prog');$('pg').textContent='';$('pbar').removeAttribute('value');$('pmsg').textContent='파일을 여는 중이에요.';let marks=[];
  try{const {score,strips:st}=await readScore(sample,files,ctl.signal,{max:lim.images.maxCount||1,
      page:(p,m)=>{$('pmsg').textContent=m;$('pg').textContent='';$('pg').append(p)},
      lines:j=>{$('pmsg').textContent=`모두 ${j.length}줄이에요. 한 줄씩 확대해서 두 번씩 확인하며 읽습니다.`;const last=j.at(-1).p;$('pbar').max=j.length;$('pbar').value=0;$('pg').textContent='';$('pg').append(last);marks=j.map(q=>{if(q.p!=last)return null;const i=document.createElement('i');i.style.top=q.y.top+'%';i.style.height=q.y.bottom-q.y.top+'%';$('pg').append(i);return i})},
      done:(i,ok,d,n)=>{marks[i]?.classList.add(ok?'ok':'bad');$('pbar').value=d;$('pmsg').textContent=`${n}줄 가운데 ${d}줄을 읽었어요.`}});
    score.id='s'+Date.now().toString(36);store(score);await idb(t=>t.put(st,score.id));location.hash=score.id}
  catch(e){home();if(e?.code!='cancelled')er(errText(e))}finally{ctl=null;$('file').value=''}}
if($('kfile'))$('kfile').onchange=e=>{const f=[...e.target.files];e.target.value='';if(!localStorage.getItem('ds-key'))return $('kmsg').textContent='먼저 API 키를 저장해 주세요.';$('ai').hidden=true;take(f)};
$('file').onchange=e=>take(e.target.files);$('pstop').onclick=()=>{ctl?.abort();home()};
const dr=$('drop');dr.ondragover=e=>{e.preventDefault();dr.classList.add('over')};dr.ondragleave=()=>dr.classList.remove('over');dr.ondrop=e=>{e.preventDefault();dr.classList.remove('over');take(e.dataTransfer.files)};
addEventListener('paste',e=>{if(!$('home').hidden&&e.clipboardData?.files.length)take(e.clipboardData.files)});
// 자기 Claude 앱에서 읽고 답을 붙여 넣기: 계정을 연결하지 않고 본인의 Claude를 쓴다
const openAi=()=>{$('ai').hidden=false;$('aimsg').textContent='';$('ai').scrollIntoView({block:'start'})};
$('aigo').onclick=()=>{const done=ok=>$('aimsg').textContent=ok?'요청문을 복사했어요. Claude에 악보 사진을 붙이고, 요청문을 붙여 넣어 보내세요.':'자동으로 복사하지 못했어요. 아래 요청문을 직접 복사해 주세요.';$('aireq').value=PAGE_ASK;
  if(!navigator.clipboard){$('aireqbox').open=true;return done(false)}navigator.clipboard.writeText(PAGE_ASK).then(()=>done(true),()=>{$('aireqbox').open=true;done(false)})};
$('aireq').value=PAGE_ASK;$('aix').onclick=()=>$('ai').hidden=true;
$('aipaste').onclick=async()=>{try{$('aians').value=await navigator.clipboard.readText()}catch{$('aians').focus();$('aimsg2').textContent='칸을 길게 눌러 붙여 넣어 주세요.'}};
$('aiform').onsubmit=e=>{e.preventDefault();const m=$('aimsg2');try{const s=fromAnswer($('aians').value);s.id='s'+Date.now().toString(36);$('aians').value='';m.textContent='';$('ai').hidden=true;store(s);location.hash=s.id}catch(x){m.textContent=x?.say||'악보를 만들 수 없는 답이에요. Claude의 답을 처음부터 끝까지 복사했는지 확인해 주세요.'}};
$('askai')&&($('askai').onclick=openAi);
$('blank').onsubmit=e=>{e.preventDefault();const [num,den]=$('nsig').value.split('/').map(Number),n=Math.max(1,Math.min(64,+$('nbars').value||4)),s={id:'s'+Date.now().toString(36),title:'새 악보',bpm:90,num,den,swing:0,sec:[],rep:{s:[],e:[],f:[]},chk:[],line:[]};s.bars=Array.from({length:n},()=>Array(beatsOf(s)).fill('. . . .'.slice(0,compound(s)?5:7)));store(s);location.hash=s.id;setTimeout(()=>startEdit(0),50)};

// ---- 악보 링크: 악보를 주소 안에 담아 설치형 웹앱으로 보낸다
const WEB='https://cjswizard.github.io/drum/',b64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),un64=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const pipe=async(u,T)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer());
async function scoreLink(s){const {title,bpm,num,den,swing,sec,rep,bars}=s;return WEB+'#a='+b64(await pipe(new TextEncoder().encode(JSON.stringify({title,bpm,num,den,swing,sec,rep,bars})),new CompressionStream('deflate-raw')))}
async function fromLink(h){try{const u=un64(h.slice(3));if(u.length>60000)return null;const s=JSON.parse(new TextDecoder().decode(await pipe(u,new DecompressionStream('deflate-raw'))));if(!valid(s))return null;const r=tidy({...s,chk:[],line:[]}),k=x=>JSON.stringify([x.title,x.bars]),old=Object.values(lib).find(x=>k(x)==k(r));if(old)return old;r.id='s'+Date.now().toString(36);return r}catch{return null}}
$('share').onclick=async()=>{const m=$('shmsg');m.textContent='';let u;try{u=await scoreLink(S)}catch{return m.textContent='이 브라우저에서는 링크를 만들 수 없어요.'}
  if(document.documentElement.dataset.web&&navigator.share)try{return await navigator.share({title:S.title,url:u})}catch(e){if(e?.name=='AbortError')return}
  try{await navigator.clipboard.writeText(u);m.textContent='복사했어요. 카톡에 붙여 넣으세요.'}catch{$('shbox').hidden=false;$('shbox').value=u;$('shbox').select();m.textContent='아래 주소를 복사하세요.'}};

// ---- 연습 화면
const secs=()=>S.sec.map((q,i)=>({name:q.name,from:q.bar,to:S.sec.slice(i+1).find(r=>r.bar>q.bar)?.bar??S.bars.length})).filter(q=>q.from<S.bars.length);
const seqOf=()=>V.mode=='all'?buildOrder(S):Array.from({length:V.to-V.from},(_,i)=>V.from+i);
const partsIn=()=>Object.keys(NAMES).filter(p=>S.bars.some(b=>b.some(q=>[...q].some(c=>LET.includes(c.toLowerCase())&&PART(c)==p))));
const pick=(type,name,id,on,t)=>`<label><input type="${type}" id="${id}"${name?` name="${name}"`:''}${on?' checked':''}>${esc(t)}</label>`;
const btn=(id,on,t,a='')=>`<button id="${id}" aria-pressed="${!!on}" ${a}>${esc(t)}</button>`;
function ui(){
  if(!$('tin'))$('ttl').textContent=S.title||'제목 없음';$('info').textContent=`${S.num}/${S.den}박자, ${S.bars.length}마디, ${S.bpm?'원래 속도 '+S.bpm:'원래 속도 표시 없음'}`;
  if(!$('bpmin'))$('out').innerHTML=`<span style="border-bottom:2px dotted">${V.bpm}</span><small>BPM</small>`;$('bpm').value=V.bpm;
  $('allb').innerHTML=btn('m-all',V.mode=='all','전체');$('secs').innerHTML=secs().map((q,i)=>btn('m-'+i,V.mode==i,`${q.name} ${q.from+1}–${q.to}`)).join('');$('rgo').setAttribute('aria-pressed',V.mode=='r');
  $('snds').innerHTML=SND.map(([k,t])=>pick('radio','snd','k-'+k,k==kitK,t)).join('');
  $('r1').value=V.from+1;$('r2').value=V.to;$('r1').max=$('r2').max=S.bars.length;
  $('sws').innerHTML=[['full','스윙'],['light','약한 스윙'],['off','스윙 없이']].map(([k,t])=>pick('radio','sw','w-'+k,V.sw==k,t)).join('');
  $('opts').innerHTML=[['click','메트로놈'],['drum','드럼 연주'],['count','시작 전 예비박'],['rest','반복 전 한 마디 쉬기'],['auto','반복마다 속도 +5'],['awake','화면 켜두기']].map(([k,t])=>pick('checkbox','','o-'+k,V[k],t)).join('');
  const p=partsIn();$('partbx').hidden=p.length<2;$('parts').innerHTML=p.map(k=>pick('checkbox','','p-'+k,!V.mute.includes(k),NAMES[k])).join('');
  $('tip').textContent=edit!=null?'고칠 마디를 누르세요.':!$('fix').hidden?'틀린 마디를 누르면 번호가 위 칸에 들어갑니다.':'악보의 마디를 누르면 그 마디만 반복합니다.';
  const w=$('warn');w.hidden=!S.chk.length||edit!=null;if(!w.hidden){w.innerHTML='<div></div><button id="chkgo">차례로 확인하기</button>';w.firstChild.textContent=`${S.chk.length}개 마디는 읽기가 확실하지 않아요. 물음표가 붙은 마디(${S.chk.slice(0,8).map(i=>i+1).join(', ')}${S.chk.length>8?' 등':''})를 원본과 비교해 주세요.`;$('chkgo').onclick=()=>startEdit(S.chk[0])}
  $('ebtn').setAttribute('aria-pressed',edit!=null||!$('fix').hidden);
}
function draw(){if(!S||$('prac').hidden)return;geo=drawScore($('score'),S,{edit,from:V.mode=='all'?null:V.from,to:V.to});head=$('score').querySelector('#hd');lit=null;qsoft()}
const setMode=(m,f,t)=>{const was=!!timer;stop();V.mode=m;V.from=m=='all'?0:f;V.to=m=='all'?S.bars.length:t;ui();draw();if(was)play()};
const on=(id,f)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(b)f(b.id.slice(2),b),$(b.id)?.focus({preventScroll:true})});
const onPick=(id,f)=>$(id).addEventListener('change',e=>{const i=e.target.id;f(i.slice(2));$(i)?.focus({preventScroll:true})});
on('allb',()=>setMode('all'));on('secs',k=>{const q=secs()[k];setMode(+k,q.from,q.to)});
onPick('snds',k=>pickKit(k));
onPick('sws',k=>{V.sw=k;ui();saveV()});onPick('opts',k=>{V[k]=!V[k];if(k=='awake')V.awake?stayOn():letOff();ui();saveV()});
onPick('parts',k=>{V.mute=V.mute.includes(k)?V.mute.filter(x=>x!=k):[...V.mute,k];ui();saveV()});
$('rgo').onclick=()=>{const n=S.bars.length,a=Math.max(1,Math.min(n,+$('r1').value||1)),b=Math.max(1,Math.min(n,+$('r2').value||n));setMode('r',Math.min(a,b)-1,Math.max(a,b))};
const bpm=v=>{V.bpm=Math.max(30,Math.min(220,v));ui();saveV()};
// 제목 고치기: 제목이나 옆의 버튼을 누르면 바로 입력
{const h=$('ttl'),b=document.createElement('button');b.id='tbtn';b.textContent='제목 고치기';b.style.cssText='font-size:14px;margin:8px 8px 0 0';h.after(b);h.style.cursor='pointer';
const type=()=>{if($('tin'))return;const s=S;h.innerHTML='<input id="tin" maxlength="80" enterkeyhint="done" autocomplete="off" aria-label="악보 제목" style="width:100%;height:52px;font:700 22px \'Noto Sans KR\',sans-serif;background:#fff;color:#1a1210;border:0">';b.textContent='저장';
  const i=$('tin');i.value=S.title;i.focus();i.select();let ok=true,shut=false;
  const end=()=>{if(shut)return;shut=true;const t=i.value.trim();i.remove();b.textContent='제목 고치기';if(ok&&t&&S.id==s.id&&t!=S.title){S.title=t;store(S)}ui();if(!$('home').hidden)home(true)};
  i.onblur=()=>setTimeout(end,150);i.onkeydown=e=>{e.stopPropagation();if(e.isComposing)return;if(e.key=='Enter'){e.preventDefault();end()}if(e.key=='Escape'){ok=false;end()}}};
h.onclick=type;b.onclick=()=>{if(!$('tin'))type();else $('tin').blur()}}
// 원래 속도 고치기. 비워 두면 '표시 없음'
const setOrig=(s,t)=>{const n=parseInt(t,10),v=n>0?Math.max(30,Math.min(220,n)):0;if(v==s.bpm)return false;s.bpm=v;store(s);const o=jget('ds-v-'+s.id,null);if(o&&v)jset('ds-v-'+s.id,{...o,bpm:v});return true};
{const b=document.createElement('button');b.id='sbtn';b.textContent='원래 속도 고치기';b.style.cssText='font-size:14px;margin-top:8px';$('tbtn').after(b);
b.onclick=()=>{if($('sin'))return $('sin').blur();const s=S,w=document.createElement('label');w.style.cssText='display:flex;align-items:center;gap:8px;margin-top:10px';w.innerHTML='원래 속도 <input id="sin" type="text" inputmode="numeric" enterkeyhint="done" maxlength="3" autocomplete="off" style="width:90px;text-align:center;font-size:20px;font-weight:700;background:#fff;color:#1a1210;border:0"> BPM';
  b.after(w);b.textContent='속도 저장';const i=$('sin');i.value=S.bpm||'';i.focus();i.select();let ok=true,shut=false;
  const end=()=>{if(shut)return;shut=true;const t=i.value;w.remove();b.textContent='원래 속도 고치기';if(ok&&S.id==s.id&&setOrig(S,t)&&S.bpm)bpm(S.bpm);ui();if(!$('home').hidden)home(true)};
  i.oninput=()=>i.value=i.value.replace(/\D/g,'');i.onblur=()=>setTimeout(end,150);i.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter'){e.preventDefault();end()}if(e.key=='Escape'){ok=false;end()}}}}
// BPM 숫자를 누르면 바로 입력
{const o=$('out');o.tabIndex=0;o.setAttribute('role','button');o.setAttribute('aria-label','속도 직접 입력');o.style.cssText='cursor:pointer;min-width:84px;min-height:48px';
const type=()=>{if($('bpmin'))return;o.innerHTML='<input id="bpmin" type="text" inputmode="numeric" enterkeyhint="done" maxlength="3" autocomplete="off" aria-label="속도, 30에서 220" style="width:84px;height:48px;text-align:center;font-size:28px;font-weight:700;padding:0;background:#fff;color:#8f0d13;border:0">';
  const i=$('bpmin');i.value=V.bpm;i.focus();i.select();let ok=true,shut=false;
  const end=()=>{if(shut)return;shut=true;const n=parseInt(i.value,10);i.remove();ok&&n>0?bpm(n):ui()};
  i.oninput=()=>i.value=i.value.replace(/\D/g,'');i.onblur=end;i.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter'){e.preventDefault();end()}if(e.key=='Escape'){ok=false;end()}}};
o.onclick=type;o.onkeydown=e=>{if(e.target==o&&(e.key=='Enter'||e.key==' ')){e.preventDefault();e.stopPropagation();type()}}}
$('dn').onclick=()=>bpm(V.bpm-5);$('up').onclick=()=>bpm(V.bpm+5);$('bpm').oninput=e=>bpm(+e.target.value);
$('score').onclick=e=>{const b=e.target.closest('[data-b]')?.dataset.b??e.target.closest('[data-n]')?.dataset.n.split('-')[0];if(b==null)return;edit!=null?startEdit(+b):!$('fix').hidden?pickBar(+b):setMode('r',+b,+b+1)};

// ---- 수정하기: 틀린 마디를 받아 원본 줄을 다시 읽고, 바뀐 곳을 보여 준 뒤 고친다
let fctl=null;
function openFix(){stop();$('fix').hidden=false;const can=!document.documentElement.dataset.web||!!localStorage.getItem('ds-key');$('fgo').hidden=$('fall').hidden=$('fnote').parentNode.hidden=!can;$('fbars').value=V.mode=='all'?S.chk.map(i=>i+1).join(', '):(V.to-V.from==1?V.from+1:'');$('fnote').value='';$('fout').textContent='';$('fmsg').textContent='';$('fphoto').hidden=!can||!!strips.length;ui();$('fix').scrollIntoView({block:'start'})}
function pickBar(b){const w=wanted();$('fbars').value=(w.includes(b)?w.filter(x=>x!=b):[...w,b].sort((x,y)=>x-y)).map(x=>x+1).join(', ')}
function closeFix(){fctl?.abort();$('fix').hidden=true;ui()}
$('fx').onclick=closeFix;
const wanted=()=>{const out=new Set();for(const m of $('fbars').value.matchAll(/(\d+)(?:\s*[-~–]\s*(\d+))?/g)){const a=+m[1],b=+(m[2]||a);for(let i=Math.min(a,b);i<=Math.max(a,b)&&out.size<200;i++)if(i>=1&&i<=S.bars.length)out.add(i-1)}return[...out].sort((a,b)=>a-b)};
$('fhand').onclick=()=>{const w=wanted();$('fix').hidden=true;startEdit(w[0]??0)};
$('fall').onclick=()=>{$('fbars').value='1-'+S.bars.length;reread()};$('fgo').onclick=()=>reread();$('fstop').onclick=()=>fctl?.abort();
async function reread(){
  const say=t=>$('fmsg').textContent=t,w=wanted(),s=S;$('fout').textContent='';if(!w.length)return say(`틀린 마디 번호를 1에서 ${S.bars.length} 사이로 적어 주세요.`);
  let photo=null;if(!strips.length||w.some(b=>!strips[S.line[b]])){const f=$('ffile').files;if(!f.length){$('fphoto').hidden=false;return say('이 기기에는 원본 사진이 없어요. 원본 악보 사진을 골라 주세요.')}}
  fctl?.abort();const ctl=fctl=new AbortController();$('fgo').disabled=$('fall').disabled=true;$('fstop').hidden=false;say('준비하는 중이에요.');
  try{const {sample,lim}=await claudeEye();if(!sample||!lim?.images)throw{code:'images_unavailable'};
    if($('ffile').files.length&&!$('fphoto').hidden)photo=await toPages([...$('ffile').files]);
    const L=S.line.length==S.bars.length&&!photo?w.map(b=>S.line[b]):w.map(b=>'g'+(b>>2)),groups=[...new Set(L)].map(l=>({l,bars:S.bars.map((_,b)=>b).filter(b=>photo?'g'+(b>>2)==l:S.line[b]==l)}));
    let n=0,diff=0;const same=[];
    // 아래쪽 줄부터 고쳐야 마디가 늘거나 줄어도 앞 번호가 밀리지 않는다
    for(const g of groups.reverse()){say(`원본을 다시 읽는 중이에요. ${groups.length}줄 가운데 ${++n}번째 줄입니다.`);
      const at=g.bars[0],old=g.bars.map(b=>S.bars[b]),bad=w.filter(b=>g.bars.includes(b));
      const im=photo?(await Promise.all(photo.slice(0,lim.images.maxCount||1).map(p=>blob(p)))):(await views(await toCanvas(strips[g.l]))).slice(0,lim.images.maxCount||1);
      const got=await rereadLine(sample,S,{old,bad:bad.map(b=>b-at),first:at+1,note:$('fnote').value.trim().slice(0,400),page:!!photo},im,ctl.signal);
      if(S!==s||$('fix').hidden)return;
      const ch=got.length==old.length?got.map((m,i)=>m.join('|')!=old[i].join('|')?i:-1).filter(i=>i>=0):null;
      if(ch&&!ch.length)same.push(...bad);else{diff++;card(g,at,old,got,ch)}}
    same.sort((a,b)=>a-b);say((diff?'바뀐 곳을 원본과 비교하고 고를지 정해 주세요.':'다시 읽어도 결과가 같아요.')+(same.length?` ${same.map(b=>b+1).join(', ')}마디는 지금 악보와 똑같이 읽혔어요. 그래도 틀렸다면 무엇이 다른지 적거나 직접 고쳐 주세요.`:''));
  }catch(e){if(e?.code=='cancelled')say('다시 읽기를 멈췄어요.');else say(errText(e))}finally{if(fctl==ctl){$('fgo').disabled=$('fall').disabled=false;$('fstop').hidden=true}}
}
function card(g,at,old,got,ch){
  const d=document.createElement('div');d.className='card';const all=!ch,from=all?0:ch[0],to=all?null:ch.at(-1)+1,mini=b=>({...S,bars:b,rep:null,sec:[],chk:[],n0:at+from});
  d.innerHTML='<b></b><img alt="원본 악보" hidden><span>지금 악보</span><svg></svg><span>다시 읽은 악보</span><svg></svg><div class="o"><button class="yes">다시 읽은 것으로 바꾸기</button><button class="no">그대로 두기</button></div>';
  d.querySelector('b').textContent=all?`${at+1}–${at+old.length}마디: 마디 수가 ${old.length}개에서 ${got.length}개로 바뀝니다`:ch.map(i=>at+i+1).join(', ')+'마디가 다르게 읽혔어요';
  if(strips[g.l]){const im=d.querySelector('img');im.src=strips[g.l];im.hidden=false}
  $('fout').prepend(d);const v=d.querySelectorAll('svg');drawScore(v[0],mini(all?old:old.slice(from,to)),{});drawScore(v[1],mini(all?got:got.slice(from,to)),{});
  const end=t=>{d.querySelector('.o').textContent=t};
  d.querySelector('.no').onclick=()=>end('그대로 두었어요.');
  d.querySelector('.yes').onclick=()=>{
    if(S.bars.slice(at,at+old.length).some((b,i)=>b.join('|')!=old[i].join('|')))return end('그사이 이 마디가 바뀌었어요. 다시 읽어 주세요.');
    undo.push(snap());const k=got.length-old.length,ln=S.line[at];
    if(k){const e=at+old.length;let lead=0;while(lead<got.length&&got[lead].every(q=>slots(q).every(t=>!t)))lead++;
      const front=k>0&&lead>=k&&!old[0].every(q=>slots(q).every(t=>!t)); // 빠졌던 쉼표 마디가 줄 앞에 들어온 경우
      const mv=x=>x>=e||(front&&x>=at)?x+k:x,keep=x=>k>0||x<e+k||x>=e;
      for(const q of'sef')S.rep[q]=S.rep[q].filter(keep).map(mv);S.chk=S.chk.filter(keep).map(mv);
      S.sec=S.sec.filter(q=>keep(q.bar)).map(q=>({...q,bar:q.bar==at?at:mv(q.bar)}))}
    S.bars.splice(at,old.length,...got.map(b=>[...b]));if(S.line.length)S.line.splice(at,old.length,...got.map(()=>ln));
    S.chk=S.chk.filter(x=>x<at||x>=at+got.length);V.mode='all';V.from=0;V.to=S.bars.length;store(S);ui();draw();end('바꿨어요.')};
}
const snap=()=>copy({bars:S.bars,rep:S.rep,sec:S.sec,chk:S.chk,line:S.line});

// ---- 직접 고치기
const ROWS=[['c','cC'],['r','rRb'],['x','xXo'],['p','pP'],['t','tT'],['m','mM'],['i','iI'],['s','sSg'],['f','fF'],['k','kK']],WORD={R:'세게',b:'벨',x:'닫힘',X:'세게',o:'열림',s:'보통',S:'세게',g:'작게'};
function startEdit(b){stop();edit=Math.max(0,Math.min(S.bars.length-1,b));eb=Math.min(eb,beatsOf(S)-1);$('sheet').hidden=false;$('prac').style.paddingBottom='66vh';ui();draw();sheet();$('sheet').scrollTop=0;
  const y=$('score').getBoundingClientRect().top+geo.row(edit)*geo.H;scrollTo({top:scrollY+y-8})}
function endEdit(){edit=null;$('sheet').hidden=true;$('prac').style.paddingBottom='';ui();draw()}
$('ebtn').onclick=()=>{if(edit!=null)return endEdit();$('fix').hidden?openFix():closeFix()};$('done').onclick=endEdit;
const seenBar=()=>{if(S.chk.includes(edit)){S.chk=S.chk.filter(x=>x!=edit);store(S)}};
$('okn').onclick=()=>{seenBar();const n=S.chk.find(x=>x>edit)??S.chk[0];eb=0;n==null?endEdit():startEdit(n)};
$('pv').onclick=()=>{eb=0;startEdit(edit-1)};$('nx').onclick=()=>{seenBar();eb=0;startEdit(edit+1)};
const change=f=>{undo.push(snap());if(undo.length>60)undo.shift();f();S.chk=S.chk.filter(x=>x!=edit);edit=Math.max(0,Math.min(edit,S.bars.length-1));if(V.mode=='all')V.to=S.bars.length;else if(V.to>S.bars.length){V.mode='all';V.from=0;V.to=S.bars.length}store(S);ui();draw();sheet()};
function sheet(){
  const bar=S.bars[edit],sl=slots(bar[eb]),d=sl.length,im=strips[S.line[edit]];
  $('eh').textContent=`${edit+1}마디`;$('src').hidden=!im;if(im&&$('src').src!=im)$('src').src=im;$('pv').disabled=!edit;$('nx').disabled=edit>=S.bars.length-1;
  const more=S.chk.filter(x=>x!=edit).length;$('okn').hidden=!S.chk.length;$('okn').textContent=(S.chk.includes(edit)?'원본과 같아요':'다 고쳤어요')+(more?`, 다음 확인할 마디로 (${more}개 남음)`:', 확인 마치기');
  $('beats').innerHTML=bar.map((_,q)=>btn('b-'+q,q==eb,q+1+'박')).join('');
  $('divs').innerHTML='<span>칸 수</span>'+(compound(S)?[1,3,6]:[1,2,3,4,6,8]).concat(d).filter((x,i,a)=>a.indexOf(x)==i).map(n=>btn('d-'+n,n==d,n)).join('');
  $('grid').style.gridTemplateColumns=`78px repeat(${d},minmax(0,${d<4?90:120}px))`;
  $('grid').innerHTML='<span></span>'+sl.map((_,i)=>`<span class="q">${i+1}</span>`).join('')+ROWS.map(([p,cy])=>`<span>${NAMES[p]}</span>`+sl.map((t,i)=>{const c=[...t].find(l=>cy.includes(l))||'',u=c&&c!=c.toLowerCase();return`<button id="g-${p}${i}" class="${c=='g'?'g':c?'on':''}" aria-label="${NAMES[p]} ${i+1}번 칸 ${c?WORD[c]||(u?'세게':'켜짐'):'꺼짐'}">${c?WORD[c]||(u?'세게':'●'):''}</button>`}).join('')).join('');
  pasteUI();$('undo').disabled=!undo.length;$('rem').disabled=S.bars.length<2;$('cprev').disabled=!edit;
  for(const [i,k] of[['rs','s'],['re','e'],['e1','f']])$(i).setAttribute('aria-pressed',S.rep[k].includes(edit));
  if(document.activeElement?.closest('#meta')==null){$('mt').value=S.title;$('mb').value=S.bpm||'';$('ms').value=S.swing==8?8:16}
}
on('beats',k=>{eb=+k;sheet()});
on('divs',k=>{const n=+k,sl=slots(S.bars[edit][eb]);if(n==sl.length)return;change(()=>{const a=Array(n).fill('');sl.forEach((t,i)=>{if(t){const j=Math.min(n-1,Math.round(i*n/sl.length));a[j]=[...new Set(a[j]+t)].join('')}});S.bars[edit][eb]=cleanBeat(a.map(t=>t||'.').join(' '))})});
on('grid',k=>{const p=k[0],i=+k.slice(1),cy=ROWS.find(r=>r[0]==p)[1];change(()=>{const sl=slots(S.bars[edit][eb]),c=[...sl[i]].find(l=>cy.includes(l)),n=c?cy[cy.indexOf(c)+1]||'':cy[0];sl[i]=[...sl[i]].filter(l=>!cy.includes(l)).join('')+n;S.bars[edit][eb]=sl.map(t=>t||'.').join(' ')})});
const shift=(at,by)=>{const m=a=>a.filter(x=>by>0||x!=at).map(x=>x>(by>0?at:at-1)&&(by>0||x>at)?x+by:x);for(const k of'sef')S.rep[k]=m(S.rep[k]);S.chk=m(S.chk);S.sec=S.sec.map(q=>({...q,bar:q.bar>at?q.bar+by:q.bar}))};
$('undo').onclick=()=>{const u=undo.pop();if(!u)return;Object.assign(S,u);edit=Math.min(edit,S.bars.length-1);if(V.mode=='all')V.to=S.bars.length;store(S);ui();draw();sheet()};
$('cprev').onclick=()=>change(()=>S.bars[edit]=[...S.bars[edit-1]]);
$('ins').onclick=()=>change(()=>{S.bars.splice(edit+1,0,S.bars[edit].map(b=>slots(b).map(()=>'.').join(' ')));if(S.line.length)S.line.splice(edit+1,0,S.line[edit]);shift(edit,1);edit++});
// 마디 복사해서 넣기: 한 마디나 여러 마디를 복사해 덮어쓰거나 사이에 끼운다. 박자가 같으면 다른 악보에도 넣을 수 있다
let clip=null,cpAt=-1;
{const d=document.createElement('div');d.className='o';d.id='cprow';d.style.cssText='background:var(--soft);border-radius:10px;padding:10px;margin-top:12px';
d.innerHTML='<label>복사할 마디 <input id="c1" type="number" inputmode="numeric" min="1" aria-label="복사 시작 마디" style="width:64px"></label><label>~ <input id="c2" type="number" inputmode="numeric" min="1" aria-label="복사 끝 마디" style="width:64px"></label><button id="cgo">복사</button><span id="cmsg" role="status" style="flex-basis:100%"></span><button id="cover">여기에 덮어쓰기</button><button id="cins">이 마디 뒤에 끼워 넣기</button>';
d.querySelectorAll('button').forEach(b=>b.style.cssText='background:var(--bg);font-weight:700');$('ins').closest('.o').before(d)}
const pasteUI=()=>{if(cpAt!=edit){cpAt=edit;$('c1').value=$('c2').value=edit+1}$('c1').max=$('c2').max=S.bars.length;const ok=clip&&clip.nb==beatsOf(S)&&clip.den==S.den;$('cover').disabled=$('cins').disabled=!ok;
  $('cmsg').textContent=!clip?'복사한 뒤 넣을 마디로 옮겨 가세요.':ok?`${clip.name} 복사됨. 지금 ${edit+1}마디를 보고 있어요.`:'복사한 마디와 박자가 달라서 이 악보에는 넣을 수 없어요.'};
$('cgo').onclick=()=>{const n=S.bars.length,g=i=>Math.max(1,Math.min(n,Math.round(+$(i).value)||edit+1)),x=g('c1'),y=g('c2'),a=Math.min(x,y),b=Math.max(x,y);$('c1').value=a;$('c2').value=b;
  clip={bars:copy(S.bars.slice(a-1,b)),nb:beatsOf(S),den:S.den,name:a==b?a+'마디':`${a}~${b}마디`};pasteUI()};
$('cover').onclick=()=>{if(clip)change(()=>{const ln=S.line[edit];clip.bars.forEach((b,i)=>{const j=edit+i;if(j>=S.bars.length&&S.line.length)S.line[j]=ln;S.bars[j]=[...b]});S.chk=S.chk.filter(x=>x<edit||x>=edit+clip.bars.length)})};
$('cins').onclick=()=>{if(clip)change(()=>{const k=clip.bars.length;S.bars.splice(edit+1,0,...copy(clip.bars));if(S.line.length)S.line.splice(edit+1,0,...Array(k).fill(S.line[edit]));shift(edit,k);edit++})};
$('rem').onclick=()=>change(()=>{S.bars.splice(edit,1);S.line.splice(edit,1);shift(edit,-1)});
for(const [i,k] of[['rs','s'],['re','e'],['e1','f']])$(i).onclick=()=>change(()=>S.rep[k]=S.rep[k].includes(edit)?S.rep[k].filter(x=>x!=edit):[...S.rep[k],edit]);
$('mt').onchange=e=>{S.title=e.target.value.trim();store(S);ui()};$('mb').onchange=e=>{const v=+e.target.value;S.bpm=v>=30&&v<=220?Math.round(v):0;store(S);if(S.bpm)bpm(S.bpm);else ui()};$('ms').onchange=e=>{S.swing=+e.target.value;store(S)};

// ---- 소리: Naked Drums(Wilkinson Audio)와 DRSKit(DrumGizmo), 둘 다 CC BY 4.0. kit-*.mp3 안의 [시작, 길이] 초
let ac=null,bus,KIT=null,snd=null,skew=0,kitK=KITS[jget('ds-kit','nk')]?jget('ds-kit','nk'):'nk',raw={},bufs={},prev={},timer=0,next=0,q=[],raf=0,seq=[],si=0,sb=0,quiet=false,busy=false,rowNow=-1;
const qsoft=()=>{quiet=oneLine(S)&&/S/.test(S.bars.flat().join(''))}; // 스네어 악센트 연습은 보통 음을 작게
const fetchKit=k=>raw[k]??=fetch('kit-'+k+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>{raw[k]=null;return null});
let act='';fetchKit(kitK);
async function loadKit(k){
  if(!bufs[k]){const b=await fetchKit(k);if(!b)return false;try{const a=await ac.decodeAudioData(b.slice(0)),d=a.getChannelData(0);let m=0,at=0;for(let i=0;i<a.sampleRate*.25;i++)if(Math.abs(d[i])>m){m=Math.abs(d[i]);at=i}bufs[k]={a,skew:at/a.sampleRate-.101};raw[k]=null}catch{return false}}
  if(k!=kitK)return false;act=k;snd=bufs[k].a;skew=bufs[k].skew;KIT=KITS[k];prev={};return true}
// 소리 고르기: 연주 중이면 바로 바뀌고, 멈춰 있으면 짧게 들려준다
async function pickKit(k){kitK=k;jset('ds-kit',k);ui();const m=$('sndmsg');m.textContent=bufs[k]?'':'소리를 불러오는 중이에요.';await init();if(kitK!=k)return;m.textContent=act==k?'':'소리를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.';
  if(timer||act!=k||$('prac').hidden)return;if(bus)bus.disconnect();mkbus();const t=ac.currentTime+.06;['xk','x','xS','x','xk','xk','xS','tt','t','m','f','Ck'].forEach((n,i)=>{for(const l of new Set(n))hit(l,t+i*.3)})}
const mkbus=()=>{bus=ac.createGain();bus.gain.value=.9;const cp=ac.createDynamicsCompressor();cp.threshold.value=-8;cp.ratio.value=4;bus.connect(cp).connect(ac.destination)};
async function init(){
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();ac.resume();
  if(act!=kitK)await loadKit(kitK);
}
const beep=(t,v,f)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+.05);o.connect(g).connect(bus);o.start(t);o.stop(t+.05)};
let ring=null;
function hit(l,t){const k=l.toLowerCase(),a=l!=k;if(!snd)return beep(t,a?.3:.12,k=='k'?120:k=='s'||k=='g'?320:700);
  const kk=k;const soft=k=='s'&&quiet?(a?.85:.5):1;let n=k=='g'?'gn':kk+(a?'a':'n');const list=KIT[n]||KIT[kk+'n'];if(!list)return;
  if(!snd)return beep(t,a?.3:.12,k=='k'?120:k=='s'||k=='g'?320:700);
  let j=0;if(list.length>1){j=Math.random()*(list.length-1)|0;if(j>=prev[n])j++;prev[n]=j}
  const s=ac.createBufferSource(),g=ac.createGain();s.buffer=snd;g.gain.setValueAtTime(soft*(a&&!KIT[kk+'a']?1.3:1)*(.93+Math.random()*.07),t);s.connect(g).connect(bus);s.start(t,Math.max(0,list[j][0]+skew),list[j][1]);
  if('xp'.includes(k)&&ring){ring.gain.setTargetAtTime(0,t,.015);ring=null}if(k=='o')ring=g}
// 스윙: 악보 위치 u(0~1) → 시간(0~1)
const ratio=()=>({full:2/3,light:.58,off:.5})[V.sw]||.5;
const unit=d=>S.swing==8?(d==2?1:0):[2,4,8].includes(d)?.5:0;
const warp=(u,d,r)=>{const w=unit(d);if(!w||r==.5)return u;const n=Math.floor(u/w+1e-9),p=u/w-n;return w*(n+(p<.5?p*2*r:r+(p-.5)*2*(1-r)))};
const unwarp=(t,d,r)=>{const w=unit(d);if(!w||r==.5)return t;const n=Math.floor(t/w+1e-9),p=t/w-n;return w*(n+(p<r?p/r/2:.5+(p-r)/(1-r)/2))};
function tick(){
  if(next<ac.currentTime-.2)next=ac.currentTime+.05;
  while(next<ac.currentTime+.14){
    const B=60/V.bpm,b=seq[si],r=ratio(),nx=seq[si+1]??seq[1];
    if(b<0){beep(next,.3,sb?1000:1500);q.push({t:next,B,b,nx,n:sb})}
    else{const sl=slots(S.bars[b][sb]||'.');if(V.click)beep(next,.16,sb?1000:1500);
      if(V.drum)sl.forEach((t,i)=>{for(const l of t)if(!V.mute.includes(PART(l)))hit(l,next+B*warp(i/sl.length,sl.length,r))});
      q.push({t:next,B,b,nx,n:sb,d:sl.length,sl,r})}
    next+=B;if(++sb>=beatsOf(S)){sb=0;if(++si>=seq.length){si=V.rest?0:1;if(V.auto&&V.bpm<220){V.bpm=Math.min(220,V.bpm+5);ui();saveV()}}}
  }
}
const label=t=>{if($('play').textContent!=t)$('play').textContent=t};
function frame(){
  raf=requestAnimationFrame(frame);const now=ac.currentTime-(ac.outputLatency||0);while(q.length>1&&q[1].t<=now)q.shift();
  const c=q[0];if(!c||c.t>now)return;if(c.b<0){peek(-1);head.setAttribute('visibility','hidden');lit?.style.removeProperty('--ink');lit=null;toRow(geo.row(c.nx));return label(c.n+1+'…')}label('■ 정지');
  const u=unwarp(Math.min(.9999,(now-c.t)/c.B),c.d,c.r),x=geo.X(c.b,c.n,u),y=geo.Y(c.b);
  for(const [k,v] of[['x1',x],['x2',x],['y1',y+geo.y1],['y2',y+geo.y2],['visibility','visible']])head.setAttribute(k,v);
  let i=Math.floor(u*c.d+1e-6);while(i>=0&&!c.sl[i])i--;
  const g=i<0?null:$('score').querySelector(`[data-n="${c.b}-${c.n}-${i}"]`);
  if(g!==lit){lit?.style.removeProperty('--ink');g?.style.setProperty('--ink','var(--head)');lit=g}
  toRow(geo.row(c.b));
  // 다음 마디가 앞쪽 줄로 돌아가는데 지금 화면에 안 보이면, 그 줄을 미리 보여 준다
  const w=geo.row(c.nx),top=$('score').getBoundingClientRect().top+w*geo.H;peek(c.nx!=c.b&&w<geo.row(c.b)&&top<-10?c.nx:-1)
}
// 재생 중인 줄로 화면 맞추기: 앞으로 되돌아갈 때는 기다리지 않게 바로 옮긴다
function toRow(w){if(w==rowNow)return;const back=rowNow>=0&&w<rowNow;rowNow=w;const top=$('score').getBoundingClientRect().top+w*geo.H,free=innerHeight-$('bar').offsetHeight;
  if(top<0||top+geo.H*Math.min(2,free/geo.H-.1)>free)scrollTo({top:scrollY+top-Math.min(40,free*.1),behavior:back||matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})}
let pk=-1;
function peek(b){if(b==pk)return;pk=b;const p=$('peek');p.hidden=b<0;if(b<0)return;const a=Math.floor(b/geo.per)*geo.per,n=Math.max(a+1,Math.min(S.bars.length,a+geo.per));drawScore($('peeks'),{...S,bars:S.bars.slice(a,n),rep:null,sec:[],chk:[],n0:a},{per:geo.per});
  // 지금 치는 줄을 가리지 않는 쪽(위 또는 재생 막대 바로 위)에 둔다
  const up=$('score').getBoundingClientRect().top+rowNow*geo.H>p.offsetHeight+4;p.classList.toggle('up',up)}
function stop(){peek(-1);clearInterval(timer);timer=0;cancelAnimationFrame(raf);q=[];ring=null;if(bus){bus.gain.value=0;bus.disconnect();bus=null}lit?.style.removeProperty('--ink');lit=null;head?.setAttribute('visibility','hidden');label('▶ 재생')}
async function play(){if(busy||timer)return;busy=true;const id=S.id;await init();busy=false;if(!S||S.id!=id||$('prac').hidden)return;
  if(bus)bus.disconnect();mkbus();
  seq=[-1,...seqOf()];si=V.count?0:1;sb=0;rowNow=-1;q=[];next=ac.currentTime+.1;timer=setInterval(tick,25);tick();label('■ 정지');frame()}
$('play').onclick=()=>timer?stop():play();
addEventListener('keydown',e=>{if(e.code=='Space'&&!$('prac').hidden&&!/BUTTON|INPUT|SELECT|A/.test(e.target.tagName)){e.preventDefault();timer?stop():play()}});

// ---- 화면 켜두기
let lock=null,asking=false;
async function stayOn(){if($('prac').hidden||!V.awake||asking||document.hidden||(lock&&!lock.released)||!$('wv').paused)return;asking=true;const vid=$('wv').play().then(()=>true,()=>false);
  try{lock=await navigator.wakeLock.request('screen')}catch{lock=null}const ok=await vid;asking=false;if(!V.awake)return letOff();if(lock)$('wv').pause();$('wmsg').hidden=!!(lock||ok)}
function letOff(){lock?.release().catch(()=>{});lock=null;$('wv').pause();$('wmsg').hidden=true}
addEventListener('click',()=>setTimeout(stayOn));document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(lock||navigator.userActivation?.hasBeenActive))stayOn()});
let lw=0;const ro=new ResizeObserver(()=>{const w=$('score').clientWidth;if(w&&w!=lw){lw=w;draw()}});ro.observe($('score'));
route();
}
