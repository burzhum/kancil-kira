// Plays the whole game through its own buttons. Open the page in a test browser (it wipes saved progress), then run this in the console.
(async()=>{
const w=ms=>new Promise(r=>setTimeout(r,ms)), go=async h=>{location.hash=h;await w(40)}, R={fail:[]};
const ok=(n,c)=>{ if(!c) R.fail.push(n); R.n=(R.n||0)+1 };
const click=s=>{const e=document.querySelector(s); if(!e) throw Error('no '+s); e.click()};
const ans=(right=true)=>{const r=run(),q=r.qs[r.i]; if(q.kind==='mcq'){click(`[data-do=pick][data-v="${right?q.answer:[0,1,2,3].find(i=>i!==q.answer&&!r.wrong.includes(i))}"]`)} else {document.querySelector('#ans').value=right?q.answer:q.answer+1; click('.typed .btn')}};
window.onerror=m=>R.fail.push('JS '+m);
try{
state=S.load(null);state.sound=false;save();await go('#shop');await go('#home');
// language switch cannot pay twice, or lose typing
await go('#play/4-1'); ans(); const c1=me().coins; click('[data-do=lang]'); ok('answered kept',run().status==='ok'&&!document.querySelector('[data-do=pick]:enabled,#ans:enabled')); ok('no double pay',me().coins===c1&&c1===10); ok('en',document.documentElement.lang==='en'); click('[data-do=lang]');
click('[data-do=next]'); ok('q2',run().i===1);
// resume after leaving + reloading from storage
const before=JSON.stringify(run().qs); await go('#home'); ok('year kept',me().year===4); ok('resume btn',/2\/8/.test(document.querySelector('.river .btn').textContent)); state=S.load(localStorage.getItem(KEY)); await go('#play/4-1'); ok('same questions',JSON.stringify(run().qs)===before&&run().i===1);
// wrong, hint, show
ans(false); ok('wrong',run().tries===1&&me().streak===0); click('[data-do=hint]'); ok('hint',!!document.querySelector('.hint')); ans(false); const c2=me().coins; click('[data-do=show]'); ok('show pays 0',me().coins===c2&&run().status==='shown');
delete me().runs['4-1'];
// every level through the UI
for(let y=1;y<=6;y++)for(const v of [1,2,3,4,'mix']){const k=y+'-'+v; if(v!=='mix'){await go('#notes/'+k); ok('notes '+k,document.querySelectorAll('.notes li').length===2)} await go('#play/'+k); for(let i=0;i<8;i++){ if(document.documentElement.scrollWidth>innerWidth) R.fail.push('overflow '+k); ans(); click('[data-do=next]')} await w(40); ok('win '+k,location.hash==='#win'&&!!document.querySelector('.win')&&!!document.querySelector('.win .scene')&&document.documentElement.scrollWidth<=innerWidth&&!me().runs[k]); if(v!=='mix') ok('3 stars '+k,me().stars[k]===3)}
R.coins=me().coins; R.shopTotal=S.ITEMS.reduce((a,i)=>a+i.price,0);
await go('#home'); ok('72',/72\/72/.test(document.querySelector('.rank').textContent));
// parents' report
const T=S.report(me()).total; ok('log '+JSON.stringify(T),T.asked===242&&T.right===241&&T.rivers===30&&T.days===1);
await go('#report'); const num=()=>[...document.querySelectorAll('.tiles dd')].map(e=>e.textContent).join(); ok('tiles '+num(),num()==='1,30,242,100%');
const wa=()=>decodeURIComponent(document.querySelector('a[href^="https://wa.me"]').href); ok('share bm',/Laporan ibu bapa/.test(wa())&&/242|30 sungai siap/.test(wa())&&!/undefined|NaN/.test(wa()));
const kept=JSON.parse(JSON.stringify(state)); for(const t of Object.keys(Q.TOPICS)) me().topics['4-2-'+t]='0100'; me().topics['4-2-Pecahan']='00000'; me().name='<b>Wan Nur &'; state.players.push(S.cleanPlayer({name:'Adik'})); draw();
ok('weakest first',/Pecahan/.test(document.querySelector('.bars li').textContent)&&/ 0%/.test(document.querySelector('[data-do=drill]').previousElementSibling.textContent)); ok('report escaped',!document.querySelector('.over b')&&/<b>Wan/.test(document.querySelector('.over').textContent)); ok('report overflow',document.documentElement.scrollWidth<=innerWidth);
click('[data-do=lang]'); ok('report en',/Fractions/.test(document.querySelector('.bars li').textContent)&&!/undefined|NaN/.test(document.querySelector('#view').textContent+wa())); ok('english singular',/1 day\b/.test(wa())&&!/\b1 (days|rivers|questions)/.test(document.querySelector('#view').innerText+wa())); ok('report overflow en',document.documentElement.scrollWidth<=innerWidth); click('[data-do=lang]');
click('[data-do=who][data-v="1"]'); ok('empty child',!!document.querySelector('.none')&&state.cur===0); state.cur=1; await go('#home'); await go('#report'); click('[data-do=who][data-v="0"]'); click('[data-do=drill]'); await w(40); ok('drill opens the right child and river',location.hash==='#notes/4-2'&&state.cur===0);
state=S.load(JSON.stringify(kept)); save();
// a run saved before the report existed still works
await go('#play/5-2'); run().qs.forEach(q=>delete q.w); const n0=S.report(me()).total.asked; ans(); ok('old run logs',S.report(me()).total.asked===n0+1); delete me().runs['5-2']; save();
// river cards: topics listed, names honest, nothing overflows, in both languages
await go('#home'); for(const lang of ['bm','en']){state.lang=lang; for(let y=1;y<=6;y++){me().year=y; draw(); const c=[...document.querySelectorAll('.river:not(.mix)')];
 ok('topics '+lang+y,c.every((e,i)=>Q.RIVERS[y][i].length<2?!e.querySelector('.topics'):e.querySelector('.topics').textContent===Q.RIVERS[y][i].map(b=>lang==='bm'?b:Q.TOPICS[b]).join(' · ')));
 ok('river 4 name '+lang+y,/Data/.test(c[3].querySelector('h3').textContent)===[2,5,6].includes(y)); ok('home overflow '+lang+y,document.documentElement.scrollWidth<=innerWidth&&c.every(e=>e.scrollWidth<=e.clientWidth))}}
state.lang='bm'; me().year=6; await go('#notes/6-4'); ok('topics on notes',/Kebolehjadian/.test(document.querySelector('.topics').textContent)); await go('#home');
// nothing wraps that must stay on one line; finished rivers step back, unfinished ones lead
const was=JSON.stringify(state); await go('#play/4-1'); ok('back on one line',document.querySelector('.back').offsetHeight<=48); await go('#home'); me().stars={'4-1':2}; me().runs={}; me().year=4; draw();
ok('button weight',[...document.querySelectorAll('.river .btn')].map(b=>+b.classList.contains('alt')).join()==='1,0,0,0,0'); if(innerWidth>=390) ok('top bar one row',document.querySelector('#top').offsetHeight<=64);
state=S.load(was); save(); draw();
// shop
await go('#shop'); for(const i of S.ITEMS){click(`[data-do=cat][data-v=${i.cat}]`); if(me().eq[i.cat]!==i.id) click(`[data-do=item][data-v=${i.id}]`); ok('wear '+i.id,me().eq[i.cat]===i.id)}
me().coins=5; me().own=me().own.filter(x=>x!=='hat_cap'); click('[data-do=cat][data-v=hat]'); click('[data-do=item][data-v=hat_cap]'); ok('poor',me().coins===5&&!me().own.includes('hat_cap'));
// players
await go('#players'); document.querySelector('#nm').value='<img src=x>'; click('[data-do=rename] .btn'); ok('escaped',!document.querySelector('img')&&me().name==='<img src=x>');
const code=document.querySelector('#code').value; click('[data-do=add]'); ok('new player',state.players.length===2&&me().coins===0); document.querySelector('#imp').value=code; click('[data-do=import] .btn'); ok('import',state.players.length===3&&me().coins===5&&Object.keys(me().stars).length===24&&S.report(me()).total.asked===243);
document.querySelector('#imp').value='junk'; click('[data-do=import] .btn'); ok('bad code',state.players.length===3);
click('[data-do=del][data-v="2"]'); ok('del asks',state.players.length===3); click('[data-do=del][data-v="2"]'); ok('del',state.players.length===2&&state.cur===1);
for(const h of ['#play/9-9','#__proto__','#win2','#constructor','#play/']){await go(h); ok('bad route '+h,document.querySelector('#view').className==='v-home')}
}catch(e){R.fail.push(String(e.stack))}
return JSON.stringify(R)})()
