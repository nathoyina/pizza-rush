// Pure order and progression rules. Dollar amounts are always stored in cents.
const Rules=(()=>{
const stages=['First shift','Whole-dollar counter','Cents & exact change','Pizza slicer','Promo board'];
const inventory=[
 ['pepper','Pepperoni',8],['mushroom','Mushrooms',10],['pineapple','Pineapple',12],
 ['bottle','Orange drinks',14],['bread','Garlic bread',14],['cloth','Gingham cloth',10],
 ['plant','Basil pots',12],['lights','Fairy lights',18],['oven','Brick oven',24],['cat','Kitten helper',28]
];
const money=c=>'$'+Math.floor(c/100)+(c%100?'.'+String(c%100).padStart(2,'0'):'');
const tray=stage=>stage===1?[100,200,500,1000,2000]:[10,20,50,100,200,500,1000,2000];
const newDay=()=>({count:0,sales:0,spend:0,earnings:0,order:null,unlocked:0});
const fresh=()=>({version:1,day:1,coins:0,stage:0,taught:false,items:[],history:[],stats:Array.from({length:5},()=>[0,0]),...newDay()});
const question=(topic,prompt,answer,options,tip,extra={})=>({topic,prompt,answer,options,tip,...extra});
const placement=[
 question(1,'A pizza is $4 and bread is $3. How much altogether?',700,[600,700,800],'Add both prices.',{parts:[400,300]}),
 question(1,'I paid $10 for a $6 pizza. How much change do I get?',400,[400,200,600],'Count up from $6 to $10.',{paid:1000,total:600}),
 question(2,'A pizza costs $3.50 and juice costs $1.20. What’s the total?',470,[460,480,470],'Combine dollars, then cents.',{parts:[350,120]}),
 question(2,'I gave you $5 for a $4.30 pizza. What’s my change?',70,[70,30,80],'Count up to $5.',{paid:500,total:430}),
 question(3,'How many of these four equal slices make half a pizza?',2,[1,2,3],'Two equal parts make a whole.',{pieces:4}),
 question(4,'A $10 pizza with 10% off. What do I pay?',900,[100,900,500],'Find 10% first, then take it away.',{percent:10,price:1000,discount:100})
];
function place(answers){
 let stage=1;
 for(let s=1;s<=4;s++){
  const block=placement.map((q,i)=>q.topic===s?answers[i]:true);
  if(!block.every(Boolean))break;
  stage=Math.min(4,s+1);
 }
 return stage;
}
function cash(topic,a,b,pay,food='cheese',side='pizza',mode='change'){
 const total=a+b, change=pay-total;
 const lines=[money(a)+' '+food+' pizza',b?money(b)+' '+side:''].filter(Boolean);
 const intro=b?'Both, please!':'One pizza, please!';
 const questions=[];
 if(mode!=='onlyChange')questions.push(question(topic,'What’s the total?',total,null,lines.join(' + ')+' = '+money(total)+'.',{parts:[a,b]}));
 if(mode!=='total')questions.push(question(topic,'I paid '+money(pay)+'. How much change?',change,null,'Count up from '+money(total)+' to '+money(pay)+'.',{parts:[pay,-total],paid:pay}));
 return {topic,food,lines,intro,questions,total};
}
function fraction(n,index){
 const type=index%4;
 const desired=n===6?3:index%2?n/2:Math.max(1,n/4);
 const price=n===6?600:800;
 const part=desired*2===n?'half':'a quarter';
 const lines=[n+' equal slices',money(price)+' for the whole pizza'];
 const wheel=(prompt,target,extra={})=>question(3,prompt,target,null,'Choose '+target+' of the '+n+' equal slices.',{pieces:n,...extra});
 let questions;
 if(type===1)questions=[wheel(n===8?'Put 2/8 and 2/8 together. Show my share.':'I have one slice and get one more. Show my share.',n/2)];
 else if(type===2)questions=[question(3,'How much does one slice cost?',price/n,null,money(price)+' ÷ '+n+' = '+money(price/n)+'.',{price,n})];
 else if(type===3)questions=[wheel('Put pepperoni on half.',n/2,{topping:'pepper'}),wheel('Now add mushroom to a quarter. Leave the rest cheese.',n/4,{topping:'mushroom',locked:n/2})];
 else questions=[wheel('Please mark '+part+' of this pizza for me.',desired)];
 const count=type===2?1:type===3?n:desired;
 return {topic:3,food:'cheese',intro:['Could you cut my pizza?','Can we combine my slices?','Just one slice, please!','Two toppings, please!'][type],lines,questions,total:price*count/n};
}
function promo(percent,price){
 const discount=percent*price/100,sale=price-discount;
 const questions=[
  question(4,percent+'% is how much?',discount,null,percent+'% of '+money(price)+' is '+money(discount)+'.',{percent,price,discount,findSaving:true}),
  question(4,'What’s the sale price?',sale,null,money(price)+' − '+money(discount)+' = '+money(sale)+'.',{percent,price,discount,findSaving:false})
 ];
 return {topic:4,food:'cheese',intro:'I have a coupon!',lines:[money(price)+' pizza',percent+'% off'],total:sale,questions};
}
function order(s){
 const review=s.stage>1&&s.count===3;
 const topic=review?1+(s.day-1)%(s.stage-1):s.stage;
 const i=s.stats[topic][1];
 const choice=list=>list[i%list.length];
 const foods=['cheese',...s.items.filter(k=>['pepper','pineapple','mushroom'].includes(k))];
 const food=choice(foods);
 const side=choice(['pizza',...s.items.filter(k=>k==='bread'||k==='bottle').map(k=>k==='bread'?'garlic bread':'orange drink')]);
 let o;
 if(topic<3){
  let a=choice([400,600,400,800,600,400,800]),b=side==='pizza'?choice([400,0,600,400,600,0,800]):200;
  if(topic===2){a+=choice(i<3?[50]:[20,50,10,50]);if(b&&i>=3)b+=choice([10,20,50])}
  const pay=a+b<1000?1000:2000;
  o=cash(topic,a,b,pay,food,side,!b?'onlyChange':i%3===0?'total':'change');
 }else if(topic===3){
  o=fraction(choice([2,4,4,4,6,8,6,8,8,4,8,8]),i);
 }else o=promo(choice([50,10,25,20]),choice([1000,800,1200,600,800,1500,1000,1200]));
 return {...o,review,step:0,misses:0,first:true,display:money(o.questions[0].paid||0)};
}
function finish(s){
 const o=s.order;
 const reward=o.first?4:3;
 s.coins+=reward;s.earnings+=reward;s.sales+=o.total;s.spend+=o.topic===1?Math.round(o.total/300)*100:Math.floor(o.total/30)*10;
 s.count++;
 s.stats[o.topic][1]++;
 if(o.first)s.stats[o.topic][0]++;
 if(!o.review){
  s.history=[...s.history,o.first].slice(-10);
  if(s.stage<4&&s.history.length>=8&&s.history.filter(Boolean).length*5>=s.history.length*4){
   s.unlocked=++s.stage;s.history=[];
  }
 }
 s.order=null;
 return reward;
}
function buy(s,id){
 const item=inventory.find(x=>x[0]===id);
 if(!item||s.items.includes(id)||s.coins<item[2])return false;
 s.coins-=item[2];s.items.push(id);return true;
}
return {fresh,newDay,stages,placement,place,order,finish,buy,inventory,money,tray};
})();
if(typeof module!=='undefined')module.exports=Rules;
