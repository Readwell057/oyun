const $=s=>document.querySelector(s);
const R=a=>a[Math.floor(Math.random()*a.length)];
const sh=a=>[...a].sort(()=>Math.random()-.5);
let AC,mute=false,last='',locked=false,step=0,G=null,timer=null;

/* ---------- SES: Web Audio ile sentez ---------- */
function tone(f,d,t,v,s){if(mute)return;AC=AC||new(window.AudioContext||window.webkitAudioContext)();
 const o=AC.createOscillator(),g=AC.createGain();o.type=t||'sine';o.frequency.value=f;o.connect(g);g.connect(AC.destination);
 const n=AC.currentTime+(s||0);g.gain.setValueAtTime(v||.2,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.start(n);o.stop(n+d)}
const sfx={
 ok:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.25,'sine',.2,i*.1)),
 no:()=>{tone(330,.25,'triangle',.12);tone(262,.35,'triangle',.12,.2)},
 star:()=>{tone(988,.12,'square',.06);tone(1319,.25,'square',.06,.1)},
 pop:()=>tone(700,.08,'square',.08),
 clap:()=>{for(let i=0;i<16;i++)tone(200+Math.random()*700,.05,'sawtooth',.05,i*.07)}};
function say(t){if(t)last=t;if(mute||!window.speechSynthesis)return;speechSynthesis.cancel();
 const u=new SpeechSynthesisUtterance(last);u.lang='tr-TR';u.rate=.85;u.pitch=1.2;
 const v=speechSynthesis.getVoices().find(v=>v.lang&&v.lang.toLowerCase().startsWith('tr'));if(v)u.voice=v;speechSynthesis.speak(u)}
if(window.speechSynthesis)speechSynthesis.getVoices();

/* ---------- YARDIMCILAR ---------- */
function h(c,t,p,s){const e=document.createElement('div');e.className=c;if(t!=null)e.innerHTML=t;if(s)Object.assign(e.style,s);(p||$('#stage')).appendChild(e);return e}
function shake(e){e.classList.remove('shake');void e.offsetWidth;e.classList.add('shake');setTimeout(()=>e.classList.remove('shake'),500)}
function wrong(hint){sfx.no();say('Hımm, tekrar deneyelim');if(hint){hint.classList.remove('hint');void hint.offsetWidth;hint.classList.add('hint')}}
function win(){if(locked)return;locked=true;sfx.ok();sfx.star();say(R(['Harikasın!','Aferin sana!','Bravo!','Çok güzel!']));step++;setTimeout(next,1700)}
function choose(els,ok){els.forEach(e=>e.onclick=()=>{if(locked)return;if(e===ok){e.classList.add('pop');win()}else{shake(e);wrong(ok)}})}
/* Sürükle-bırak: geniş yakalama yarıçapı (190px), doğru hedefe mıknatıs gibi oturur */
function drag(el,targets,okT,onOk,jit){
 el.style.touchAction='none';
 el.onpointerdown=ev=>{if(locked)return;ev.preventDefault();el.setPointerCapture(ev.pointerId);
  const r0=el.getBoundingClientRect(),sx=ev.clientX,sy=ev.clientY;el.style.zIndex=20;el.style.transition='none';
  el.onpointermove=m=>{el.style.transform='translate('+(m.clientX-sx)+'px,'+(m.clientY-sy)+'px) scale(1.1)'};
  el.onpointerup=u=>{el.onpointermove=el.onpointerup=null;el.style.transition='transform .3s';
   let best=null,bd=1e9;targets.forEach(t=>{const b=t.getBoundingClientRect(),d=Math.hypot(u.clientX-(b.left+b.width/2),u.clientY-(b.top+b.height/2));if(d<bd){bd=d;best=t}});
   if(best===okT&&bd<190){const b=okT.getBoundingClientRect(),j=jit?(Math.random()-.5)*50:0;
    el.style.transform='translate('+(b.left+b.width/2-(r0.left+r0.width/2)+j)+'px,'+(b.top+b.height/2-(r0.top+r0.height/2)+j)+'px)';
    el.onpointerdown=null;el.style.zIndex=5;sfx.pop();onOk()}
   else{el.style.transform='';el.style.zIndex=5;shake(el);wrong(okT)}}}}

/* ---------- 7 MİNİ OYUN ---------- */
function gSize(){const e=R(['🐘','⚽','🐻','🍎','🐸','🚗']),big=Math.random()<.5,r=h('row'),ks=sh([1,0]);
 const els=ks.map(k=>h('card bare',e,r,{fontSize:(k?190:70)+'px'}));
 say(big?'Büyük olanı seç!':'Küçük olana dokun!');choose(els,els[ks.indexOf(big?1:0)])}

function gLen(){const t=R([['Tren',n=>'🚂'+'🚃'.repeat(n-1)],['Tırtıl',n=>'🟢'.repeat(n-1)+'🐛']]),lg=Math.random()<.5,ks=sh([2,5]);
 const els=ks.map(n=>h('card',t[1](n),null,{fontSize:'46px'}));
 say(t[0]+'. '+(lg?'Uzun':'Kısa')+' olanı bul!');choose(els,els[ks.indexOf(lg?5:2)])}

function gBasket(){const C={'Kırmızı':['#E57373','🍎🍓🍒'],'Sarı':['#FFD54F','🍌🍋🌽'],'Yeşil':['#81C784','🥝🍏🥒'],'Turuncu':['#FFB74D','🥕🍊🎃']};
 const ks=sh(Object.keys(C)).slice(0,2),r1=h('row'),r2=h('row'),bs=ks.map(k=>h('bask','🧺',r2,{background:C[k][0]}));
 let left=4;sh(ks.flatMap((k,i)=>sh(Array.from(C[k][1])).slice(0,2).map(e=>[e,i]))).forEach(([e,i])=>{
  const c=h('card bare',e,r1);drag(c,bs,bs[i],()=>{if(--left===0)win()},true)});
 say(ks[0]+' ve '+ks[1].toLowerCase()+' olanları sepete koyalım!')}

function gOrder(){const e=R(['🦆','🐻','🐘','🐸']),S=[70,110,150],r1=h('row'),r2=h('row');
 const sl=S.map(()=>h('slot','',r1));let left=3;
 sh([0,1,2]).forEach(i=>{const c=h('card bare',e,r2,{fontSize:S[i]+'px'});drag(c,sl,sl[i],()=>{if(--left===0)win()})});
 say('Küçükten büyüğe doğru sıralayalım!')}

function gCount(){const n=1+Math.floor(Math.random()*5),o=R([['🐸','kurbağa'],['🍎','elma'],['🐥','civciv'],['🌟','yıldız'],['🎈','balon']]),
 N=['','Bir','İki','Üç','Dört','Beş'],r=h('row'),r2=h('row');let c=0;
 for(let i=0;i<n;i++){const x=h('card bare',o[0],r,{fontSize:'96px'});x.onclick=()=>{if(x.dataset.d||locked)return;x.dataset.d=1;c++;x.classList.add('pop');sfx.pop();say(N[c])}}
 const opts=sh([n,...sh([1,2,3,4,5].filter(k=>k!==n)).slice(0,2)]),els=opts.map(k=>h('card num',k,r2));
 say('Burada kaç tane '+o[1]+' var? Sayalım mı?');choose(els,els[opts.indexOf(n)])}

function gShadow(){const A=['✈️','🐱','🚗','🐟','🏠','🌳','🐘','⭐'],t=R(A),r=h('row'),r2=h('row');
 h('card bare',t,r,{fontSize:'140px'});
 const o=sh([t,...sh(A.filter(x=>x!==t)).slice(0,2)]),els=o.map(x=>h('card sil',x,r2,{fontSize:'100px'}));
 say('Gölgesini bul!');choose(els,els[o.indexOf(t)])}

function gOdd(){const P=[['🐤','🐦'],['🍎','🍅'],['🐶','🐱'],['☀️','🌙'],['🚗','🚌']],p=sh(R(P)),pos=Math.floor(Math.random()*4),
 g=h('row',null,null,{width:'420px',maxWidth:'100%'}),els=[0,1,2,3].map(i=>h('card',i===pos?p[1]:p[0],g,{fontSize:'90px',width:'170px',height:'150px'}));
 say('Farklı olanı bul!');choose(els,els[pos])}

const GAMES=[
 {ic:'🐘🐭',c:'#FFD6A5',f:gSize},{ic:'🚂🐛',c:'#C5E1A5',f:gLen},{ic:'🧺🍎',c:'#F8BBD0',f:gBasket},
 {ic:'🦆🦆',c:'#B3E5FC',f:gOrder},{ic:'🐸🔢',c:'#FFF59D',f:gCount},{ic:'✈️🌑',c:'#D1C4E9',f:gShadow},{ic:'🐥🐦',c:'#FFCCBC',f:gOdd}];

/* ---------- AKIŞ ---------- */
function showScreen(m){$('#menu').classList.toggle('hidden',!m);$('#game').classList.toggle('hidden',m);$('#gear').classList.toggle('hidden',!m);$('#home').classList.toggle('hidden',m)}
function menu(first){clearTimeout(timer);$('#fx').innerHTML='';showScreen(true);const m=$('#menu');m.innerHTML='';
 GAMES.forEach((g,i)=>{const c=h('mcard',g.ic,m,{background:g.c,fontSize:'60px'});c.onclick=()=>start(i)});
 say(first?'Merhaba! Haydi oynayalım!':'Hangi oyunu oynayalım?')}
function start(i){G=GAMES[i];step=0;showScreen(false);next()}
function next(){const st=$('#stage');st.innerHTML='';locked=false;
 if(step>=5)return finish();
 $('#dots').innerHTML=[0,1,2,3,4].map(i=>'<b class="'+(i<step?'on':'')+'"></b>').join('');G.f()}
function finish(){locked=true;$('#dots').innerHTML='<b class="on"></b>'.repeat(5);sfx.clap();say('Aferin! Hepsini bitirdin!');
 const fx=$('#fx');for(let i=0;i<45;i++){const s=document.createElement('span');s.textContent=R(['🎈','🎉','⭐','🎊','🎈']);
  s.style.left=Math.random()*95+'%';s.style.animationDuration=(3+Math.random()*3)+'s';s.style.animationDelay=Math.random()*1.5+'s';fx.appendChild(s);
  setTimeout(()=>{sfx.pop()},Math.random()*3000)}
 timer=setTimeout(()=>menu(),6000)}

/* ---------- BUTONLAR ve EBEVEYN KİLİDİ (3 sn basılı tut) ---------- */
$('#spk').onclick=()=>say();
$('#home').onclick=()=>menu();
let hold=null;const gear=$('#gear'),fill=$('#fill');
gear.onpointerdown=()=>{fill.classList.add('go');hold=setTimeout(()=>{fill.classList.remove('go');$('#panel').classList.remove('hidden')},3000)};
const rel=()=>{clearTimeout(hold);fill.classList.remove('go')};
gear.onpointerup=rel;gear.onpointerleave=rel;gear.onpointercancel=rel;
$('#close').onclick=()=>$('#panel').classList.add('hidden');
$('#mute').onclick=()=>{mute=!mute;$('#mute').textContent=mute?'🔇':'🔊';if(mute&&window.speechSynthesis)speechSynthesis.cancel()};
$('#quit').onclick=()=>{try{window.Capacitor.Plugins.App.exitApp()}catch(e){window.close()}};
document.addEventListener('contextmenu',e=>e.preventDefault());
menu(true);
