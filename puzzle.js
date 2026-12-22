// Puzzle generator: same seed text always gives the same quilt.
function rng(text){let h=2166136261;for(const c of text)h=Math.imul(h^c.charCodeAt(0),16777619);
  return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function near(i,n){const r=i/n|0,c=i%n,o=[];if(r)o.push(i-n);if(r<n-1)o.push(i+n);if(c)o.push(i-1);if(c<n-1)o.push(i+1);return o}
// Up to `max` solutions, each a list of columns by row.
function solve(reg,n,max){const out=[],cols=[];
  (function go(r,cm,rm){if(r===n){out.push(cols.slice());return}
    for(let c=0;c<n&&out.length<max;c++){const g=reg[r*n+c];if(cm>>c&1||rm>>g&1||(r&&Math.abs(c-cols[r-1])<2))continue;cols[r]=c;go(r+1,cm|1<<c,rm|1<<g)}})(0,0,0);
  return out}
function joined(reg,n,skip){const g=reg[skip],cells=[];reg.forEach((v,i)=>{if(v===g&&i!==skip)cells.push(i)});
  if(!cells.length)return false;const seen=new Set([cells[0]]),q=[cells[0]];
  while(q.length)for(const j of near(q.pop(),n))if(j!==skip&&reg[j]===g&&!seen.has(j)){seen.add(j);q.push(j)}
  return seen.size===cells.length}
function make(seed,n){const rnd=rng(seed),pick=a=>a[rnd()*a.length|0];
  for(;;){
    const cols=[];let ok=true;
    for(let r=0;r<n;r++){const free=[];for(let c=0;c<n;c++)if(!cols.includes(c)&&(!r||Math.abs(c-cols[r-1])>1))free.push(c);if(!free.length){ok=false;break}cols.push(pick(free))}
    if(!ok)continue;
    const reg=Array(n*n).fill(-1);cols.forEach((c,r)=>reg[r*n+c]=r);
    for(let left=n*n-n;left;){const i=rnd()*n*n|0;if(reg[i]<0)continue;const o=near(i,n).filter(j=>reg[j]<0);if(o.length){reg[pick(o)]=reg[i];left--}}
    // Break every rival solution by moving one of its squares to a neighbouring patch.
    for(let step=0;step<150;step++){
      const rival=solve(reg,n,2).find(s=>s.some((c,r)=>c!==cols[r]));
      if(!rival){const size=Array(n).fill(0);reg.forEach(g=>size[g]++);if(size.filter(s=>s===1).length<=(n>7?1:2))return{n,reg,cols};break}
      const moves=[];rival.forEach((c,r)=>{if(c===cols[r])return;const i=r*n+c;if(joined(reg,n,i))for(const j of near(i,n))if(reg[j]!==reg[i])moves.push([i,reg[j]])});
      if(!moves.length)break;const[i,g]=pick(moves);reg[i]=g}
  }}
// Do cats on squares i and j disturb each other?
function clash(reg,n,i,j){const r=i/n|0,c=i%n,R=j/n|0,C=j%n;return i!==j&&(r===R||c===C||reg[i]===reg[j]||(Math.abs(r-R)<2&&Math.abs(c-C)<2))}
// The easiest next deduction a person could make. open: squares still possible. cats: squares with cats.
// Kinds of group: 0 patch, 1 row, 2 column. k: 0 last spot, 1 one group rules squares out, 2+ that many groups together.
function step(reg,n,open,cats){
  const kind=[i=>reg[i],i=>i/n|0,i=>i%n],free=[],units=[[],[],[]];open.forEach((v,i)=>{if(v)free.push(i)});
  kind.forEach((f,w)=>{for(let g=0;g<n;g++)if(!cats.some(c=>f(c)===g))units[w].push({w,g,cells:free.filter(i=>f(i)===g)})});
  const all=units.flat().sort((a,b)=>a.cells.length-b.cells.length);
  for(const u of all)if(u.cells.length===1)return{k:0,units:[u],cat:u.cells[0]};
  for(const u of all){const out=free.filter(i=>!u.cells.includes(i)&&u.cells.every(c=>clash(reg,n,i,c)));if(out.length)return{k:1,units:[u],out}}
  const m=n-cats.length;
  for(let k=2;k<=m/2;k++)for(const[a,b]of[[0,1],[0,2],[1,0],[2,0]]){
    let found=null;(function go(from,set,cover){if(found||cover.size>k)return;
      if(set.length===k){const out=free.filter(i=>cover.has(kind[b](i))&&!set.some(u=>u.g===kind[a](i)));if(out.length)found={k,units:set,b,out};return}
      for(let q=from;q<units[a].length;q++)go(q+1,[...set,units[a][q]],new Set([...cover,...units[a][q].cells.map(kind[b])]))})(0,[],new Set());
    if(found)return found}
  return null}
// 1 easy, 2 medium, 3 hard, 0 if logic runs out and you would have to guess.
function rate(reg,n){const open=Array(n*n).fill(true),cats=[];let top=1,sets=0;
  while(cats.length<n){const s=step(reg,n,open,cats);if(!s)return 0;top=Math.max(top,s.k);if(s.k>1)sets++;
    if(s.k)s.out.forEach(i=>open[i]=false);else{cats.push(s.cat);open.forEach((v,i)=>{if(i===s.cat||clash(reg,n,i,s.cat))open[i]=false})}}
  return top>2||sets>2?3:top}
function quilt(seed,n,level){let best;for(let t=0;t<100;t++){const q=make(seed+':'+t,n);q.level=rate(q.reg,n);if(q.level===level)return q;if(q.level&&(!best||Math.abs(q.level-level)<Math.abs(best.level-level)))best=q}return best}
const sizes=[9,6,6,7,7,8,8],levels=[3,1,2,2,2,2,3];
