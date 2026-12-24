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
 a.click('skipteach','quiz','submit','changenext','submit','close','order','submit','submit','hint');
 assert.equal(a.run('s.stage'),1);
 assert.ok(a.nodes.task.innerHTML.includes('class="help"'));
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
   if(q.paid)click('changenext');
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
    if(q.paid)click('changenext');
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
