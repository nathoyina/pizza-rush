const $=id=>document.getElementById(id);
const {icon}=Art;
const mobile=()=>matchMedia('(max-aspect-ratio:11/10)').matches;
const {money,stages,inventory,placement}=Rules;
const dialog=document.querySelector('dialog');
const key='pizza-rush.sunny.v1';
let saved=true;
function sliceLabel(o){
 let n=o.n,price=o.price;
 for(const q of o.questions||[]){
  if(!n)n=q.n||q.pieces;
  if(!price)price=q.price;
 }
 if((!n||!price)&&o.lines){
  const text=o.lines.join(' ');
  const nm=text.match(/(\d+) equal slices/);
  const pm=text.match(/\$(\d+(?:\.\d+)?)/);
  if(!n&&nm)n=+nm[1];
  if(!price&&pm)price=Math.round(parseFloat(pm[1])*100);
 }
 return n&&price?money(price)+' divide by '+n+' equal slices':(o.lines||[]).join(' ');
}
function refreshSliceOrder(order){
 if(!order||order.topic!==3)return;
 const label=sliceLabel(order);
 if(label)order.lines=[label];
}
function load(){
 try{
  const s=JSON.parse(localStorage.getItem(key));
  if(s?.version===1&&Array.isArray(s.stats)&&Array.isArray(s.items)){
   if(s.taught==null)s.taught=!!s.stage;
   refreshSliceOrder(s.order);
   return s;
  }
 }catch{saved=false}
 return Rules.fresh();
}
let s=load(), panel='',amounts=[],slices=[],answers=[],notice='',preview=false,toastID,lesson=0,changeStep=0,promoStep=0,hintLevel=0,typed='';
function save(){
 try{localStorage.setItem(key,JSON.stringify(s));saved=true}catch{saved=false}
}
const btn=(action,label,cls='',extra='')=>`<button data-action="${action}" class="${cls}" ${extra}>${label}</button>`;
const primary=(action,label)=>btn(action,label+' '+icon('arrow'),'primary');
const names=['Chef Miso','Benny','Bun Bun','Pip','Maple','Sunny'];
function render(happy=false){
 const port=mobile(),ratio=innerWidth/innerHeight;
 const width=port?Math.min(960,Math.max(640,ratio*900)):Math.min(2050,Math.max(1280,ratio*900));
 const model=preview?{...s,items:inventory.map(i=>i[0]),stage:s.stage||1}:s;
 $('scene').innerHTML=World.draw(model,port,happy===true,ratio*900/width).replace('-1200 0 3840 900',`${720-width/2} 0 ${width} 900`).replace('<svg ','<svg preserveAspectRatio="none" ');
 $('brand').innerHTML=Art.logo();
 $('day').innerHTML=icon('sun')+'<strong>Day '+s.day+'</strong>'+Art.seq(5,i=>'<i class="'+(s.count>i?'done':'')+'"></i>');
 $('day').setAttribute('aria-label','Day '+s.day+', '+s.count+' of 5 orders served');
 $('wallet').innerHTML=icon('coin')+s.coins;
 $('wallet').setAttribute('aria-label',s.coins+' shop coins');
 $('shop').innerHTML='?<span>Help</span>';
 $('shop').setAttribute('aria-label','How to play');
 $('settings').innerHTML=icon('gear');
 const speech=(who,title,body,action,label)=>'<div class="tag">'+who+'</div><h1>'+title+'</h1><p>'+body+'</p>'+primary(action,label);
 const o=s.order;
 $('speech').innerHTML=preview?speech('Shop preview','All dressed up!','See how your shop can grow.','exit','Back to my shop'):
 !s.taught?speech(names[0],'Let’s learn to add','I’ll show you how to click notes and put them in the tray.','teach','Show me how'):
 !s.stage?speech(names[0],'Welcome, chef!','Let’s get your pizza shop ready for its first day.','quiz','Start first shift'):
 s.count===5?speech(names[0],'Day complete!','Five happy customers. Let’s see how we did.','summary','Day summary'):
 speech(names[1+(s.count+s.day-1)%5],o.intro,o.topic===4?o.lines[0]+' with '+o.lines[1]:o.topic===3?sliceLabel(o):o.lines.join(' · '),'order',o.topic===3?'Cut pizza':o.topic===4?'Use coupon':'Take order');
}
function prep(){
 if(s.stage&&s.count<5&&!s.order)s.order=Rules.order(s);
 refreshSliceOrder(s.order);
 save();render();
}
function openPanel(id,title,body,subtitle='',closable=true){
 const wasOpen=dialog.open;
 panel=id;
 $('sheet').innerHTML=(closable?btn('close',icon('close'),'x','aria-label="Close"'):'')+
 '<div class="eyebrow">'+subtitle+'</div><h2 id="title" tabindex="-1">'+title+'</h2>'+body;
 if(!wasOpen)dialog.showModal();
 dialog.scrollTop=0;
 $('title').focus({preventScroll:true});
}
function closePanel(){panel='';dialog.close()}
function toast(msg){
 clearTimeout(toastID);$('toast').textContent=msg;
 toastID=setTimeout(()=>$('toast').textContent='',3100);
}
function foodPic(kind){
 if(kind==='bread')return Art.svg('-70 -48 140 86',Art.g(0,10,Art.toppings.bread,1.05));
 if(kind==='bottle')return Art.svg('-46 -78 92 130',Art.g(0,28,Art.toppings.bottle,.82));
 return Art.svg('-160 -160 320 320',Art.pizza(kind&&kind!=='pizza'?kind:'cheese'));
}
function priceCard(kind,label,cents,on=false){
 return '<div class="price-card'+(on?' on':'')+'">'+foodPic(kind)+'<small>'+label+'</small><b>'+money(cents)+'</b></div>';
}
function trayNotes(){
 if(!amounts.length)return '<div class="tray-notes empty">The tray is empty. Click a note or coin to add it.</div>';
 return '<div class="tray-notes" aria-label="Money in the tray">'+amounts.map(c=>'<span class="chip c'+c+'">'+money(c)+'</span>').join('<i>+</i>')+'<i>=</i><b>'+money(total())+'</b></div>';
}
function syncTyped(){
 const el=$('typed');
 if(el&&typeof el.value==='string')typed=el.value;
}
function parseMoney(text){
 const raw=String(text||'').trim().replace(/[$,\s]/g,'');
 if(!raw)return null;
 if(/^\d+[¢c]$/i.test(raw))return Number(raw.replace(/[¢c]/i,''));
 if(!/^\d+(\.\d{0,2})?$/.test(raw)&&!/^\.\d{1,2}$/.test(raw))return NaN;
 return Math.round(Number(raw.startsWith('.')?'0'+raw:raw)*100);
}
function typedCents(){syncTyped();return parseMoney(typed)}
function typedBox(q){
 const keys=['1','2','3','4','5','6','7','8','9','dot','0','back'];
 return '<label class="typed"><span>'+q.percent+'% is</span><b>$</b><input id="typed" inputmode="decimal" autocomplete="off" enterkeyhint="next" placeholder="0.00" value="'+typed.replace(/"/g,'')+'" aria-label="Type how much '+q.percent+'% is"></label>'+
  '<div class="pad" role="group" aria-label="Number pad">'+keys.map(k=>btn('key:'+k,k==='dot'?'.':k==='back'?'⌫':k,'currency', 'aria-label="'+(k==='dot'?'Decimal point':k==='back'?'Delete':'Type '+k)+'"')).join('')+'</div>';
}
function typeKey(k){
 syncTyped();
 if(k==='back')typed=typed.slice(0,-1);
 else if(k==='dot'){if(!typed.includes('.'))typed=(typed||'0')+'.'}
 else if(/^\d$/.test(k)){
  if(typed==='0')typed=k;
  else if(/\.\d{2}$/.test(typed))return;
  else typed+=k;
 }
}
function findingDiscount(q){return !!(q&&q.percent&&(q.findSaving||panel==='quiz'&&promoStep===0))}
function cue(text){return '<p class="cue">'+text+'</p>'}
function changePics(cost,paid){
 return '<div class="prices"><div class="price-card">'+foodPic('cheese')+'<small>Pizza cost</small><b>'+money(cost)+'</b></div><span class="plus">paid</span><div class="price-card"><span class="chip c'+paid+'">'+money(paid)+'</span><small>Customer paid</small><b>'+money(paid)+'</b></div></div>';
}
function subtractStep(cost,paid){
 const change=paid-cost;
 return changePics(cost,paid)+
  '<div class="steps"><p><b>Step 1.</b> Take the pizza cost away from what the customer paid.</p></div>'+
  '<div class="sumline"><b>'+money(paid)+'</b><i>−</i><b>'+money(cost)+'</b><i>=</i><b>'+money(change)+'</b></div>'+
  cue('The customer paid '+money(paid)+'. The pizza cost '+money(cost)+'. Take '+money(cost)+' away from '+money(paid)+'. '+money(change)+' is left. That leftover amount is the change.');
}
function addChangeStep(cost,paid){
 const change=paid-cost;
 return changePics(cost,paid)+
  '<div class="steps"><p><b>Step 2.</b> Add notes into the tray to make the '+money(change)+' change.</p></div>'+
  cue('Click notes until the tray shows '+money(change)+'. The tray adds the change for you.');
}
function finishTeach(){
 s.taught=true;lesson=0;changeStep=0;resetInputs();save();closePanel();prep();
}
function teach(focus=false){
 const tray=cashTray({topic:1},true);
 const pics='<div class="prices">'+priceCard('cheese','Pizza',400,lesson===1)+'<span class="plus">+</span>'+priceCard('bread','Bread',300,lesson===2)+'</div>';
 let title='',body='',ready=true,next='Next',last=lesson===6;
 if(lesson===0){
  title='Adding means putting amounts together';
  body=pics+cue('A $4 pizza and $3 bread. We add by putting both prices in the tray.')+'<p class="sub">Click the notes. The tray will add them for you.</p>';
 }else if(lesson===1){
  title='Click notes to add the pizza';
  ready=total()===400;
  body=pics+cue('Click the notes below. Each click puts that money into the tray.')+trayNotes()+tray+
   (total()>400?'<div class="nudge">That’s more than $4. Tap Undo, then try again.</div>':ready?'<div class="nudge">The tray shows $4. That’s the pizza price.</div>':'<p class="sub">Keep clicking until the tray shows $4.</p>');
 }else if(lesson===2){
  title='Now add the bread';
  ready=total()===700;
  body=pics+cue('There is no $3 note. Click $2, then $1. The tray adds them to the $4.')+trayNotes()+tray+
   (total()>700?'<div class="nudge">That’s more than $7. Tap Undo, then try again.</div>':ready?'<div class="nudge">$4 and $3 together make $7.</div>':'<p class="sub">The tray should grow from $4 to $7.</p>');
 }else if(lesson===3){
  title='The tray added $4 + $3';
  body=pics+'<div class="sumline"><b>$4</b><i>+</i><b>$3</b><i>=</i><b>$7</b></div>'+trayNotes()+
   cue('When a customer asks for a total, click notes into the tray until it matches. Then tap Serve.');
 }else if(lesson===4){
  title='Change starts with take away';
  body=subtractStep(600,1000)+'<p class="sub">First find the change. Then we will add it in the tray.</p>';
 }else if(lesson===5){
  title='Now add the change';
  ready=total()===400;
  body=addChangeStep(600,1000)+trayNotes()+cashTray({topic:1,paid:1000},true)+
   (total()>400?'<div class="nudge">That’s more than $4. Tap Undo, then try again.</div>':ready?'<div class="nudge">The tray shows $4. That is the change.</div>':'<p class="sub">Keep clicking until the tray shows $4.</p>');
 }else{
  title='Change is take away, then add';
  next='I’m ready';
  body=changePics(600,1000)+'<div class="sumline"><b>$10</b><i>−</i><b>$6</b><i>=</i><b>$4</b></div>'+trayNotes()+
   cue('Step 1 finds the change. Step 2 adds that change into the tray. Then tap Serve.');
 }
 const action=last?'doneteach':'lesson';
 const html=body+'<div class="actions">'+(last?'':btn('skipteach','I already know','mini'))+primary(action,next)+'</div>';
 const nextBtn=!last&&!ready?' disabled':'';
 const readyHtml=html.replace('data-action="'+action+'" class="primary"','data-action="'+action+'" class="primary"'+nextBtn);
 if(!focus||panel!=='teach')openPanel('teach',title,readyHtml,'How to play · '+(lesson+1)+' of 7',true);
 else{
  const key=document.activeElement?.dataset.action;
  const scroll=dialog.scrollTop;
  $('task').innerHTML=readyHtml;
  dialog.scrollTop=scroll;
  if(key)$('task').querySelector('[data-action="'+key+'"]')?.focus({preventScroll:true});
  return;
 }
 const task=document.createElement('div');
 task.id='task';
 while($('title').nextSibling)task.appendChild($('title').nextSibling);
 $('sheet').appendChild(task);
}
function quiz(focus=false){
 const q=placement[answers.length];
 if(!q||answers.filter(x=>!x).length>=2){
  s.stage=Rules.place(answers);s.history=[];s.order=null;prep();
  openPanel('ready','Your apron is ready!','<p>Let’s practise adding with the tray. Click notes to put money in, and take as long as you like.</p>'+primary('close','Meet a customer'),'First shift');
  return;
 }
 let body='',tray='';
 if(q.pieces){
  body=cue('Tap slices to show the share, then tap Check.')+wheel(q,slices)+'<div class="sub">'+slices.length+' of '+q.pieces+' selected</div>';
 }else{
  const pics=q.paid?'<div class="prices"><div class="price-card">'+foodPic('cheese')+'<small>Pizza</small><b>'+money(q.total)+'</b></div><span class="plus">paid</span><div class="price-card"><span class="chip c'+q.paid+'">'+money(q.paid)+'</span><small>Customer gave</small><b>'+money(q.paid)+'</b></div></div>':
   q.parts?'<div class="prices">'+priceCard('cheese','Pizza',q.parts[0])+'<span class="plus">+</span>'+priceCard(q.topic===1?'bread':'bottle',q.topic===1?'Bread':'Drink',q.parts[1])+'</div>':
   q.percent?promoPics(q):'';
  if(q.paid&&changeStep===0)body=subtractStep(q.total,q.paid);
  else if(q.paid){body=addChangeStep(q.total,q.paid);tray=trayNotes()+cashTray(q)}
  else if(q.percent&&promoStep===0){body=promoPics(q)+cue('Step 1. First find how much '+q.percent+'% of '+money(q.price)+' is.')+typedBox(q)}
  else if(q.percent){body=promoPics(q)+'<div class="sumline"><b>'+money(q.price)+'</b><i>−</i><b>'+money(q.discount)+'</b><i>=</i><b>?</b></div>'+cue('Step 2. Take the discount away from the original price.');tray=trayNotes()+cashTray(q)}
  else{body=cue('Click notes into the tray to add the prices.')+pics;tray=trayNotes()+cashTray(q)}
 }
 const next=q.paid&&changeStep===0||q.percent&&promoStep===0;
 const html=body+hintBlock(q)+tray+'<p class="sub">Take your time. We’re finding a good place to start.</p>'+actionRow(next?(q.percent?'promonext':'changenext'):'submit',next?'Next':'Check');
 if(!focus||panel!=='quiz')openPanel('quiz',q.percent?(promoStep?'What’s the sale price?':q.percent+'% is how much?'):q.prompt,html,'First shift · '+(answers.length+1)+' of 6');
 else{
  const key=document.activeElement?.dataset.action;
  const typedFocus=document.activeElement?.id==='typed';
  const scroll=dialog.scrollTop;
  $('task').innerHTML=html;
  dialog.scrollTop=scroll;
  if(typedFocus)$('typed')?.focus({preventScroll:true});
  else if(key)$('task').querySelector('[data-action="'+key+'"]')?.focus({preventScroll:true});
  return;
 }
 const task=document.createElement('div');
 task.id='task';
 while($('title').nextSibling)task.appendChild($('title').nextSibling);
 $('sheet').appendChild(task);
}
function ticket(){
 if(s.order.topic===4)return '<div class="ticket"><span>'+s.order.lines[0]+' with '+s.order.lines[1]+'</span></div>';
 if(s.order.topic===3)return '<div class="ticket"><span>'+sliceLabel(s.order)+'</span></div>';
 return '<div class="ticket">'+s.order.lines.map(l=>'<span>'+l+'</span>').join('')+'</div>';
}
function promoPics(q){
 return '<div class="prices">'+priceCard('cheese','Pizza',q.price)+'<span class="plus">with</span><div class="price-card"><small>Coupon</small><b>'+q.percent+'% off</b></div></div>';
}
function hintBlock(q){
 if(!hintLevel)return '';
 if(hintLevel>=2&&q.parts&&!q.paid)return '<div class="help">Put '+money(q.answer)+' into tray. '+btn('guide','Show me','mini')+'</div>';
 if(q.n)return '<div class="help">'+q.tip+(hintLevel>=2?' '+btn('guide','Show me','mini'):'')+'</div>';
 return visual(q)+(hintLevel>=2?'<div class="help">'+q.tip+' '+btn('guide','Show me','mini')+'</div>':'');
}
function actionRow(submitAction,submitLabel){
 return '<div class="actions">'+btn('hint','Hint','mini')+primary(submitAction,submitLabel)+'</div>';
}
function current(){return s.order.questions[s.order.step]}
function total(){return amounts.reduce((a,b)=>a+b,0)}
function denomination(c,i){
 const coin=c<=100;
 return btn('cash:'+c,(c<100?c+'¢':money(c)),(coin?'currency round':'currency note')+' c'+c,'aria-label="Add '+money(c)+'"');
}
function cashTray(q,lessonTray=false){
 const topic=lessonTray?1:q.topic||s.order?.topic||1;
 const values=Rules.tray(topic);
 return '<div class="count"><div><small>'+(q.paid?'Change':'Your tray')+'</small> <b>'+money(total())+'</b></div>'+btn('undo','Undo','mini',amounts.length?'':'disabled')+btn('clear','Clear','mini',amounts.length?'':'disabled')+'</div>'+
 '<div class="tray '+(values.length===5?'whole':'')+(amounts.length?'':' waiting')+'">'+values.map(denomination).join('')+'</div>';
}
function wheel(q,marked,readOnly=false){
 const n=q.pieces;
 const {g,p,e,seq,svg}=Art;
 const angle=Math.PI*2/n, locked=s.order?.locked||[];
 const point=(a,R)=>[Math.sin(a)*R,-Math.cos(a)*R];
 const pie=e(0,0,99,99,'#f4a541',3)+seq(n,i=>{
  const selected=marked.includes(i),fixed=!readOnly&&locked.includes(i);
  const fill=fixed?'#ea7141':selected?'#62c7ae':'#ffe07b';
  const [x,y]=point(angle*(i+.5),58);
  const d='M0 0L'+point(angle*i,91)+'A91 91 0 0 1 '+point(angle*(i+1),91)+'Z';
  const body=p(d,fill,2.2)+g(x,y,fixed?Art.toppings.pepper:selected?(Art.toppings[q.topping]||Art.toppings.pepper):e(0,0,6,6,'#fdb84a'),.85);
  return readOnly||fixed?body:'<g tabindex="0" role="button" aria-label="Slice '+(i+1)+'" aria-pressed="'+selected+'" data-action="slice:'+i+'">'+body+'</g>';
 });
 return '<div class="wheel">'+svg('-102 -102 204 204',pie).replace('aria-hidden="true"','aria-label="Pizza with '+n+' slices"')+'</div>';
}
function visual(q){
 if(q.pieces){
  let a=slices.length,b=q.pieces;
  for(let k=b;k>1;k--)if(a%k===0&&b%k===0){a/=k;b/=k;break}
  return '<div class="help">Your share is '+slices.length+'/'+q.pieces+(a&&b!==q.pieces?' = '+a+'/'+b:'')+'. Tap slices to change it.</div>';
 }
 if(q.percent){
  const bar=Art.seq(10,i=>'<i style="--fill:'+Math.min(100,Math.max(0,q.percent*10-100*i))+'%"></i>');
  return '<div class="help"><div class="bar">'+bar+'</div>Each block is 10% ('+money(q.price/10)+'). Orange shows the '+q.percent+'% discount. Green is the rest of the price.</div>';
 }
 if(q.parts&&!q.paid){
  const [a,b]=q.parts;
  return '<div class="help">'+(b?money(a)+' + '+money(b)+' = '+money(a+b)+'.':money(a)+' is the pizza price.')+'</div>';
 }
 return '<div class="help">'+(q.paid?'Count up from '+money((s.order&&s.order.total)||q.total)+' to '+money(q.paid)+'.':'Put each item’s price into the tray.')+'</div>';
}
function orderVisual(o,q){
 if(q.paid)return '<div class="prices"><div class="price-card">'+foodPic(o.food||'cheese')+'<small>Order total</small><b>'+money(o.total)+'</b></div><span class="plus">paid</span><div class="price-card"><span class="chip c'+q.paid+'">'+money(q.paid)+'</span><small>Customer gave</small><b>'+money(q.paid)+'</b></div></div>';
 if(q.parts){
  const [a,b]=q.parts;
  const second=o.lines[1]||'';
  const kind=second.includes('bread')?'bread':second.includes('drink')?'bottle':o.food;
  return '<div class="prices">'+priceCard(o.food,'Pizza',a)+(b?'<span class="plus">+</span>'+priceCard(kind,kind==='bread'?'Bread':kind==='bottle'?'Drink':'Pizza',b):'')+'</div>';
 }
 if(q.percent)return promoPics(q);
 return ticket();
}
function drawTask(focus=false){
 const o=s.order,q=current();
 const label=o.topic===3&&q.pieces?'Slice wheel':o.topic===4?'Promo board':'Cash register';
 const answersUI=q.pieces?cue('Tap the slices to show the share.')+wheel(q,slices)+'<div class="sub">'+slices.length+' of '+q.pieces+' selected</div>':
  q.paid&&changeStep===0?subtractStep(o.total,q.paid):q.paid?addChangeStep(o.total,q.paid):
  q.percent&&q.findSaving?orderVisual(o,q)+cue('Step 1. First find how much '+q.percent+'% of '+money(q.price)+' is.')+typedBox(q):
  q.percent?orderVisual(o,q)+'<div class="sumline"><b>'+money(q.price)+'</b><i>−</i><b>'+money(q.discount)+'</b><i>=</i><b>?</b></div>'+cue('Step 2. Take the discount away from the original price. Then put the sale price in the tray.'):
  cue('To add, click notes into the tray. The tray adds the numbers for you.')+
  orderVisual(o,q);
 const tray=q.pieces||q.paid&&changeStep===0||q.findSaving?'':trayNotes()+cashTray(q);
 const help=hintBlock(q);
 const message=notice?'<div class="nudge" role="status">'+notice+'</div>':'';
 const submit=q.paid&&changeStep===0?'Next':o.step<o.questions.length-1?'Next step':'Serve';
 const html=answersUI+message+help+tray+actionRow(q.paid&&changeStep===0?'changenext':'submit',submit);
 if(!focus||panel!=='order')openPanel('order',q.prompt,html,'Order '+(s.count+1)+' of 5 · '+label);
 else{
  const key=document.activeElement?.dataset.action;
  const typedFocus=document.activeElement?.id==='typed';
  const scroll=dialog.scrollTop;
  $('task').innerHTML=html;
  dialog.scrollTop=scroll;
  if(typedFocus)$('typed')?.focus({preventScroll:true});
  else if(key)$('task').querySelector('[data-action="'+key+'"]')?.focus({preventScroll:true});
  return;
 }
 // Keep the heading stable during live tray updates.
 const task=document.createElement('div');
 task.id='task';
 while($('title').nextSibling)task.appendChild($('title').nextSibling);
 $('sheet').appendChild(task);
}
function resetInputs(){amounts=[];slices=[];notice='';changeStep=0;promoStep=0;hintLevel=0;typed=''}
function guide(){
 const quizMode=panel==='quiz';
 const q=quizMode?placement[answers.length]:current();
 const keepPromo=promoStep;
 resetInputs();
 if(q.paid)changeStep=1;
 if(quizMode)promoStep=keepPromo;
 if(q.pieces){
  slices=Array.from({length:q.pieces},(_,i)=>i).filter(i=>!(s.order?.locked||[]).includes(i)).slice(0,q.answer);
  notice='Count the marked slices. You’re ready!';
 }else if(findingDiscount(q)){
  const cents=quizMode?q.discount:q.answer;
  typed=(cents/100).toFixed(2);
  notice='The discount is '+money(cents)+'.';
 }else{
  let v=quizMode&&q.percent?q.answer:q.answer;
  for(const c of Rules.tray(q.topic||s.order.topic).reverse())while(v>=c){amounts.push(c);v-=c}
  notice=amounts.map(money).join(' + ')+' = '+money(q.answer)+'. Ready to serve?';
 }
 if(quizMode)quiz(true);else drawTask(true);
}
function submit(){
 const o=s.order,q=current();
 if(q.paid&&changeStep===0){changeStep=1;resetInputs();changeStep=1;drawTask();return}
 const given=q.findSaving?typedCents():q.pieces?slices.length:total();
 if(given!==q.answer){
  o.first=false;o.misses++;save();
  notice=q.findSaving?(given==null?'Tap the numbers to type how much '+q.percent+'% is.':Number.isNaN(given)?'Type a money amount, like 0.80.':'Nearly! Tap Hint if you want help finding how much '+q.percent+'% is.'):
   !q.pieces&&!amounts.length?'Click the notes first. Each click adds money into the tray.':q.pieces?'Nearly! Tap Hint if you want help counting the slices.':'Nearly! Tap Hint if you want help with the tray.';
  drawTask(true);
  return;
 }
 if(o.step<o.questions.length-1){
  if(q.pieces)o.locked=slices.slice();
  o.step++;o.misses=0;o.display=money(o.questions[o.step].paid||0);save();resetInputs();render();drawTask();return;
 }
 const previous=s.stage,earned=Rules.finish(s);
 resetInputs();prep();closePanel();
 if(s.stage!==previous)openPanel('milestone','Shop milestone!','<p>You unlocked the '+stages[s.stage].toLowerCase()+'!</p>'+primary(s.count===5?'summary':'close','Keep going'),'Wonderful work');
 else if(s.count===5)summary();
 else toast('Order served!  +'+earned+' coins'+(earned===4?' · Tip included':''));
}
function summary(){
 const line=(a,b)=>'<div class="row"><span>'+a+'</span><strong>'+b+'</strong></div>';
 openPanel('summary','Five happy customers!',line('Shop coins earned','+'+s.earnings)+line('Sales',money(s.sales))+line('Ingredients',money(s.spend))+line('Profit',money(s.sales-s.spend))+
 '<p class="sub">'+(s.unlocked?'New this shift · '+stages[s.unlocked]:s.stage<4?'Next · '+stages[s.stage+1]+' · '+Math.min(8,s.history.length)+'/8 practice orders. Keep practising first tries!':'All four stations are open.')+'</p><div class="actions">'+btn('shop','Shop')+primary('next','Day '+(s.day+1))+'</div>','Day '+s.day+' · Closed');
}
function shop(){
 const {svg,g,r,e,plant,guest,toppings}=Art;
 const special={cat:g(0,18,guest(0,true),.26),cloth:Art.seq(16,i=>r(-44+i%4*22,-44+Math.floor(i/4)*22,22,22,3,(i+Math.floor(i/4))%2?'#ef6950':'#ffdb96')),lights:Art.seq(3,i=>g(-30+i*30,0,r(-6,-33,12,20,3,'#773f23')+e(0,0,14,19,'#ffdc41',3))),oven:r(-44,-38,88,77,32,'#f08243',4)+r(-28,-23,56,53,24,'#863a22')+e(0,12,18,14,'#ffd35f')+r(-49,26,98,13,5,'#e76127',3)};
 const cards=inventory.map(([id,name,price])=>{
  const owned=s.items.includes(id);
  const image=special[id]||g(0,0,toppings[id],id==='plant'?.74:id==='bottle'?.8:id==='bread'?1:2);
  return btn('buy:'+id,svg('-55 -55 110 110',image)+'<span>'+name+'</span><b>'+(owned?'Owned':icon('coin')+price)+'</b>','product',owned||price>s.coins?'disabled':'');
 }).join('');
 openPanel('shop','Shop upgrades','<div class="line">'+icon('coin')+s.coins+' coins '+btn('preview','Preview all','mini')+'</div><div class="products">'+cards+'</div><p class="sub">Earn 3 coins per order, plus 1 for a first try.</p>','Sunny Street');
}
function settings(){
 const rows=stages.slice(1).map((name,i)=>{
  const n=i+1,[good,tries]=s.stats[n];
  return btn('jump:'+n,'<span>'+n+'. '+name+'</span><b>'+(tries?Math.round(100*good/tries)+'% · '+good+'/'+tries:'—')+'</b>','jump '+(n===s.stage?'selected':''));
 }).join('');
 openPanel('settings','Tutor & parent mode','<p>Pick a stage to start a new order there. This resets the current mastery window.</p><div class="sub">First tries by topic</div>'+rows+
 '<div class="actions">'+btn('recheck','Redo first shift')+btn('reset','New student')+'</div><p class="sub">'+(saved?'Progress saves only in this browser.':'Saving is unavailable. Keep this tab open to play.')+'</p>','Settings');
}
function action(value){
 const [id,arg]=value.split(':'),n=Number(arg);
 if(preview&&id!=='exit'){preview=false;render();if(['hello','counter','bell'].includes(id))return}
 switch(id){
  case 'hello':
   render(true);
   toast(s.stage?'Thanks for cooking with me!':'Take your time, chef!');
   setTimeout(render,1400);break;
  case 'bell':toast('Ding! Fresh pizza!');break;
  case 'counter':action(!s.taught?'teach':!s.stage?'quiz':s.count===5?'summary':'order');break;
  case 'close':closePanel();break;
  case 'teach':lesson=0;resetInputs();teach();break;
  case 'lesson':
   if(lesson===1&&total()!==400)return;
   if(lesson===2&&total()!==700)return;
   if(lesson===5&&total()!==400)return;
   lesson++;
   if(lesson===1||lesson===5)resetInputs();
   teach();
   break;
  case 'changenext':changeStep=1;resetInputs();changeStep=1;panel==='quiz'?quiz():drawTask();break;
  case 'skipteach':finishTeach();break;
  case 'doneteach':finishTeach();break;
  case 'quiz':answers=[];resetInputs();quiz();break;
  case 'answer':answers.push(placement[answers.length].answer===n);resetInputs();quiz();break;
  case 'order':resetInputs();drawTask();break;
  case 'slice':slices=slices.includes(n)?slices.filter(x=>x!==n):[...slices,n];panel==='quiz'?quiz(true):drawTask(true);break;
  case 'cash':if(total()+n<=5000)amounts.push(n);else notice='That’s a full tray! Try undoing a coin.';
   if(panel==='teach')teach(true);else if(panel==='quiz')quiz(true);else drawTask(true);break;
  case 'undo':amounts.pop();
   if(panel==='teach')teach(true);else if(panel==='quiz')quiz(true);else drawTask(true);break;
  case 'clear':amounts=[];
   if(panel==='teach')teach(true);else if(panel==='quiz')quiz(true);else drawTask(true);break;
  case 'key':typeKey(arg);panel==='quiz'?quiz(true):drawTask(true);break;
  case 'guide':guide();break;
  case 'hint':
   hintLevel=Math.min(2,hintLevel+1);
   if(panel==='quiz')quiz(true);else drawTask(true);
   ($('task')||dialog).querySelector?.('.help')?.scrollIntoView?.({block:'nearest'});
   break;
  case 'promonext':{
   const want=panel==='quiz'?placement[answers.length].discount:current().answer;
   const got=typedCents();
   if(got!==want){
    notice=got==null?'Tap the numbers to type how much '+placement[answers.length].percent+'% is.':Number.isNaN(got)?'Type a money amount, like 0.80.':'Nearly! Check how much that percent is, or tap Hint for help.';
    if(panel==='quiz')quiz(true);else drawTask(true);
    return;
   }
   promoStep=1;resetInputs();promoStep=1;panel==='quiz'?quiz():drawTask();
   break;
  }
  case 'submit':
   if(panel==='quiz'){
    const q=placement[answers.length];
    if(q.paid&&changeStep===0){changeStep=1;resetInputs();changeStep=1;quiz();return}
    if(q.percent&&promoStep===0){action('promonext');return}
    answers.push((q.pieces?slices.length:total())===q.answer);
    resetInputs();quiz();
   }else submit();
   break;
  case 'summary':summary();break;
  case 'next':s.day++;Object.assign(s,Rules.newDay());closePanel();prep();break;
  case 'shop':shop();break;
  case 'buy':if(Rules.buy(s,arg)){closePanel();prep();toast(inventory.find(i=>i[0]===arg)[1]+' added!')}break;
  case 'preview':preview=true;closePanel();render();break;
  case 'exit':preview=false;render();break;
  case 'settings':settings();break;
  case 'jump':s.taught=true;s.stage=n;s.history=[];s.order=null;s.unlocked=0;closePanel();prep();break;
  case 'recheck':s.taught=true;s.stage=0;s.order=null;s.history=[];closePanel();prep();answers=[];resetInputs();quiz();break;
  case 'reset':openPanel('reset','Start fresh?','<p>This clears this student’s coins, upgrades and progress on this device.</p><div class="actions">'+btn('settings','Cancel')+btn('confirm','Start fresh','primary')+'</div>','New student');break;
  case 'confirm':s=Rules.fresh();closePanel();prep();break;
 }
}
document.addEventListener('click',event=>{
 const control=event.target.closest('[data-action]');
 if(control&&!control.disabled)action(control.dataset.action);
});
document.addEventListener('input',event=>{
 if(event.target.id==='typed')typed=event.target.value;
});
document.addEventListener('keydown',event=>{
 if(event.target.matches('.wheel [data-action]')&&['Enter',' '].includes(event.key)){event.preventDefault();action(event.target.dataset.action)}
 if(event.target.id==='typed'&&event.key==='Enter'){event.preventDefault();action(panel==='quiz'?'promonext':'submit')}
});
dialog.addEventListener('cancel',()=>{panel=''});
window.onresize=render;
prep();
