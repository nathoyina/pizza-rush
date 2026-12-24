// Sunny Street. Scene layers share a 1440 × 900 stage, extended for wide windows.
const World=(()=>{
const {seq,g,p,e,r,t,svg,star,leaf,plant,tomato,guest,pizza,toppings,slice}=Art;
const brown='#793e2a',cream='#fff2ce',wood='#bf663b',shadow='#80372750';
const gradient=(id,from,to)=>`<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`;
const defs='<defs>'+gradient('sky','#63c9ed','#fcfed2')+gradient('wall','#edac68','#ffda93')+gradient('plank','#ef9f50','#ffc874')+gradient('brass','#fff487','#ee9421')+gradient('mint','#90e3bc','#48ae97')+gradient('fire','#752227','#f98323')+
 '<pattern id="brick" width="110" height="60" patternUnits="userSpaceOnUse">'+r(0,0,110,60,0,'#ffba68')+r(2,2,106,26,5,'#ce5633')+r(-53,32,106,26,5,'#e1743a')+r(57,32,106,26,5,'#d95330')+'</pattern>'+
 '<pattern id="cloth" width="48" height="48" patternUnits="userSpaceOnUse">'+r(0,0,48,48,0,'#fff3cd')+r(0,0,24,48,0,'#ed4d4399')+r(0,0,48,24,0,'#ed4d4399')+'</pattern></defs>';
function street(){
 const cloud=p('M-107 0Q-106 -29 -69 -25Q-49 -91 10 -58Q29 -43 29 -28Q66 -47 77 -17Q118 -18 114 0Z','#ffffeb');
 const tree=p('M-7 25L-16 186H13L6 49L41 5L33 1L3 22L-21 -3L-30 0Z','#b68b55')+e(0,0,67,55,'#66ad5d')+e(-41,-8,50,39,'#7aca62')+e(25,-40,54,45,'#85ce5c')+e(-28,-40,41,31,'#acdf64')+e(42,0,40,33,'#78c95c')+e(-23,-63,15,6,'#dcf698');
 return r(230,50,980,580,0,'url(#sky)')+
 `<g class="cloud">${g(538,271,cloud)+g(904,220,cloud,.65)+g(321,222,cloud,.6)}</g>`+
 seq(10,i=>g(260+94*i,304+Math.sin(i*3)*37,r(0,0,90,220,0,'#afdcd9')+r(6,-7,60,10,0,'#afdcd9')+seq(9,j=>r(8+j%3*27,10+Math.floor(j/3)*23,16,15,2,'#85c5cd'))))+
 seq(5,i=>g(231+i*192,365+Math.cos(i*3)*14,r(0,0,192,212,0,['#ffc884','#f7a78b','#fff3b4','#9ae5cf','#f9bd90'][i])+r(-3,-15,198,16,2,'#fff5ca')+r(0,5,192,7,0,'#b7664c66')+seq(3,j=>g(16+j*56,29,r(0,0,42,60,11,'#fff3c7')+r(5,6,32,51,8,'#56a09c')+r(19,7,4,51,1,'#fff3c7')+seq(4,k=>r(6,21+k*9,30,3,1,'#3f8182'))))+r(0,99,192,10,1,cream)+r(15,110,162,83,5,'#80bcb2')+seq(8,j=>r(24*j,112,24,24,7,j%2?cream:i%2?'#f58164':'#63b9a7'))))+
 g(390,385,tree,1.3)+g(735,452,tree,.77)+g(1088,348,tree,1.6)+r(240,540,962,61,0,'#ffdc98')+r(240,551,962,13,1,'#fff2bd')+
 seq(4,i=>g([305,460,991,1149][i],132,r(0,0,19,466,3,'#ab5b32',4)+r(5,0,7,456,3,'#e49b50')))+
 p('M471 135H581L471 347ZM478 384L609 135H638ZM1008 316L1096 151H1138L1008 406Z','#fff8d645');
}
function vines(length){
 return seq(3,j=>g(j*38,0,p('M0 0Q-40 70 0 '+(length-j*34),'none',4,'#507638')+
 seq(Math.floor((length-j*34)/18),i=>g(-15*Math.sin(i*.49),i*18,leaf(i%2?-130:130,.85-i*.02,['#88c33e','#3c934a','#64a534'][(i+j)%3])))));
}
function menu(offer){
 return p('M-80 0L0 -73L80 0','none',5)+e(0,-72,8,8,'#ffdc72',3)+
 r(-126,6,252,280,13,shadow)+r(-129,-4,252,280,13,'#bd6333',5)+r(-123,0,240,268,10,'#efab57')+r(-111,12,216,244,7,'#265650',4)+r(-101,21,196,226,5,'none',2,'#cbe2ac')+
 t(-3,70,offer?'Promos':'Menu',48,cream,'Caveat')+p('M-53 79Q0 73 53 79','none',2,'#fff1a7')+
 seq(3,i=>g(-67,111+i*52,g(0,-4,slice,.74,-13)+t(29,4,offer?['50%','10%','25%'][i]:['Mini','Classic','Large'][i],26,'#fff3d2','Caveat','start')+t(135,4,offer?'off':'$'+(4+i*2),27,'#ffdc75','Caveat')))+star(-77,49,.6)+star(72,51,.6);
}
function oven(brick){
 const flame=p('M-62 0C-78 -41 -44 -47 -49 -77Q-24 -61 -26 -38C-10 -48 -19 -84 16 -108Q11 -71 46 -42L58 -66Q81 -12 64 0Z','#ffad21')+p('M-31 0Q-48 -32 -30 -42Q-24 -27 -14 -29Q-21 -46 5 -68Q0 -41 20 -33L29 -43Q52 -19 34 0Z','#fff077');
 return r(-45,-347,90,206,10,'#ad5434',4)+r(-28,-340,25,180,8,'#d9703e')+r(-62,-245,124,34,6,wood,4)+
 p('M-177 0Q-182 -244 0 -244Q182 -244 177 0Z',brick?'url(#brick)':'#f99958',6)+
 p('M-158 -100Q-128 -235 -3 -232Q101 -232 132 -148Q61 -215 -39 -186Q-120 -174 -158 -100','#ffcc7a88')+
 p('M-141 0V-38A141 141 0 0 1 141 -38V0Z','#e08541',5)+
 seq(11,i=>g(0,-38,p('M-19 -139H19L13 -103H-13Z',i%2?'#f9b663':'#ffce82',3,brown),1,(i-5)*16.4))+
 p('M-103 0V-38A103 103 0 0 1 103 -38V0Z','url(#fire)',6)+
 g(0,-6,'<g class="flame">'+flame+'</g>')+seq(7,i=>e(Math.sin(i*11)*73,-22-i*14,3,5,'#ffcc3e'))+
 r(-191,-5,382,29,10,'#cd653d',5)+r(-185,0,370,9,4,'#ffab5e')+r(-182,25,364,120,0,'#913d28',4)+
 seq(7,i=>g(-139+i*45,57,e(0,0,23,22,'#bc692f',4)+e(0,0,12,12,'#ef9b4c',3)));
}
function room(has,stage){
 const bulbs=seq(10,i=>g(330+i*85,151+53*Math.sin(i*Math.PI/9),r(-6,0,12,18,3,brown)+e(0,24,23,23,'#ffed8266')+e(0,24,11,13,'#fff899',3)));
 return r(-1200,-400,3840,1600,0,'url(#wall)')+
 seq(11,i=>seq(23,j=>r(-1040+145*j+(i%2)*72,34+i*57,139,52,6,(i+j)%3?'#ffeead':'#ffce83',2,'#efad68')))+
 street()+[248,1160].map(x=>g(x,0,r(0,0,61,609,0,'#ac532a',5)+r(12,0,41,601,0,'#df8344')+r(17,0,8,600,0,'#f59e5c')+r(-6,534,73,74,5,wood,5))).join('')+
 r(277,567,902,61,0,'#ffba60',5)+
 g(1297,492,oven(has('oven')))+g(144,213,menu(stage===4),.93,-5)+
 g(66,525,plant,.89)+g(214,547,seq(3,i=>g(0,-i*21,r(-69,0,138,22,4,cream,3)+r(-69,1,138,6,2,'#ed6f42')+r(-10,12,20,6,3,brown))))+
 (has('plant')?g(376,519,plant,1.13)+g(1088,531,plant,.94):'')+
 r(-1200,-500,3840,605,0,'#964026')+r(-1200,92,3840,36,3,'#b45a2f',4)+r(-1200,92,3840,10,3,'#eb9252')+
 (has('lights')?p('M300 139Q720 264 1140 137','none',5)+bulbs:'')+
 seq(18,i=>g(234+i*54,70,p('M0 0H54V60C54 99 0 99 0 60Z',i%2?'#fff3d3':'#ea4b39',3,brown)+p('M3 56Q27 87 51 56Q51 86 27 86Q3 86 3 56','#8026132e')+r(3,0,11,53,3,'#fff5b92e')))+
 g(202,95,vines(117))+g(1147,90,vines(142))+g(-30,85,vines(182))+g(1410,80,vines(168));
}
function till(label){
 return e(0,90,165,25,shadow)+r(-141,26,282,69,18,'#268175',5)+r(-130,50,260,34,9,'#4cb5a1',4)+r(-40,59,80,10,5,'#ffe098',3)+
 r(-113,-103,226,125,19,'#309d89',5)+r(-107,-101,214,98,16,'#82dcb6')+r(-93,-87,186,67,10,'#1e4942',4)+
 p('M-85 -82H2L-49 -27H-85Z','#ffffff12')+t(0,-39,label,38,'#e1ffb5')+
 p('M-112 -6H112L139 29Q144 45 131 45H-131Q-145 45 -139 29Z','url(#mint)',5)+
 seq(14,i=>g(-99+(i%7)*33,4+Math.floor(i/7)*19,r(0,0,26,14,4,i%7===6?'#f57445':i%7===5?'#ffca4c':cream,2.5)))+
 r(-77,-115,88,12,4,brown)+p('M-69 -109V-152L-60 -146L-51 -152L-42 -146L-33 -152L-24 -146L-16 -152V-109Z',cream,3)+p('M-60 -128H-26M-60 -119H-41','none',3,'#c9a68a');
}
function board(type,slicer){
 return e(0,36,237,91,shadow)+r(134,-1,163,55,23,'#bf6034',5)+r(134,-10,163,53,23,'#f6aa57',5)+e(266,16,14,10,brown)+
 e(0,18,220,101,'#ba5f2c',5)+e(0,4,220,101,'#fab55b',5)+e(0,4,205,92,'#ffcd77',3,'#d7843d')+
 g(0,-16,pizza(type,true),'1.3 .61')+
 seq(3,i=>g((i-1)*68,-95,`<g class="steam" style="animation-delay:-${i*.8}s">${p('M0 0C-33 -25 20 -30 0 -56','none',7,'#fffce0')}</g>`))+
 (slicer?g(215,70,r(-10,0,20,100,8,'#53b4a7',4)+e(0,0,37,37,'#d2ebe0',4)+e(0,0,8,8,wood,3),.88,-68):'');
}
function bell(){
 return e(0,28,68,15,shadow)+r(-61,8,122,23,9,brown,4)+r(-50,8,100,9,4,'#f69550')+r(-7,-47,14,24,3,brown)+r(-23,-52,46,13,6,'#f4b332',4)+p('M-51 7Q-49 -34 0 -34Q49 -34 51 7Z','url(#brass)',4)+r(-57,1,114,12,6,'#ffbd2c',4)+p('M-31 -9Q-27 -16 -17 -19','none',7,'#fffabd')+star(33,-30,.83,'#fff');
}
function counter(has){
 return r(-1200,599,3840,770,0,'#be5d33',6)+seq(8,i=>g(0,604+i*96,
 r(-1200,0,3840,93,1,'url(#plank)')+r(-1200,0,3840,6,2,'#ffe99499')+
 seq(10,j=>g(-500+j*267+(i%2)*120,11+(j*33)%53,p('M0 0Q78 9 132 1T221 0M21 11Q80 18 124 11','none',3,'#bc52283b')+e(87,5,17,3,'#c366343b')))))+
 (has('cloth')?g(703,732,r(-360,-114,720,470,5,'url(#cloth)',4),1,-4):'');
}
function condiments(){
 const sauce=(c)=>r(-20,-147,40,62,8,c,4)+r(-25,-150,50,20,6,'#e56943',4)+r(-43,-101,86,112,19,c,4)+r(-42,-72,84,61,4,cream,3)+r(-32,-90,9,16,4,'#ffffff99')+g(0,-42,c==='#ef4930'?tomato():leaf(-20,1.05),.78);
 return e(100,13,189,23,shadow)+g(9,-15,sauce('#89aa40'),1.3)+g(101,-4,sauce('#ef4930'),1.1)+g(194,-11,leaf(-72,1.6)+leaf(10,1.65)+leaf(-25,2))+g(175,6,tomato(),1.2)+g(238,16,tomato(),1.32,17)+g(212,31,tomato(),1.12,-9);
}
function draw(state,mobile,happy=false,aspect=1){
 const has=k=>state.items.includes(k),stage=state.stage;
 const type=state.order?.food||['pepper','mushroom','pineapple'].find(has)||'cheese';
 const customer=stage&&state.count<5?1+(state.count+state.day-1)%5:0;
 const snack=seq(3,i=>has(['pepper','mushroom','pineapple'][i])?g(280+i*77,652,e(0,6,40,19,brown,3)+e(0,-3,41,20,cream,3)+seq(3,j=>g(j*17-16,-7-j%2*6,toppings[['pepper','mushroom','pineapple'][i]],.88,j*23))):'');
 const bg=defs+room(has,stage)+counter(has)+(mobile?g(263,-87,snack,.93):snack);
 const act=(id,body)=>'<g data-action="'+id+'" style="cursor:pointer">'+body+'</g>';
 const squash=mobile?Math.min(.92,aspect*1.03):1;
 const scale=mobile?Math.min(1.23,.82/squash):1.13;
 const actor=act('hello',g(mobile?710:527,602-scale*144*squash,guest(customer,happy),scale+' '+scale*squash));
 const fg=act('counter',g(mobile?646:690,745,board(type,stage>=3),mobile?'0.72 '+.76*squash:1))+
 act('counter',g(mobile?939:1195,mobile?720:702,till(state.order?.display||'$0'),mobile?'0.57 '+.67*squash:1.04))+
 g(mobile?360:33,735,condiments(),mobile?'0.48 '+.5*squash:1.1)+act('bell',g(mobile?466:353,785,bell(),mobile?'0.72 '+.82*squash:1))+
 (has('bottle')?g(mobile?494:1036,mobile?615:660,toppings.bottle,mobile?.73:1.3):'')+(has('bread')?g(mobile?805:947,815,toppings.bread,mobile?.82:1.22,7):'')+
 (has('cat')?g(mobile?940:1016,557,guest(0,true),.33,8):'')+
 star(mobile?516:326,342,1.1,'white')+star(mobile?897:708,286,.78,'#fff')+star(383,301,.58);
 const mobileDecor=mobile?(
   (has('lights')?g(0,300,seq(9,i=>g(433+72*i,0,e(0,0,18,18,'#fff2a256')+e(0,0,10,12,'#fff386',3)))):'')+
   (has('plant')?g(475,532,plant):'')+
   (has('oven')?g(1000,562,oven(true),.47):'')):'';
 return svg('-1200 0 3840 900',bg+mobileDecor+actor+fg);
}
return {draw};
})();
