// Run with Node's built-in test runner. No package download or API key required.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const {join}=require('node:path');
const R=require('../src/rules.js');

test('Every order is solvable with Singapore denominations',()=>{
 const s=R.fresh();
 for(let mask=0;mask<32;mask++){
  s.items=R.inventory.slice(0,5).filter((_,i)=>mask&(1<<i)).map(i=>i[0]);
  for(s.stage=1;s.stage<=4;s.stage++)for(let i=0;i<96;i++){
   s.stats[s.stage][1]=i;
   const o=R.order(s);
   assert.equal(o.total%10,0);
   assert.ok(o.total>0);
   for(const q of o.questions){
    if(q.pieces){
     assert.ok(Number.isInteger(q.answer));
     assert.ok(q.answer>0&&q.answer<=q.pieces-(q.locked||0));
     continue;
    }
    assert.equal(q.answer%(s.stage===1?100:10),0);
    assert.ok(q.answer>0&&q.answer<=5000);
    if(q.paid)assert.equal(q.paid-o.total,q.answer);
    if(q.percent)assert.equal(o.total,q.price*(100-q.percent)/100);
   }
  }
 }
 assert.deepEqual(R.tray(2),[10,20,50,100,200,500,1000,2000]);
});
test('Mastery respects first tries, window length and review orders',()=>{
 const s=R.fresh();s.stage=1;
 for(let i=1;i<=10;i++){
  s.order=R.order(s);s.order.first=i>2;
  R.finish(s);
  assert.equal(s.stage,i===10?2:1);
 }
 s.count=3;s.order=R.order(s);assert.ok(s.order.review);
 R.finish(s);assert.equal(s.history.length,0);
});
test('Each item costs coins once',()=>{
 const s=R.fresh();assert.equal(R.buy(s,'cat'),false);
 s.coins=500;
 for(const [id,,cost] of R.inventory){
  const before=s.coins;
  assert.ok(R.buy(s,id));
  assert.equal(R.buy(s,id),false);
  assert.equal(s.coins,before-cost);
 }
 assert.equal(s.items.length,10);
});
// Exercise the same event handlers as the page against a small headless view adapter.
// Layout, native dialog behavior and physical touch input require a browser check.
const src=['rules','art','world','game'].map(k=>readFileSync(join(__dirname,'../src/'+k+'.js'),'utf8')).join('\n');
function play(storage={},mobile=false){
 const nodes={};
 const node=id=>nodes[id]??={innerHTML:'',dataset:{},addEventListener(){},setAttribute(){},focus(){},appendChild(){},showModal(){this.open=true},close(){this.open=false}};
 const context=vm.createContext({
  innerWidth:mobile?390:1440,innerHeight:mobile?844:900,matchMedia:()=>({matches:mobile}),
  localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},
  window:{},document:{getElementById:node,querySelector:node,addEventListener(){},createElement:()=>node('created')},
  setTimeout(){},clearTimeout(){}
 });
 vm.runInContext(src,context);
 const run=code=>vm.runInContext(code,context);
 const click=(...ids)=>ids.forEach(id=>run('action('+JSON.stringify(id)+')'));
 return {click,run,nodes};
}
test('First shift stops on two misses, a guided order persists without a tip',()=>{
 const db={};
 const a=play(db);
 a.click('skipteach','quiz','submit','submit','close','order','submit','submit','hint');
 assert.equal(a.run('s.stage'),1);
 assert.ok(a.nodes.task.innerHTML.includes('class="help"')||a.nodes.task.innerHTML.includes('Show me'));
 const b=play(db,true);
 b.click('order','submit','hint','guide','submit');
 assert.equal(b.run('s.coins'),3);
 assert.equal(b.run('s.stats[1][1]'),1);
 assert.equal(b.run('s.stats[1][0]'),0);
});
test('Placement, artwork, preview, settings and new student',()=>{
 const {click,run,nodes}=play();
 click('skipteach','quiz');
 for(const q of R.placement){
  if(q.pieces){click('slice:0','slice:1','submit')}
  else{
   if(q.percent){
    for(const ch of (q.discount/100).toFixed(2))click(ch==='.'?'key:dot':'key:'+ch);
    click('promonext');
   }
   let target=q.answer;
   for(const c of R.tray(q.topic===1?1:2).reverse())while(target>=c){click('cash:'+c);target-=c}
   click('submit');
  }
 }
 click('close','shop','preview');
 assert.equal(run('s.stage'),4);
 assert.equal(run('s.items.length'),0);
 assert.ok(nodes.scene.innerHTML.includes('url(#brick)'));
 click('exit','settings','jump:2','order','cash:100','undo','clear','close','settings','reset','confirm');
 assert.equal(run('s.stage'),0);
});
test('How-to-add lesson fills the tray by clicking notes',()=>{
 const {click,run,nodes}=play();
 click('teach','lesson');
 assert.equal(run('lesson'),1);
 click('cash:200','cash:200','lesson','cash:200','cash:100','lesson','lesson');
 assert.equal(run('lesson'),4);
 click('lesson','cash:200','cash:200','lesson');
 assert.equal(run('lesson'),6);
 assert.equal(run('total()'),400);
 click('doneteach');
 assert.equal(run('s.taught'),true);
 assert.equal(run('s.stage'),0);
 assert.ok(nodes.speech.innerHTML.includes('Start first shift'));
});
test('Ten full days with correct inputs, mixed topics and all shop upgrades',()=>{
 const db={};
 for(let d=1;d<=10;d++){
  const {click,run}=play(db,d%2===0);
  if(d===1)click('settings','jump:1');
  assert.equal(run('s.day'),d);
  for(let i=0;i<5;i++){
   click('order');
   const order=run('s.order');
   for(const q of order.questions){
    let target=q.answer;
    if(q.pieces){
     for(let j=0;target;j++){
      if(order.locked?.includes(j))continue;
      click('slice:'+j);
      target--;
     }
    }else if(q.findSaving){
     for(const ch of (q.answer/100).toFixed(2))click(ch==='.'?'key:dot':'key:'+ch);
    }else{
     for(const c of R.tray(q.topic).reverse())while(target>=c){click('cash:'+c);target-=c}
    }
    click('submit');
   }
   assert.equal(run('s.count'),i+1);
   if(run('panel')==='milestone')click('close');
  }
  click('summary','next');
  for(const [id,,cost] of R.inventory)if(run('s.coins')>=cost&&!run('s.items').includes(id))click('shop','buy:'+id);
 }
 const {run}=play(db);
 assert.equal(run('s.stage'),4);
 assert.equal(run('s.items.length'),10);
 assert.equal(run('s.stats.reduce((sum,a)=>sum+a[0],0)'),50);
});

function fillCash(click,topic,answer){
 let target=answer;
 for(const c of R.tray(topic).reverse())while(target>=c){click('cash:'+c);target-=c}
}
function view(g){
 g.run('panel==="quiz"?quiz(true):panel==="order"?drawTask(true):panel==="teach"?teach(true):0');
 return (g.nodes.task&&g.nodes.task.innerHTML)||g.nodes.sheet.innerHTML;
}
function startStage(stage,statsIndex=0){
 const g=play();
 g.click('skipteach','settings','jump:'+stage);
 if(statsIndex)g.run('s.stats['+stage+'][1]='+statsIndex+';s.order=null;prep()');
 g.click('order');
 return g;
}
function quizPass(click,q){
 if(q.pieces){click('slice:0','slice:1');return}
 if(q.percent){
  for(const ch of (q.discount/100).toFixed(2))click(ch==='.'?'key:dot':'key:'+ch);
  click('promonext');
 }
 fillCash(click,q.topic===1?1:2,q.answer);
}
function quizMiss(click,q){
 if(q.percent){
  for(const ch of (q.discount/100).toFixed(2))click(ch==='.'?'key:dot':'key:'+ch);
  click('promonext');
 }
}

test('Placement routes to the next stage after each fully passed topic',()=>{
 assert.equal(R.place([false,false]),1);
 assert.equal(R.place([true,false,false]),1);
 assert.equal(R.place([true,true,false,false]),2);
 assert.equal(R.place([true,true,true,true,false,false]),3);
 assert.equal(R.place([true,true,true,true,true,false]),4);
 assert.equal(R.place([true,true,true,true,true,true]),4);
});
test('Placement quiz hides hints, keeps change unsolved, and matches apron copy',()=>{
 const copies={
  1:'Starting at the Whole-dollar counter — click notes into the tray and take all the time you need.',
  2:'Starting at Cents & exact change — let\'s practise dollars and Singapore coins together.',
  3:'Starting at the Pizza slicer — tap slices to share pizzas and price them out.',
  4:'Starting at the Promo board — let\'s work out coupon discounts step by step.'
 };
 const routes=[
  {pass:0,stage:1},
  {pass:1,stage:2},
  {pass:2,stage:3},
  {pass:3,stage:4},
  {pass:4,stage:4}
 ];
 for(const route of routes){
  const g=play();
  const {click,run,nodes}=g;
  click('skipteach','quiz');
  assert.equal(run('panel'),'quiz');
  assert.ok(!nodes.sheet.innerHTML.includes('>Hint<'));
  assert.ok(!nodes.sheet.innerHTML.includes('Show me'));
  assert.ok(!view(g).includes('>Hint<'));
  assert.ok(!view(g).includes('Show me'));
  while(run('panel')==='quiz'){
   const q=R.placement[run('answers.length')];
   const html=view(g);
   assert.ok(!html.includes('>Hint<'));
   assert.ok(!html.includes('Show me'));
   if(q.paid){
    assert.ok(html.includes('Put the change in the tray. Try counting up from '+R.money(q.total)+' to '+R.money(q.paid)+'.'));
    assert.ok(!html.includes(R.money(q.paid)+'</b><i>−</i>'));
    assert.ok(!html.includes('make the '+R.money(q.answer)+' change'));
    assert.ok(html.includes('class="tray'));
   }
   if(q.topic<=route.pass){quizPass(click,q);click('submit')}
   else{quizMiss(click,q);click('submit')}
  }
  assert.equal(run('s.stage'),route.stage);
  assert.equal(run('panel'),'ready');
  assert.ok(nodes.sheet.innerHTML.includes('Your apron is ready!'));
  assert.ok(nodes.sheet.innerHTML.includes(copies[route.stage]));
 }
});
test('Live change orders go straight to the tray without spoiling the leftover amount',()=>{
 const g=startStage(1,1);
 const {click,run}=g;
 const q=run('s.order.questions[0]');
 assert.ok(q.paid);
 const html=view(g);
 assert.ok(html.includes('Put the change in the tray. Try counting up from '+R.money(run('s.order.total'))+' to '+R.money(q.paid)+'.'));
 assert.ok(html.includes('Order total'));
 assert.ok(html.includes('Customer gave'));
 assert.ok(html.includes('class="tray'));
 assert.ok(!html.includes('Step 1.'));
 assert.ok(!html.includes(R.money(q.paid)+'</b><i>−</i><b>'+R.money(run('s.order.total'))+'</b>'));
 assert.ok(!html.includes('make the '+R.money(q.answer)+' change'));
 assert.ok(!html.includes('The tray shows '+R.money(q.answer)));
 click('teach','lesson','cash:200','cash:200','lesson','cash:200','cash:100','lesson','lesson');
 assert.ok(view(g).includes('Take the pizza cost away from what the customer paid.'));
 assert.ok(view(g).includes('$10</b><i>−</i><b>$6</b><i>=</i><b>$4</b>'));
});
test('Regular orders auto-escalate help after misses and keep addition sums hidden',()=>{
 const cash=startStage(1);
 cash.click('submit');
 assert.equal(cash.run('s.order.misses'),1);
 assert.equal(cash.run('hintLevel'),0);
 assert.ok(view(cash).includes('Hmm, let\'s recount the tray together!'));
 assert.ok(!view(cash).includes('class="help"'));
 cash.click('submit');
 assert.equal(cash.run('hintLevel'),1);
 const parts=cash.run('s.order.questions[0].parts');
 assert.ok(view(cash).includes('Put '+R.money(parts[0])+' in the tray first, then add '+R.money(parts[1])+' more.'));
 assert.ok(!view(cash).includes(R.money(parts[0])+' + '+R.money(parts[1])+' = '+R.money(parts[0]+parts[1])));
 assert.ok(!view(cash).includes('Show me'));
 cash.click('submit');
 assert.equal(cash.run('hintLevel'),2);
 assert.ok(view(cash).includes('Show me'));

 const slices=startStage(3);
 slices.click('submit');
 assert.ok(view(slices).includes('Close! Try recounting the marked slices.'));
 slices.click('submit');
 assert.equal(slices.run('hintLevel'),1);
 assert.ok(view(slices).includes('class="help"'));
 slices.click('submit');
 assert.equal(slices.run('hintLevel'),2);
 assert.ok(view(slices).includes('Show me'));

 const promo=startStage(4);
 promo.click('submit');
 assert.ok(view(promo).includes('Nearly! Try finding 10% first, then build from there.'));
 promo.click('submit');
 assert.equal(promo.run('hintLevel'),1);
 promo.click('submit');
 assert.equal(promo.run('hintLevel'),2);
 assert.ok(view(promo).includes('Show me'));
});
test('Hint or Show me without a wrong guess clears first-try credit and persists',()=>{
 const db={};
 const hint=play(db);
 hint.click('skipteach','settings','jump:1','order','hint');
 assert.equal(hint.run('s.order.first'),false);
 const reloaded=play(db);
 assert.equal(reloaded.run('s.order.first'),false);
 reloaded.click('order');
 fillCash(reloaded.click,1,reloaded.run('s.order.questions[0].answer'));
 reloaded.click('submit');
 assert.equal(reloaded.run('s.coins'),3);
 assert.equal(reloaded.run('s.stats[1][0]'),0);

 const guideDb={};
 const shown=play(guideDb);
 shown.click('skipteach','settings','jump:1','order','hint','hint','guide');
 assert.equal(shown.run('s.order.first'),false);
 shown.click('submit');
 assert.equal(shown.run('s.coins'),3);
 assert.equal(shown.run('s.stats[1][0]'),0);
});
test('Stage 4 promo orders show one upfront discount bar',()=>{
 const g=startStage(4);
 const bars=()=> (view(g).match(/class="bar"/g)||[]).length;
 assert.equal(g.run('s.order.topic'),4);
 assert.equal(bars(),1);
 assert.ok(!view(g).includes('class="help"'));
 g.click('hint');
 assert.equal(bars(),1);
 g.click('hint');
 assert.equal(bars(),1);
 assert.ok(view(g).includes('Show me'));
});
test('Tutor stage jump at end of day starts a fresh order',()=>{
 const {click,run,nodes}=play();
 click('skipteach','settings','jump:1');
 run('s.count=5;s.order=null;save();render()');
 assert.ok(nodes.speech.innerHTML.includes('Day complete!'));
 click('settings','jump:3');
 assert.equal(run('s.stage'),3);
 assert.equal(run('s.count'),0);
 assert.ok(run('s.order'));
 assert.equal(run('s.order.topic'),3);
 assert.ok(!nodes.speech.innerHTML.includes('Day complete!'));
 click('order');
 assert.equal(run('panel'),'order');
});
