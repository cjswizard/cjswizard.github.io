// 악보 데이터와 그리기
// 한 마디 = 박 문자열의 배열. 박 문자열은 칸을 띄어쓰기로 나눈다. 예: "xk . xg ." = 16분음표 4칸
// 글자: k 킥, s 스네어, g 작은 스네어, i 림, x 닫힌 하이햇, o 열린 하이햇, p 하이햇 페달, r 라이드, b 라이드 벨, c 크래시, t 하이탐, m 미들탐, f 플로어탐. 대문자 = 악센트
const LET='ksgixoprbctmf';
const NAMES={k:'킥',s:'스네어',i:'림',x:'하이햇',p:'하이햇 페달',r:'라이드',c:'크래시',t:'하이탐',m:'미들탐',f:'플로어탐'};
const PART=l=>{l=l.toLowerCase();return l=='g'?'s':l=='o'?'x':l=='b'?'r':l};
const HGT={c:-10,x:-5,o:-5,r:0,b:0,t:5,m:10,s:15,g:15,i:15,f:25,k:35,p:45},CROSS='cxorip';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const cleanBeat=s=>{const a=String(s??'').trim().split(/\s+/).slice(0,12).map(t=>[...new Set([...t].filter(c=>LET.includes(c.toLowerCase())))].join('')||'.');return a.join(' ')||'.'};
const slots=b=>b.split(' ').map(t=>t=='.'?'':t);
const compound=s=>s.den==8&&s.num%3==0;
const beatsOf=s=>compound(s)?s.num/3:s.num;
const gcd=(a,b)=>b?gcd(b,a%b):a;
// 쓸데없이 잘게 나눈 칸을 줄여 읽기 쉬운 음표로
function reduce(sl){let g=sl.length;sl.forEach((t,i)=>{if(t)g=gcd(g,i)});return g>1?sl.filter((_,i)=>i%g==0):sl}
function buildOrder(s){
  const out=[];let from=0;const R=s.rep||{s:[],e:[],f:[]};
  for(let i=0;i<s.bars.length;i++){
    if(R.s.includes(i))from=i;out.push(i);
    if(R.e.includes(i)){let f=R.f.find(x=>x>=from&&x<=i);f=f==null?i+1:f;for(let k=from;k<f;k++)out.push(k);from=i+1}
  }
  return out;
}
const oneLine=s=>{const u=[...s.bars.flat().join('')].filter(c=>LET.includes(c.toLowerCase())).map(PART);return u.length>0&&u.every(c=>c=='s'||c=='i')};
// 그린 뒤 재생선에 쓸 좌표 함수를 돌려준다
function drawScore(svg,s,opt){
  const W=svg.clientWidth||343,one=oneLine(s),nb=beatsOf(s),comp=compound(s);
  const bars=s.bars.map(b=>b.map(x=>reduce(slots(x))));
  const dens=Math.max(...bars.map(b=>b.reduce((a,x)=>a+Math.max(1,x.length),0)),nb*2);
  const L=one?32:36,per=opt.per||Math.max(1,Math.min(4,Math.floor((W-L)/(dens*(W<640?15:19)+24)))),bw=(W-L-4)/per,H=one?100:150,y0=one?68:78,rows=Math.ceil(bars.length/per);
  const Y=b=>(b/per|0)*H+y0,BX=b=>L+(b%per)*bw,pad=20,beatW=(bw-pad-4)/nb;
  const X=(b,q,u)=>BX(b)+pad+q*beatW+u*beatW;
  const hy=l=>one?0:HGT[l.toLowerCase()],INK='var(--ink)';let o='';
  const ln=(a,b,c,d,w=1.4,col=INK)=>`<line x1="${a.toFixed(1)}" y1="${b}" x2="${c.toFixed(1)}" y2="${d}" stroke="${col}" stroke-width="${w}"/>`;
  const tx=(x,y,t,z=13,e='')=>`<text x="${x}" y="${y}" font-size="${z}" fill="${INK}" ${e}>${esc(t)}</text>`;
  const mid=one?0:20,top=one?-16:0,bot=one?16:40,stem=one?-30:-36,MID='text-anchor="middle"';
  const dots=(x,y)=>[mid-6,mid+6].map(d=>`<circle cx="${x}" cy="${y+d}" r="2.2" fill="${INK}"/>`).join('');
  const rest=(x,y,k,dot)=>{y+=mid-17;let r;
    if(k==0)r=`<path d="M${x-3} ${y+4}l7 9c-5 5-4 7 1 13c-6-3-10 0-5 6" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
    else{r='';for(let j=0;j<k;j++)r+=`<circle cx="${x-3-j}" cy="${y+12+j*7}" r="2.3" fill="${INK}"/><path d="M${x-3-j} ${y+13+j*7}q5 2 8-3" fill="none" stroke="${INK}" stroke-width="1.5"/>`;r+=ln(x+5,y+10,x-1,y+20+k*6,1.5)}
    return r+(dot?`<circle cx="${x+10}" cy="${y+15}" r="1.8" fill="${INK}"/>`:'')};
  const R=s.rep||{s:[],e:[],f:[]},secAt=Object.fromEntries((s.sec||[]).map(q=>[q.bar,q.name]));
  for(let r=0;r<rows;r++){const y=r*H+y0,x1=L+Math.min(per,bars.length-r*per)*bw;
    for(const d of one?[0]:[0,10,20,30,40])o+=ln(0,y+d,x1,y+d,1.1,'var(--line)');
    o+=ln(6,y+mid-9,6,y+mid+9,4)+ln(12,y+mid-9,12,y+mid+9,4);
    if(!r)o+=tx(25,y+mid-1,s.num,20,MID+' font-weight="700"')+tx(25,y+mid+17,s.den,20,MID+' font-weight="700"')}
  bars.forEach((bar,b)=>{const y=Y(b),x0=BX(b),xe=x0+bw,hl=opt.edit===b||(opt.from!=null&&b>=opt.from&&b<opt.to);
    o+=`<rect class="bt" data-b="${b}" x="${x0}" y="${y-y0+4}" width="${bw}" height="${H-6}" fill="${hl?'var(--soft)':'transparent'}" opacity=".6"/>`;
    o+=tx(x0+1,y-y0+16,(b+1+(s.n0||0))+(s.chk?.includes(b)?' ?':''),13,s.chk?.includes(b)?'font-weight="700" style="--ink:var(--red)"':'');
    if(secAt[b])o+=tx(x0+30,y-y0+17,secAt[b],15,'font-weight="700"');
    if(R.s.includes(b))o+=ln(x0+1,y+top,x0+1,y+bot,4)+ln(x0+5,y+top,x0+5,y+bot)+dots(x0+9,y);
    if(R.f.includes(b))o+=ln(x0+3,y-y0+20,xe-6,y-y0+20,1.2)+ln(x0+3,y-y0+20,x0+3,y-y0+28,1.2)+tx(x0+7,y-y0+32,'1.',12);
    if(R.e.includes(b))o+=ln(xe-1,y+top,xe-1,y+bot,4)+ln(xe-6,y+top,xe-6,y+bot)+dots(xe-10,y);
    else o+=ln(xe,y+top,xe,y+bot,b==bars.length-1?4:1.4);
    if(bar.every(q=>q.every(t=>!t))){o+=`<rect x="${x0+bw/2-8}" y="${y+mid-(one?0:10)}" width="16" height="5.5" fill="${INK}"/>`;return}
    bar.forEach((sl,q)=>{const d=sl.length,on=sl.map((t,i)=>t?i:-1).filter(i=>i>=0);
      if(!on.length){o+=rest(X(b,q,0),y,0,comp);return}
      const lv=comp?(d<2?0:d<=3?1:d<=6?2:3):(d<2?0:d<=3?1:d<=7?2:3),tup=comp?![1,3,6,12].includes(d):![1,2,4,8].includes(d);
      const val=n=>{let k=0;while(2**(k+1)<=n)k++;return{bm:Math.max(0,lv-k),dot:n==3*2**(k-1)&&n<d||(comp&&n==d)}};
      if(on[0]>0){const v=val(on[0]);o+=rest(X(b,q,0),y,v.bm,v.dot)}
      const ns=on.map((i,j)=>({i,x:X(b,q,i/d),...val((on[j+1]??d)-i)})),rx=Math.max(3.4,Math.min(6,beatW/d*.42)),sx=n=>n.x+rx-.6,ty=y+stem;
      for(const n of ns){const t=[...sl[n.i]],low=Math.max(...t.map(hy));let g='';
        for(const l of t){const c=y+hy(l),k=l.toLowerCase();
          g+=k=='b'?`<path d="M${n.x} ${c-5}l5 5l-5 5l-5-5z" fill="${INK}"/>`:CROSS.includes(k)?ln(n.x-rx+1,c-4.5,n.x+rx-1,c+4.5,2)+ln(n.x-rx+1,c+4.5,n.x+rx-1,c-4.5,2):`<ellipse cx="${n.x}" cy="${c}" rx="${rx}" ry="${rx*.74}" transform="rotate(-18 ${n.x} ${c})" fill="${INK}"/>`;
          if(k=='c')g+=ln(n.x-rx-3,c,n.x+rx+3,c,1);
          if(k=='g')g+=tx(n.x-rx-2.5,c+5,'(',15,MID)+tx(n.x+rx+3,c+5,')',15,MID);
          if(k=='o')g+=`<circle cx="${n.x-3}" cy="${c-13}" r="3" fill="none" stroke="${INK}" stroke-width="1.4"/>`}
        g+=ln(sx(n),y+low-1,sx(n),ty,1.4);
        if(n.dot)g+=`<circle cx="${n.x+rx+4}" cy="${y+low-3}" r="1.8" fill="${INK}"/>`;
        if(t.some(l=>l!=l.toLowerCase()))g+=`<path d="M${n.x-4} ${ty-14}l11 4l-11 4" fill="none" stroke="${INK}" stroke-width="2.1"/>`;
        o+=`<g data-n="${b}-${q}-${n.i*(slots(s.bars[b][q]).length/d)}">${g}</g>`}
      let single=new Set();
      for(let l=1;l<=3;l++)for(let j=0;j<ns.length;){if(ns[j].bm<l){j++;continue}
        let e=j;while(e+1<ns.length&&ns[e+1].bm>=l)e++;const yy=ty+1.5+(l-1)*7;
        if(e>j)o+=ln(sx(ns[j])-.7,yy,sx(ns[e])+.7,yy,4.4);
        else if(l==1){single.add(j);for(let f=0;f<ns[j].bm;f++)o+=`<path d="M${sx(ns[j])} ${ty+f*7}q1 6 6 9q3 4 0 8" fill="none" stroke="${INK}" stroke-width="1.9"/>`}
        else if(!single.has(j)){const lf=j>0&&ns[j-1].bm>=1;o+=ln(sx(ns[j]),yy,sx(ns[j])+(lf?-7:7),yy,4.4)}
        j=e+1}
      if(tup){const a=X(b,q,0)-3,z=X(b,q,(d-1)/d)+rx+2,m=(a+z)/2,yy=ty-18;o+=ln(a,yy,m-7,yy,1)+ln(m+7,yy,z,yy,1)+ln(a,yy,a,yy+4,1)+ln(z,yy,z,yy+4,1)+tx(m,yy+4,d,12,MID+' font-style="italic"')}
    })});
  o+='<line id="hd" stroke="var(--head)" stroke-width="3" visibility="hidden" pointer-events="none"/>';
  svg.style.height=rows*H+'px';svg.innerHTML=o;
  return{X,Y,H,per,y1:one?-52:-60,y2:one?20:52,row:b=>b/per|0};
}
