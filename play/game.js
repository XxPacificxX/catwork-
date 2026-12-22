{
const $=i=>document.getElementById(i),esc=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const two=n=>String(n).padStart(2,'0'),keyOf=d=>d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate());
const dateOf=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)},today=()=>keyOf(new Date());
const back=(k,n)=>{const d=dateOf(k);d.setDate(d.getDate()-n);return keyOf(d)};
const clock=s=>(s/60|0)+':'+two(Math.floor(s)%60);
const furs=[['#f2a14b','#c9682b','#33202b'],['#4a4350','#2e2833','#fff'],['#b7bcc4','#7d8590','#33202b'],['#fffaf0','#e2b07a','#33202b'],['#e8cfae','#7a5040','#33202b']];
const KEY='catnap1';let db={games:{},auto:false},key,puz,game,hist=[],hint=null,lesson=-1,seenDay=today();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch{}};
const say=t=>$('msg').textContent=t;

const names=['','easy','medium','hard'],isPrac=k=>!/^\d/.test(k);
// Each save carries its own quilt, so later changes to the generator can't alter a game in progress.
function load(k){let g=db.games[k];
  if(g&&!g.q&&(g.on||g.done||k[0]==='p'||g.s.some(v=>v))){const n=k[0]==='p'?+k[1]:sizes[dateOf(k).getDay()],q=make('catnap:'+k,n);g.q={r:q.reg.join(''),l:rate(q.reg,n)}}
  if(!g?.q){const d=isPrac(k)?0:dateOf(k).getDay(),l=isPrac(k)?+k[1]:levels[d],n=isPrac(k)?+k[2]:sizes[d],q=quilt('catnap2:'+k,n,l);
    g=db.games[k]={s:Array(n*n).fill(0),t:0,hints:0,done:false,q:{r:q.reg.join(''),l:q.level}}}
  const reg=[...g.q.r].map(Number),n=Math.sqrt(reg.length);puz={n,reg,cols:solve(reg,n,1)[0],level:g.q.l};return g}
function board(){const n=puz.n,b=$('board');b.style.gridTemplateColumns=`repeat(${n},minmax(0,1fr))`;
  b.innerHTML=puz.reg.map((g,i)=>`<button data-i="${i}" tabindex="${i?-1:0}"></button>`).join('')}
function open(k){lesson=-1;key=k;game=load(k);hist=[];hint=null;save();
  $('name').textContent=[isPrac(k)?'Practice':dateOf(k).toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'}),puz.n+'×'+puz.n,names[puz.level]].filter(Boolean).join(', ');
  board();say(game.done?doneText():'Start with the smallest patch.');draw();side()}

// The lesson: a 4×4 quilt played in guided steps. `on` lists the squares in play, `want` is what they must hold.
const lessons=[
  {on:[1],want:2,text:'Every coloured patch needs one cat. This patch is a single square, so its cat must go here. Tap it twice.'},
  {on:[0,2,3,4,5,6,9,13],want:1,text:'That cat rules out its row, its column and every square it touches. Drag across these, or tap each once, to cross them out.'},
  {on:[7],want:2,text:'Now this row has only one square left. Tap it twice to add a cat.'},
  {text:'The last two are yours. Remember: one cat in each row, column and patch, and none touching.'}];
function teach(){key='lesson';lesson=0;hint=null;hist=[];const reg=[2,0,1,1,2,2,1,1,2,2,3,3,3,3,3,3];
  puz={n:4,reg,cols:[1,3,0,2]};game={s:Array(16).fill(0),t:0,hints:0,done:false};
  $('name').textContent='Lesson, 4×4';board();say(lessons[0].text);draw();side()}
const locked=i=>lesson>=0&&lessons[lesson].on&&!lessons[lesson].on.includes(i);
function leave(){db.taught=true;open(today())}

const seesCat=(i,j)=>clash(puz.reg,puz.n,i,j);
const cats=()=>game.s.flatMap((v,i)=>v===2?[i]:[]);
const isAuto=(i,cs)=>db.auto&&lesson<0&&!game.s[i]&&cs.some(j=>seesCat(i,j));

function draw(){const n=puz.n,cs=cats(),L=lesson>=0&&!game.done?lessons[lesson].on:null;
  [...$('board').children].forEach((b,i)=>{const g=puz.reg[i],v=game.s[i],bad=v===2&&cs.some(j=>seesCat(i,j)),auto=isAuto(i,cs),f=furs[g%5];
    b.className=['p'+g,i>=n&&puz.reg[i-n]!==g?'t':'',i%n&&puz.reg[i-1]!==g?'l':'',v===2?'cat':v||auto?'x':'',auto?'auto':'',bad?'bad':'',(hint?.shown&&hint.at.includes(i))||L?.includes(i)?'hint':'',(hint&&!hint.look.includes(i)&&!(hint.shown&&hint.at.includes(i)))||(L&&!L.includes(i))?'dim':''].join(' ');
    b.innerHTML=v===2?`<svg style="--f:${f[0]};--m:${f[1]};--e:${f[2]}"><use href="#${bad?'awake':'sleep'}"/></svg>`:v||auto?'<svg><use href="#cross"/></svg>':'';
    b.setAttribute('aria-label',`Row ${(i/n|0)+1}, column ${i%n+1}, patch ${g+1}, ${v===2?(bad?'cat, awake':'cat'):v||auto?'crossed out':'empty'}`)});
  $('play').classList.toggle('won',game.done);$('time').textContent=clock(game.t);
  $('undo').disabled=!hist.length||game.done;$('hint').disabled=game.done||!!hint?.shown;$('hint').textContent=hint&&!hint.shown?'Show me':'Hint';$('clear').textContent=game.done?'Play again':'Clear';$('share').hidden=!game.done;
  const T=lesson>=0;for(const b of['undo','hint','clear','time'])$(b).hidden=T;if(T)$('share').hidden=true;$('skip').hidden=!T;$('skip').textContent=T&&game.done?"Play today's quilt":'Skip lesson';$('skip').classList.toggle('main',T&&game.done)}

function doneText(){return`All ${puz.n} cats are asleep. You took ${clock(game.t)} with ${game.hints===0?'no hints':game.hints===1?'1 hint':game.hints+' hints'}.`}
function keep(){hist.push(game.s.slice());if(hist.length>300)hist.shift()}
function after(){const cs=cats(),bad=cs.some(i=>cs.some(j=>seesCat(i,j)));
  if(lesson>=0){const l=lessons[lesson];
    if(l.on){if(l.on.every(i=>game.s[i]===l.want))lesson++;say(lessons[lesson].text)}
    else if(cs.length===4&&!bad){game.done=true;db.taught=true;save();say("That's the whole game. Bigger quilts use the same idea: rule squares out until only one is left.")}
    else say(bad?'Two cats woke each other up. Try moving one.':l.text);
    return draw()}
  const prev=hist[hist.length-1];
  if(hint?.shown&&!hint.fix&&prev&&game.s.every((v,i)=>v===prev[i]||hint.at.includes(i))&&hint.at.some(i=>game.s[i]!==hint.want)&&hint.at.every(i=>game.s[i]===0||game.s[i]===1)){save();return draw()}
  hint=null;
  if(cs.length===puz.n&&!bad){game.done=true;if(!isPrac(key)&&!game.on)game.on=today();say(doneText());side()}
  else say(bad?'Two cats woke each other up.':cs.length?`${cs.length} of ${puz.n} cats tucked in.`:'');
  save();draw()}
function cycle(i){if(game.done||locked(i))return;keep();const v=game.s[i];game.s[i]=v===2?0:v===1||isAuto(i,cats())?2:1;after()}

// Tap and drag
let drag=null;const at=e=>{const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('#board button');return b?+b.dataset.i:-1};
$('board').addEventListener('pointerdown',e=>{const i=at(e);if(i<0||e.button)return;drag={i,moved:false,to:game.s[i]===1?0:1};try{$('board').setPointerCapture(e.pointerId)}catch{}});
$('board').addEventListener('pointermove',e=>{if(!drag||game.done)return;const i=at(e);if(i<0||(i===drag.i&&!drag.moved))return;
  if(!drag.moved){drag.moved=true;keep();paint(drag.i);drag.last=drag.i}
  // Fill squares a fast drag jumped over
  const n=puz.n,r=drag.last/n|0,c=drag.last%n,dr=(i/n|0)-r,dc=i%n-c,k=Math.max(Math.abs(dr),Math.abs(dc));
  for(let q=1;q<=k;q++)paint(Math.round(r+dr*q/k)*n+Math.round(c+dc*q/k));drag.last=i;draw()});
function paint(i){if(game.s[i]!==2&&!locked(i))game.s[i]=drag.to}
$('board').addEventListener('pointerup',()=>{if(!drag)return;const d=drag;drag=null;focusCell(d.i);d.moved?after():cycle(d.i)});
$('board').addEventListener('pointercancel',()=>{if(drag?.moved)after();drag=null});
function focusCell(i){const c=$('board').children;[...c].forEach((b,j)=>b.tabIndex=j===i?0:-1);c[i].focus({preventScroll:true})}
$('board').addEventListener('keydown',e=>{const i=+e.target.dataset.i,n=puz.n;if(isNaN(i))return;
  const to={ArrowUp:i-n,ArrowDown:i+n,ArrowLeft:i%n?i-1:-1,ArrowRight:i%n<n-1?i+1:-1}[e.key];
  if(to!==undefined){e.preventDefault();if(to>=0&&to<n*n)focusCell(to)}
  else if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)cycle(i)}});
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();$('undo').click()}});

$('undo').onclick=()=>{if(!hist.length||game.done||lesson>=0)return;game.s=hist.pop();hint=null;after()};
$('clear').onclick=()=>{if(game.done){Object.assign(game,{s:game.s.map(()=>0),t:0,hints:0,done:false});hist=[]}else{keep();game.s=game.s.map(()=>0)}hint=null;after()};
// Hints come in two presses: where to look, then what to do there.
$('hint').onclick=()=>{if(hint){hint.shown=true;say(hint.tell);draw();return}
  game.hints++;hint=findHint();save();say(hint.nudge);draw()};
function findHint(){const n=puz.n,all=[...Array(n*n).keys()],right=i=>puz.cols[i/n|0]===i%n,cs=cats();
  let i=cs.find(c=>!right(c));if(i!==undefined)return{look:cs,at:[i],fix:1,nudge:'One of your cats is in the wrong spot.',tell:'This is the cat to move.'};
  i=all.find(c=>game.s[c]===1&&right(c));if(i!==undefined)return{look:all.filter(c=>game.s[c]===1),at:[i],fix:1,nudge:'One of your crosses is covering a good spot.',tell:'This cross needs to go.'};
  const open=all.map(c=>!game.s[c]&&!cs.some(j=>seesCat(c,j))),d=step(puz.reg,n,open,cs);
  if(!d){const c=all.find(c=>right(c)&&open[c]);return{look:all.filter(j=>puz.reg[j]===puz.reg[c]),at:[c],want:2,nudge:'This older quilt needs a guess. Try this patch.',tell:'A cat goes here.'}}
  const w=['patch','row','column'],pl=['patches','rows','columns'],kind=[c=>puz.reg[c],c=>c/n|0,c=>c%n],u=d.units[0],name=w[u.w];
  const look=all.filter(c=>d.units.some(x=>kind[x.w](c)===x.g)),skip=look.some(c=>!game.s[c]&&!open[c])?' Skip squares your cats already rule out.':'';
  if(!d.k)return{look,at:[d.cat],want:2,nudge:`Only one spot is left in this ${name}.${skip}`,tell:'So a cat goes here.'};
  if(d.k===1)return{look,at:d.out,want:1,nudge:`Where can this ${name}'s cat still go?${skip} Each choice rules out some of the same squares.`,tell:`Wherever this ${name}'s cat ends up, it rules out the marked square${d.out.length>1?'s':''}. Cross ${d.out.length>1?'them':'it'} out.`};
  const num=['two','three','four'][d.k-2];
  return{look,at:d.out,want:1,nudge:`These ${num} ${pl[u.w]} only have room in the same ${num} ${pl[d.b]}.${skip}`,tell:`Their cats will use up ${d.k===2?'both':'all '+num} ${pl[d.b]}, so nothing else fits there. Cross out the marked square${d.out.length>1?'s':''}.`}}
$('share').onclick=async()=>{const t=`Catchwork, ${$('name').textContent}\nSolved in ${clock(game.t)}, ${game.hints?game.hints+(game.hints>1?' hints':' hint'):'no hints'}\nStreak: ${streaks().now}`;
  const url=new URL('../',location.href).href;
  // Phones get their share sheet, everything else gets the clipboard.
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({text:t,url})}catch{}return}
  try{await navigator.clipboard.writeText(t+'\n'+url);say('Result copied.')}catch{say(t)}};
$('practice').onclick=e=>{const l=e.target.dataset.l;if(!l)return;for(const k in db.games)if(isPrac(k))delete db.games[k];
  open('q'+l+(l==='1'?6:l==='2'?7:8)+Math.random().toString(36).slice(2,8))};
$('teach').onclick=()=>{teach();$('play').scrollIntoView({block:'start'})};$('skip').onclick=leave;
$('auto').onchange=e=>{db.auto=e.target.checked;save();draw()};

function streaks(){const hit=k=>db.games[k]?.on===k,t=today();let now=0,k=hit(t)?t:back(t,1);while(hit(k)){now++;k=back(k,1)}
  let best=0;for(const g of Object.keys(db.games)){if(!hit(g))continue;let c=0,d=g;while(hit(d)){c++;d=back(d,1)}best=Math.max(best,c)}return{now,best}}
function side(){const t=today(),s=streaks();
  $('days').innerHTML=[6,5,4,3,2,1,0].map(a=>{const k=back(t,a),d=dateOf(k),done=!!db.games[k]?.on;
    return`<button data-k="${k}" class="${done?'done':''}" aria-current="${k===key}" aria-label="${esc(d.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'}))}${done?', solved':''}">${esc(d.toLocaleDateString(undefined,{weekday:'short'}))}<b>${d.getDate()}</b></button>`}).join('');
  $('stats').innerHTML=[['Day streak',s.now],['Best streak',s.best],['Quilts solved',Object.values(db.games).filter(g=>g.on).length]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}
$('days').onclick=e=>{const b=e.target.closest('button');if(b)open(b.dataset.k)};

setInterval(()=>{if(document.hidden||!game||game.done||lesson>=0||!game.s.some(v=>v))return;game.t++;$('time').textContent=clock(game.t);if(game.t%5===0)save()},1000);
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();return}if(today()!==seenDay){seenDay=today();side();say("A new quilt is ready in this week's quilts.")}});

// A link such as play/#2026-12-21 opens that day, if it is one of the last seven.
function fromLink(){const k=location.hash.slice(1),t=today();for(let a=0;a<7;a++)if(back(t,a)===k)return k}
addEventListener('hashchange',()=>{const k=fromLink();if(k&&k!==key)open(k)});

// Installing. Chrome and Edge offer a prompt; Safari and Firefox need instructions.
let ask=null;const how=t=>$('how').textContent=t,ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
$('get').hidden=matchMedia('(display-mode:standalone)').matches||!!navigator.standalone;
how(ios?'In Safari, tap Share, then Add to Home Screen. It opens like any other app and works offline.':"Open your browser's menu and choose Install or Add to Home screen. It works offline.");
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;how('It opens in its own window and works offline.');$('install').hidden=false});
$('install').onclick=async()=>{if(!ask)return;ask.prompt();await ask.userChoice;ask=null;$('install').hidden=true};
addEventListener('appinstalled',()=>$('get').hidden=true);
if('serviceWorker'in navigator)navigator.serviceWorker.register('../sw.js').catch(()=>{});

try{const s=JSON.parse(localStorage.getItem(KEY));if(s?.games)db=s}catch{}
$('auto').checked=!!db.auto;
if(fromLink())open(fromLink());else if(!db.taught&&!Object.keys(db.games).length)teach();else open(today());
}
