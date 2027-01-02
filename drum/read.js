// 악보 사진을 Claude에게 보여 주고 연습용 데이터로 바꾸기: 1) 줄 위치 찾기 2) 줄마다 확대해서 읽기
const MSG={not_granted:'악보를 읽으려면 Claude 사용을 허용해야 합니다. 페이지를 새로고침한 뒤 다시 올려 주세요.',rate_limited:'지금은 사용량이 많아 읽을 수 없어요. 잠시 뒤 다시 해 주세요.',session_expired:'로그인이 풀렸어요. 다시 로그인해 주세요.',image_rejected:'이 사진은 읽을 수 없어요. 다른 파일로 올려 주세요.',images_unavailable:'이 화면에서는 사진을 읽을 수 없어요. Claude 앱이나 claude.ai에서 열어 주세요.',refused:'이 악보는 읽지 못했어요. 다른 사진으로 해 주세요.'};
const errText=e=>MSG[e?.code]||e?.say||'읽는 중에 문제가 생겼어요. 다시 올려 주세요.';
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);return[c,g]};
const blob=(c,q=.92)=>new Promise(r=>c.toBlob(r,'image/jpeg',q));
const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)});
async function toPages(files){
  const out=[];
  for(const f of files){
    if(f.type=='application/pdf'||/\.pdf$/i.test(f.name)){
      const base='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
      if(!window.pdfjsLib){await script(base+'pdf.min.js');pdfjsLib.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.js'}
      const pdf=await pdfjsLib.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise;
      for(let i=1;i<=Math.min(pdf.numPages,8);i++){const p=await pdf.getPage(i),v=p.getViewport({scale:1800/p.getViewport({scale:1}).width}),[c,g]=mkc(v.width,v.height);await p.render({canvasContext:g,viewport:v}).promise;out.push(c)}
    }else{
      const b=await createImageBitmap(f,{imageOrientation:'from-image'}),k=Math.min(1,2600/Math.max(b.width,b.height)),[c,g]=mkc(b.width*k,b.height*k);g.drawImage(b,0,0,c.width,c.height);out.push(c)}
  }
  return out;
}
// 왼쪽에 0~100 눈금자를 붙여 세로 위치를 정확히 읽게 한다
function ruled(p){const k=Math.min(1,1500/Math.max(p.width,p.height)),m=70,[c,g]=mkc(p.width*k+m,p.height*k);g.drawImage(p,m,0,p.width*k,p.height*k);g.fillStyle='#d00';g.font='bold 17px sans-serif';
  for(let i=0;i<=100;i++){const y=c.height*i/100;g.fillRect(i%5?m-10:m-22,y,i%5?10:22,1.5);if(i%5==0)g.fillText(i,4,Math.max(15,Math.min(c.height-2,y+6)))}return c}
const LAYOUT=`The image is one page (or phone screenshot) that may contain drum sheet music. A red ruler on the left edge shows vertical position from 0 (top) to 100 (bottom).
Find every system (one printed line of drum music). Ignore non-drum staves, tablature, photos, app interface and text.
Reply with only JSON:
{"title":string or "", "bpm":number or null, "num":4, "den":4, "swing":0|8|16, "legend":string, "systems":[{"top":number,"bottom":number,"bars":number,"first":number or null}]}
- top/bottom: ruler values that enclose the whole system including accents, beams, tuplet numbers above, and notes below the staff.
- bars: how many measures are printed in that system. Count barlines carefully. first: printed measure number at its start if shown.
- num/den: time signature. Common time and cut time are 4/4. If none is printed, infer it from the note values.
- bpm: tempo per beat (per dotted quarter in 6/8, 9/8, 12/8), null if not printed.
- swing: 16 if the page says two sixteenths are played as a triplet pair (or "shuffle/bounce 16ths"), 8 if two eighths are swung, otherwise 0.
- legend: if the page has a drum key, say briefly which staff position and notehead is which instrument, otherwise "".
If there is no drum music, use "systems":[].`;
const TRANS=(s,y,prev)=>{const nb=s.den==8&&s.num%3==0?s.num/3:s.num,c=nb!=s.num;return`Image 1 is one line of drum sheet music, cropped from a page. Images 2 and 3 are the left and right parts of the same line enlarged (they overlap in the middle): use them to see details. Parts of the lines above or below may show at the edges: ignore them and read only the complete line in the vertical middle.
Time signature ${s.num}/${s.den}: every measure has exactly ${nb} beats${c?' (each a dotted quarter = 3 eighths)':''}. This line should have about ${y.bars} measures. A measure that holds only a whole rest still counts: write it as all "." beats. Coloured highlights are a playback cursor, not notation.
${s.legend?'Drum key on this page: '+s.legend+'\n':''}Transcribe every note exactly. Do not simplify, complete, or guess a typical groove.

FORMAT. A measure is an array of ${nb} beat strings. A beat string divides the beat into equal slots separated by spaces; "." is an empty slot (rest or a held note). Use as many slots as that beat needs: ${c?'1, 3 (eighths), 6 (sixteenths), 12':'1 (quarter), 2 (eighths), 4 (sixteenths), 8 (thirty-seconds), 3 (eighth triplet), 6 (sixteenth sextuplet or sixteenth triplets)'}. Write swung notes as printed, not as triplets.
Letters struck together are written together, e.g. "xk":
k bass drum (filled head, bottom space) · s snare (filled head, third space from bottom) · g ghost snare (small or in parentheses) · i cross-stick or rim (x head at the snare position) · x closed hi-hat (x head above the top line) · o open hi-hat (same with a small circle) · p hi-hat pedal (x head below the staff) · r ride (x head on the top line) · b ride bell (diamond) · c crash (x head on or above a ledger line above the staff) · t high tom · m middle tom · f floor tom (second space from bottom)
On a one-line staff all filled heads are s unless the key says otherwise. UPPERCASE a letter when that note has an accent (>) or marcato: an accent stands directly above its NOTEHEAD. With stems up the stem is at the right edge of the head, so the accent of a note appears just LEFT of that note's stem, between the previous stem and its own. For every accent, find the notehead straight below it and count its position in the beamed group (1st, 2nd, 3rd, 4th); the first notehead of a group lies a little left of where the beam starts. In a chord with an accent, uppercase the snare if there is one, otherwise the top note.
Examples (4/4): eighth hats with kick 1, snare 2 -> ["xk x","xs x",...]. Sixteenths with accent on the third -> "s s S s". Dotted eighth + sixteenth -> "k . . k". Quarter rest -> ".".
A one-measure repeat sign (%) is the string "%" in place of the array.

Method: go measure by measure, beat by beat, using the beams to find beats, and check each measure has ${nb} beats.
Reply with only JSON:
{"accents":[for each measure, a list of its accent marks from left to right as "beat.position", e.g. ["1.1","4.3"], or [] when none], "measures":[...], "repeatStart":[measure indexes in this line, from 0, with a |: at their left], "repeatEnd":[indexes with a :| at their right], "ending1":[index where a "1." bracket begins], "sections":[{"i":0,"name":"A"}] for rehearsal marks or section names, "unsure":[indexes you could not read with confidence]}`};
const CHECK=(t,m)=>t+`

A first reading of this line gave these measures:
${JSON.stringify(m)}
It may contain mistakes. Check it against the images mark by mark. Typical mistakes: an accent placed one note too early or too late, an accent missed or added, a whole-rest measure missed or merged with its neighbour, a wrong number of notes in a beat. Reply with the full corrected JSON in the same format.`;
// 줄 전체와 좌우 확대 사진
async function views(c){const out=[await blob(c)];for(const f of[0,.44]){const w=c.width*.56,k=Math.min(2.5,1700/w),[d,g]=mkc(w*k,c.height*k);g.imageSmoothingQuality='high';g.drawImage(c,c.width*f,0,w,c.height,0,0,d.width,d.height);out.push(await blob(d))}return out}
const norm=r=>(Array.isArray(r?.measures)?r.measures:[]).map(m=>Array.isArray(m)?m.map(cleanBeat).join('|'):String(m));
// 악센트 목록과 음표에 적은 악센트가 서로 다른 마디
const clash=r=>norm(r).map((m,i)=>{const l=r.accents?.[i];return Array.isArray(l)&&l.length!=m.split(/[ |]/).filter(t=>/[A-Z]/.test(t)).length?i:-1}).filter(i=>i>=0);
const ints=(a,n)=>(Array.isArray(a)?a:[]).map(Number).filter(i=>Number.isInteger(i)&&i>=0&&i<n);
async function readScore(sample,files,signal,ui){
  const pages=await toPages(files);if(!pages.length)throw{say:'파일을 열지 못했어요.'};
  const S={title:'',bpm:0,num:4,den:4,swing:0,sec:[],rep:{s:[],e:[],f:[]},chk:[],bars:[],line:[]},strips=[],jobs=[];let legend='',first=true;
  for(const [i,p] of pages.entries()){
    ui.page(p,pages.length>1?`${i+1}/${pages.length}쪽에서 악보 줄을 찾는 중이에요.`:'악보 줄을 찾는 중이에요. 1분쯤 걸릴 수 있어요.');
    const a=await sample.json(LAYOUT,{images:[await blob(ruled(p))],signal});
    const sys=(Array.isArray(a?.systems)?a.systems:[]).map(q=>({top:+q.top,bottom:+q.bottom,bars:Math.max(1,Math.min(16,+q.bars||4))})).filter(q=>q.bottom>q.top&&q.top>=0&&q.bottom<=101).sort((u,v)=>u.top-v.top).slice(0,24);
    if(!sys.length)continue;
    if(first){first=false;const n=+a.num,d=+a.den;if([2,3,4,5,6,7,9,12].includes(n)&&[4,8].includes(d)){S.num=n;S.den=d}S.bpm=+a.bpm>=30&&+a.bpm<=220?Math.round(+a.bpm):0;S.swing=[8,16].includes(+a.swing)?+a.swing:0;S.title=String(a.title||'').slice(0,80)}
    legend=legend||String(a.legend||'').slice(0,600);
    for(const y of sys){const h=(y.bottom-y.top)/100*p.height,t=Math.max(0,y.top/100*p.height-h*.22),b=Math.min(p.height,y.bottom/100*p.height+h*.22),k=Math.min(2,1700/p.width),[c,g]=mkc(p.width*k,(b-t)*k);g.drawImage(p,0,t,p.width,b-t,0,0,c.width,c.height);jobs.push({y,c,p,i:jobs.length})}
  }
  if(!jobs.length)throw{say:'드럼 악보를 찾지 못했어요. 악보가 크고 또렷하게 나온 사진으로 다시 올려 주세요.'};
  const head={num:S.num,den:S.den,legend},res=[];let done=0,next=0,fatal=null;
  ui.lines(jobs);
  const work=async()=>{while(next<jobs.length&&!fatal){const j=jobs[next++];
    try{const im=(await views(j.c)).slice(0,ui.max),t=TRANS(head,j.y),a=await sample.json(t,{images:im,signal});res[j.i]=a;
      if(Array.isArray(a?.measures)){try{const b=await sample.json(CHECK(t,a.measures),{images:im,signal});
        if(Array.isArray(b?.measures)&&b.measures.length){const x=norm(a),y=norm(b);b.unsure=[...(Array.isArray(b.unsure)?b.unsure:[]),...clash(b),...y.map((m,i)=>m!=x[i]?i:-1).filter(i=>i>=0)];res[j.i]=b}}
        catch(e){if(!['invalid_json','upstream_error','empty_completion','refused'].includes(e?.code))throw e}}}
    catch(e){if(['invalid_json','upstream_error','empty_completion','refused'].includes(e?.code))res[j.i]=null;else{fatal=e;throw e}}
    done++;ui.done(j.i,!!res[j.i],done,jobs.length)}};
  await Promise.all([work(),work()]);
  if(res.every(r=>!r))throw{say:'악보를 읽지 못했어요. 더 크고 또렷한 사진으로 다시 올려 주세요.'};
  const nb=beatsOf(S);
  for(const j of jobs){const r=res[j.i],ms=Array.isArray(r?.measures)&&r.measures.length?r.measures.slice(0,24):Array(j.y.bars).fill(null),at=S.bars.length;
    ms.forEach((m,i)=>{const b=S.bars.length;
      if(m==='%'||(Array.isArray(m)&&m.length==1&&m[0]=='%')){S.bars.push(b?[...S.bars[b-1]]:Array(nb).fill('.'));if(!b)S.chk.push(b)}
      else{const a=Array.isArray(m)?m.map(cleanBeat):[];if(a.length!=nb)S.chk.push(b);S.bars.push(Array.from({length:nb},(_,q)=>a[q]||'.'))}
      S.line.push(j.i)});
    const n=ms.length,add=(l,v)=>ints(v,n).forEach(i=>l.includes(at+i)||l.push(at+i));
    if(n!=j.y.bars&&r)S.chk.includes(at)||S.chk.push(at);
    add(S.rep.s,r?.repeatStart);add(S.rep.e,r?.repeatEnd);add(S.rep.f,r?.ending1);add(S.chk,r?.unsure);
    for(const q of Array.isArray(r?.sections)?r.sections:[])if(Number.isInteger(q?.i)&&q.i>=0&&q.i<n&&q.name)S.sec.push({bar:at+q.i,name:String(q.name).slice(0,16)});
    const k=Math.min(1,1700/j.c.width),[c,g]=mkc(j.c.width*k,j.c.height*k);g.drawImage(j.c,0,0,c.width,c.height);strips.push(c.toDataURL('image/jpeg',.82))}
  S.chk.sort((a,b)=>a-b);S.title=S.title||(files[0].name||'').replace(/\.[^.]+$/,'').slice(0,80)||'새 악보';
  return{score:S,strips};
}

async function toCanvas(url){const im=new Image();im.src=url;await im.decode();const[c,g]=mkc(im.naturalWidth,im.naturalHeight);g.drawImage(im,0,0);return c}
// 사용자가 틀렸다고 한 마디가 있는 줄을 다시 읽는다. 돌려주는 값: 그 줄의 마디 전체
async function rereadLine(sample,s,q,images,signal){
  const nb=beatsOf(s);
  const t=TRANS({num:s.num,den:s.den,legend:''},{bars:q.old.length})+`

This is a correction pass. ${q.page?`The images are the whole page, not a single line. Find the measures numbered ${q.first} to ${q.first+q.old.length-1} (match them to the reading below) and read only those.`:''}
The current reading of these ${q.old.length} measures (indexes from 0) is:
${JSON.stringify(q.old)}
The musician compared it with the original and says these measure indexes are WRONG: ${JSON.stringify(q.bad)}.
${q.note?'The musician\'s note about what is wrong, in their words (a hint about the notation only): '+JSON.stringify(q.note)+'\n':''}Read those measures again from scratch, note by note, without trusting the current reading: count notes in each beam group, find the notehead under every accent, check ghost notes, open hi-hats, kicks and rests. Then check the others. If a measure was missed or merged, add it.
Reply with the full JSON for ALL ${q.old.length} measures (or the corrected number of measures) in order. If the image really shows what the current reading says, return it unchanged.`;
  const r=await sample.json(t,{images,signal,cache:false}),m=Array.isArray(r?.measures)?r.measures.slice(0,24):[];
  if(!m.length)throw{say:'이 줄을 다시 읽지 못했어요. 한 번 더 해 보거나 직접 고쳐 주세요.'};
  const out=[];m.forEach((b,i)=>out.push(b==='%'||(Array.isArray(b)&&b[0]=='%')?[...(out[i-1]||q.old[0])]:Array.from({length:nb},(_,k)=>cleanBeat(Array.isArray(b)?b[k]:'.'))));
  return out;
}

// ---- 사용자가 자기 Claude에 직접 보낼 요청문과, 그 답을 악보로 바꾸기
const PAGE_ASK=`첨부한 드럼 악보 사진을 읽어서 아래 형식의 JSON 코드 블록 하나로만 답해 줘. 설명은 쓰지 마.

{"title":"","bpm":null,"num":4,"den":4,"swing":0,"measures":[["x x","x x","x x","x x"]],"repeatStart":[],"repeatEnd":[],"ending1":[],"sections":[{"i":0,"name":"A"}],"unsure":[]}

- measures: every printed measure of the whole page, in order. One measure is an array with one string per beat (4 strings in 4/4, 3 in 3/4; in 6/8 and 12/8 a beat is a dotted quarter, so 2 and 4 strings). Cut time and common time are 4/4.
- A beat string splits the beat into equal slots separated by spaces. "." is an empty slot (rest or held note). Slots per beat: 1 quarter, 2 eighths, 4 sixteenths, 8 thirty-seconds, 3 eighth triplet, 6 sextuplet or sixteenth triplets (in 6/8 and 12/8: 3 eighths, 6 sixteenths). Dotted eighth + sixteenth is "s . . s". Write swung notes as printed.
- Notes struck together are written together, for example "xk". Letters: k bass drum, s snare, g ghost snare (small or in parentheses), i cross-stick or rim, x closed hi-hat (x above the top line), o open hi-hat (with a small circle), p hi-hat pedal (x below the staff), r ride (x on the top line), b ride bell (diamond), c crash (x above the staff on a ledger line), t high tom, m middle tom, f floor tom. If the page has a drum key, follow it. On a one-line staff filled heads are s.
- Accents (>): write that letter in UPPERCASE. The accent belongs to the notehead straight below it. With stems up it appears just left of that note's own stem, so find the notehead under it and count its position in the beamed group.
- A measure with only a whole rest still counts: write "." for every beat. Write out one-bar repeat signs (%) as a copy of the previous measure.
- repeatStart: indexes (from 0) of measures with |: at their left. repeatEnd: indexes with :| at their right. ending1: index where a "1." bracket begins. sections: rehearsal marks or section names.
- bpm: printed tempo or null. swing: 16 if sixteenths are marked as swung (two sixteenths = triplet), 8 if eighths are swung, else 0. unsure: indexes you could not read with confidence.
- Read line by line, zooming in on each line. Do not guess a typical groove. Before answering, check that every measure has the right number of beats and that every accent mark is used once.`;
function fromAnswer(text){
  const t=String(text||'').replace(/[\u201c\u201d\u201e]/g,'"').replace(/\u00a0/g,' ');if(!t.trim())throw{say:'Claude의 답을 붙여 넣어 주세요.'};
  const f=t.match(/```(?:json)?\s*([\s\S]*?)```/),i=t.indexOf('{'),j=t.lastIndexOf('}');let a=null;
  for(const x of[f&&f[1],i>=0&&j>i&&t.slice(i,j+1)])if(x&&!a)try{a=JSON.parse(x)}catch{}
  if(!a)throw{say:'답에서 악보를 찾지 못했어요. Claude의 답 아래 복사 버튼으로 전체를 복사해 주세요.'};
  const ms=Array.isArray(a.measures)?a.measures.slice(0,400):[];if(!ms.length)throw{say:'답에 마디가 없어요. 악보 사진이 첨부됐는지 확인하고 다시 보내 주세요.'};
  const s={title:String(a.title||'').slice(0,80)||'새 악보',bpm:+a.bpm>=30&&+a.bpm<=220?Math.round(+a.bpm):0,num:[2,3,4,5,6,7,9,12].includes(+a.num)?+a.num:4,den:+a.den==8?8:4,swing:[8,16].includes(+a.swing)?+a.swing:0,sec:[],rep:{s:[],e:[],f:[]},chk:[],line:[],bars:[]},nb=beatsOf(s);
  ms.forEach((m,b)=>{if(m==='%'||(Array.isArray(m)&&m.length==1&&m[0]=='%'))return s.bars.push(b?[...s.bars[b-1]]:Array(nb).fill('.'));const q=Array.isArray(m)?m.map(cleanBeat):[];if(q.length!=nb)s.chk.push(b);s.bars.push(Array.from({length:nb},(_,i)=>q[i]||'.'))});
  const n=ms.length;s.rep={s:ints(a.repeatStart,n),e:ints(a.repeatEnd,n),f:ints(a.ending1,n)};s.chk=[...new Set([...s.chk,...ints(a.unsure,n)])].sort((x,y)=>x-y);
  for(const q of Array.isArray(a.sections)?a.sections:[])if(Number.isInteger(q?.i)&&q.i>=0&&q.i<n&&q.name)s.sec.push({bar:q.i,name:String(q.name).slice(0,16)});
  return s;
}
