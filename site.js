{
const $=i=>document.getElementById(i),two=n=>String(n).padStart(2,'0');
const furs=[['#f2a14b','#c9682b','#33202b'],['#4a4350','#2e2833','#fff'],['#b7bcc4','#7d8590','#33202b'],['#fffaf0','#e2b07a','#33202b'],['#e8cfae','#7a5040','#33202b']];

// Draw a quilt. cats, crosses, marks and look are lists of squares; look dims everything else.
function draw(el,reg,{cats=[],crosses=[],marks=[],look}={}){const n=Math.sqrt(reg.length);el.style.gridTemplateColumns=`repeat(${n},minmax(0,1fr))`;
  el.innerHTML=reg.map((g,i)=>{const cat=cats.includes(i),bad=cat&&cats.some(j=>clash(reg,n,i,j)),x=crosses.includes(i),f=furs[g%5];
    const cls=['p'+g,i>=n&&reg[i-n]!==g?'t':'',i%n&&reg[i-1]!==g?'l':'',x?'x':'',bad?'bad':'',marks.includes(i)?'mark':'',look&&!look.includes(i)&&!marks.includes(i)?'dim':''].join(' ');
    return`<i class="${cls}">${cat?`<svg aria-hidden="true" style="--f:${f[0]};--m:${f[1]};--e:${f[2]}"><use href="#${bad?'awake':'sleep'}"/></svg>`:x?'<svg aria-hidden="true"><use href="#cross"/></svg>':''}</i>`}).join('')}

// The rules, on the same small quilt as the lesson
const small=[2,0,1,1,2,2,1,1,2,2,3,3,3,3,3,3];
draw($('rule1'),small,{cats:[1,7,8,14]});draw($('rule2'),small,{cats:[1,6]});draw($('rule3'),small,{cats:[1],crosses:[0,2,3,4,5,6,9,13],marks:[7]});

// A real hint, worked out by the puzzle engine
{const n=6,reg=quilt('hint-demo',n,2).reg,all=reg.map((_,i)=>i),open=reg.map(()=>true),cats=[];let s;
  while((s=step(reg,n,open,cats))&&s.k<2){if(s.k)s.out.forEach(i=>open[i]=false);else{cats.push(s.cat);all.forEach(i=>{if(i===s.cat||clash(reg,n,i,s.cat))open[i]=false})}}
  const kind=[i=>reg[i],i=>i/n|0,i=>i%n],names=['patches','rows','columns'],look=all.filter(i=>s.units.some(u=>kind[u.w](i)===u.g)),crosses=all.filter(i=>!open[i]&&!cats.includes(i));
  let shown=false;const show=()=>{draw($('hint'),reg,{cats,crosses,look,marks:shown?s.out:[]});
    $('say').textContent=shown?`Their cats will use up both ${names[s.b]}, so nothing else fits there. Cross out the marked squares.`:`These two ${names[s.units[0].w]} only have room in the same two ${names[s.b]}.`;
    $('show').textContent=shown?'Start again':'Show me'};
  $('show').onclick=()=>{shown=!shown;show()};show()}

// Today's quilt and the last seven days: the same ones the game makes from the date
const now=new Date(),words=['','Easy','Medium','Hard'];
const day=a=>{const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-a),k=`${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}`;return{d,k,make:()=>quilt('catnap2:'+k,sizes[d.getDay()],levels[d.getDay()])}};
draw($('today'),day(0).make().reg);
$('week').innerHTML=[6,5,4,3,2,1,0].map(a=>{const{d,k}=day(a);return`<a href="play/#${k}"><div class="quilt" id="d${a}"></div><b>${a?d.toLocaleDateString(undefined,{weekday:'long'}):'Today'}</b><span id="t${a}">${sizes[d.getDay()]}×${sizes[d.getDay()]}</span></a>`}).join('');
let a=0;(function next(){const q=day(a).make();draw($('d'+a),q.reg);$('t'+a).textContent=`${q.n}×${q.n}, ${words[q.level].toLowerCase()}`;if(++a<7)setTimeout(next,30)})();

// Installing
let ask=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;$('install').hidden=false});
$('install').onclick=async()=>{if(!ask)return;ask.prompt();await ask.userChoice;ask=null;$('install').hidden=true};
addEventListener('appinstalled',()=>$('install').hidden=true);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
