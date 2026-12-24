// Original game sprites. Local coordinates are centered at each sprite's anchor.
const Art = (() => {
const ink='#63342a', cream='#fff7dc';
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const g=(x,y,body,s=1,a=0,attr='')=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})" ${attr}>${body}</g>`;
const p=(d,c='none',w=0,l=ink)=>`<path d="${d}" fill="${c}" stroke="${l}" stroke-width="${w}"/>`;
const e=(x,y,r,h,c,w=0,l=ink)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${c}" stroke="${l}" stroke-width="${w}"/>`;
const r=(x,y,w,h,k,c,b=0,l=ink)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${k}" fill="${c}" stroke="${l}" stroke-width="${b}"/>`;
const t=(x,y,str,size,c=ink,face='Nunito',align='middle')=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-family="${face}" text-anchor="${align}" font-weight="bold">${str}</text>`;
const svg=(view,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${body}</svg>`;
const star=(x,y,s=1,c='#ffef8d')=>g(x,y,p('M0 -18Q2 -2 13 0Q2 2 0 18Q-2 2 -13 0Q-2 -2 0 -18',c),s,0,'class="twinkle"');
const slice=p('M-21 -10L-2 23Q0 26 3 22L21 -10Q0 -25 -21 -10Z','#ffcc45',3)+p('M-22 -10Q0 -24 22 -10','#ffb433',10)+p('M-22 -10Q0 -24 22 -10','none',5,'#ffac33')+e(-8,-4,5,5,'#ef5632')+e(6,-6,4,4,'#ef5632')+e(1,8,4,4,'#ef5632');
const coin=e(0,1,21,21,'#eb8a22',2.5)+e(0,-2,21,20,'#ffd847',2.5)+e(0,-2,15,14,'#ffb52c',2,'#e18b14')+p('M0 -13L3 -6L11 -5L5 0L7 8L0 4L-7 8L-5 0L-11 -5L-3 -6Z','#fff39b')+p('M-15 -11L-11 -15','none',3,'white');
const icons={
 coin,slice,
 gear:seq(8,i=>g(0,0,r(-5,-22,10,15,2,ink),1,i*45))+e(0,0,17,17,ink)+e(0,0,8,8,cream),
 shop:r(-17,-8,34,26,3,'#ffcc78',3)+r(-10,4,10,14,1,'#58bcae',2)+r(4,4,8,8,1,cream,2)+p('M-16 -17H16L22 -4H-22Z','#ef6449',3)+seq(5,i=>r(-22+i*9,-6,9,7,3,i%2?cream:'#ef6449',1.5))+p('M-9 -16L-12 -6H-4L-3 -16M9 -16L12 -6H4L3 -16',cream),
 sun:seq(8,i=>g(0,0,r(-2,-23,4,7,2,'#ec8925'),1,i*45))+e(0,0,12,12,'#ffce38',2.6,'#ec8925'),
 arrow:p('M-16 0H16M3 -13L16 0L3 13','none',7,'currentColor'),
 close:p('M-12 -12L12 12M12 -12L-12 12','none',6),
 check:p('M-15 0L-4 11L16 -11','none',7,'currentColor'),
 heart:p('M0 19C-44 -8 -13 -30 0 -12C13 -30 44 -8 0 19Z','#fa735f',3)
};
function icon(k){return svg('-26 -26 52 52',icons[k])}
function logo(){
 const title=(y,txt,color,sz)=>`<text x="125" y="${y}" font-size="${sz}" font-family="Nunito" font-weight="bold" font-style="italic" text-anchor="middle" letter-spacing="-2" fill="${color}" stroke="${color}" stroke-width="2">${txt}</text>`;
 const words=(color,w)=>`<g fill="${color}" stroke="${color}" stroke-width="${w}" font-family="Nunito" font-weight="bold" font-style="italic" text-anchor="middle" letter-spacing="-2"><text x="125" y="48" font-size="53">Pizza</text><text x="125" y="89" font-size="53">Rush</text></g>`;
 return svg('0 0 207 108',g(0,3,words('#713329',19)+words('#fff5c4',12)+words('#843627',6)+title(48,'Pizza','#fff5be',53)+title(89,'Rush','#ffab2f',53),1,-3)+g(38,54,slice,1.32,-24));
}
function leaf(a=0,s=1,c='#74b837'){
 return g(0,0,p('M0 0Q-35 -19 -4 -53Q27 -29 0 0',c,2.8,'#385b32')+p('M0 0L-4 -40Q-19 -13 0 0','#fff57d66')+p('M0 2L-3 -32','none',2,'#4a772f'),s,a);
}
const plant=seq(9,i=>leaf(-82+i*21,.9+(i%3)*.27,['#499047','#93c940','#62ac39'][i%3]))+
 p('M-40 3L-30 58Q0 68 30 58L40 3','#d56844',4)+p('M-31 12L-24 50Q-6 59 7 53L15 12','#f79354')+r(-45,-3,90,19,7,'#fa9f5a',4)+p('M-33 4H0','none',4,'#ffd18b');
function tomato(){
 return e(0,0,29,25,'#d33f28',3)+e(-4,-5,23,18,'#ff6440')+e(-13,-10,6,4,'#ffb880')+p('M0 -19L-19 -22L-5 -26L-9 -35L3 -28L17 -34L11 -25L21 -18L5 -20L0 -12Z','#63942a',2,'#45632a')
}
const pepper=e(0,1,17,17,'#c93c24',2,'#9e371e')+e(-1,-2,15,14,'#fa6239')+e(-7,-7,4,3,'#ffac61')+e(6,4,3,3,'#cb4423')+e(6,-6,2,2,'#cb4423')+e(-6,6,3,2,'#cf4326');
const mushroom=p('M-5 0L-9 12Q0 17 9 12L5 -1','#ffe7bd',2.3)+p('M-17 1C-18 -24 18 -24 17 1Q17 6 10 4Q0 -1 -10 4Q-17 6 -17 1','#cc8552',2.5)+e(-6,-8,4,2,'#ffe0aa');
const pineapple=p('M-13 -11L14 -5L9 13L-13 8Z','#ffda30',2,'#c5791d')+p('M-7 -5L6 -2','none',4,'#fff48c');
const bottle=r(-13,-59,26,31,6,'#baf0e3',3)+r(-23,-37,46,80,13,'#f89e30',3)+r(-16,-58,32,10,3,'#fb6350',3)+r(-22,-17,44,40,3,cream,2)+g(0,2,slice,.65)+r(-17,-30,6,10,3,'#ffffff99');
const bread=p('M-49 -6Q-4 -37 49 -6Q60 22 39 19L-38 19Q-60 19 -49 -6','#f2a143',3)+e(0,-4,44,12,'#ffdc77')+seq(5,i=>g(-30+15*i,-3,leaf(30,.2),1,i*72));
const toppings={pepper,mushroom,pineapple,bottle,bread,plant};
function pizza(type='cheese',cut=false){
 const top=toppings[type];
 return e(0,12,144,144,'#bb5b24',4)+e(0,0,144,144,'#ffa734',4)+e(-2,-5,139,136,'#ffc55a')+
 seq(21,i=>g(0,0,e(0,-132,13,4,i%3?'#e88a36':'#ffe697')+e(14,-129,3,3,'#ce6722'),1,i*360/21))+
 e(0,0,123,123,'#ee5526',3,'#c3661e')+
 p('M0 -116Q36 -125 57 -98Q99 -91 99 -58Q131 -28 113 4Q121 46 95 58Q89 100 55 100Q19 126 -9 113Q-56 118 -68 93Q-107 85 -103 52Q-128 19 -112 -9Q-120 -51 -93 -66Q-84 -101 -51 -100Q-25 -125 0 -116','#ffde55',2,'#fb9f26')+
 seq(13,i=>g(0,0,e(0,-(i%2?91:57),19,14,'#fff3a1')+e(17,-93,6,5,'#f5a231')+e(-19,-62,5,4,'#ee9731'),1,i*137.5))+
 (cut?seq(6,i=>g(0,0,p('M0 0V-141','none',3,'#b06025'),1,i*60)):'')+
 (top?seq(9,i=>g(0,0,g(0,i%3===0?-37:-88,top,1.18,i*50),1,i*40)):'')+
 seq(5,i=>g(0,0,g(8,-70,leaf(54,.72,'#6fb43e')+leaf(140,.52)),1,72*i+26))+e(0,0,15,11,'#fff49e');
}
// Head centred at (0,0), counter at y=145. Each guest shares a set of facial anchors.
function guest(kind=0,happy=false){
 const [fur,dark,shirt]=[['#ffa338','#dc6524','#37ad9f'],['#d98c4b','#a25534','#fc7762'],['#fff7e7','#f8b8a1','#8c8ed9'],['#f5f0df','#4b3b40','#269f99'],['#f48645','#c94721','#609ed1'],['#ffe180','#ec962f','#71b863']][kind];
 const cat=!kind, bunny=kind===2,panda=kind===3,bear=kind===1,duck=kind===5;
 const both=f=>[1,-1].map(i=>g(0,0,f(i),i+' 1')).join('');
 const ears=both(()=>bunny?r(44,-201,61,160,30,fur,5)+r(58,-178,34,105,17,dark):bear||panda?e(90,-79,43,44,panda?dark:fur,5)+e(90,-79,26,26,dark):duck?'':p('M45 -84Q119 -150 123 -118Q134 -64 112 -22',fur,6)+p('M73 -79Q111 -114 110 -94L107 -49','#ff9482',3));
 const hat=g(0,-101,p('M-58 11L-65 -25C-120 -39 -86 -102 -45 -81C-33 -122 32 -120 47 -81C97 -98 110 -34 65 -25L58 11Z','#fffbed',5)+p('M-65 -26Q-49 -21 -47 -42Q-39 -27 -40 -10H-65M65 -26Q48 -24 43 -39L39 -10H65','#ffddb5')+r(-65,-13,130,31,12,'#fff3d0',5)+p('M-49 -4H15','none',5,'#fff')+g(0,1,tomato(),.46),1,-7);
 const face=ears+p('M-120 -24C-106 -128 106 -128 120 -24C158 40 100 89 0 89C-101 89 -157 43 -120 -24Z',fur,6)+
 (cat||kind===4?both(()=>p('M-3 36Q-48 50 -78 26Q-101 13 -122 37Q-97 89 1 86L1 35','#fff3d5')+p('M127 -5Q81 -8 126 8M127 16Q86 11 121 29',dark))+p('M-12 -94Q0 -28 12 -94M-43 -86Q-24 -35 -24 -91M43 -86Q24 -35 24 -91',dark):'')+
 both(()=>e(83,27,21,11,'#ff887c')+(panda?g(56,-2,e(0,0,29,39,dark),1,-27):'')+
 `<g class="${happy?'':'blink'}">`+(happy?p('M39 0Q54 -24 69 0','none',8):e(54,-3,12,17,'#462a26')+e(50,-10,4.5,5,'white')+e(59,3,2,2,'#ffc584'))+'</g>'+
 (cat?p('M109 22L146 16M110 34L139 42','none',4):''))+
 (duck?e(0,25,38,16,'#fa8a32',4)+p('M-31 24Q0 31 31 24','none',3):e(0,28,40,27,'#fff3d5')+p('M-20 26Q0 89 20 26Z','#91382f',4)+p('M-10 42Q0 36 11 42Q0 59 -10 42','#ff9286')+p('M-31 19Q-20 36 0 18Q20 36 31 19','#fff3d5',4)+e(0,13,10,7,'#663029'))+
 (cat?hat:duck?p('M-17 -94Q-35 -132 -6 -109Q16 -139 16 -93',fur,4):'');
 const paw=e(0,0,35,29,cream,5)+p('M-10 10L-11 24M10 10L11 24','none',3);
 return p('M-99 144Q-100 51 0 54Q100 51 99 144Z',shirt,6)+both(()=>p('M23 72L46 120L70 82',cream,4)+e(43,136,6,6,'#ffe472',2))+(cat?p('M-69 75L-14 119L2 103L17 122L69 75','#ed5743',4):'')+
 `<g class="nod">${face}</g>`+
 (cat?g(-110,100,`<g class="wave">${p('M0 38Q-44 42 -55 -8Q-53 -50 -4 -23L27 13',fur,5)+g(-39,-28,e(0,0,34,38,cream,5)+e(0,7,17,13,'#ff9581')+seq(3,i=>e(-17+i*17,i===1?-21:-13,6,7,'#ff9581')),1,-22)}</g>`):g(-87,146,paw))+g(87,146,paw);
}
return {seq,g,p,e,r,t,svg,star,icon,logo,leaf,plant,tomato,guest,pizza,toppings,slice,coin};
})();
