// Generate reusable transparent SVGs from the live character and food art.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
process.chdir(path.join(__dirname,'..'));
const a=vm.runInNewContext(fs.readFileSync('src/art.js','utf8')+'\nArt');
fs.mkdirSync('sprites',{recursive:true});
function exportArt(name,view,body){
 const xml=a.svg(view,body).replace(/(fill|stroke)="(#[a-fA-F0-9]{6})([a-fA-F0-9]{2})"/g,(_,key,color,alpha)=>
  key+'="'+color+'" '+key+'-opacity="'+(parseInt(alpha,16)/255).toFixed(3)+'"');
 fs.writeFileSync('sprites/'+name+'.svg',xml);
}
for(const [id,name] of ['chef-miso','benny','bun-bun','pip','maple','sunny'].entries()){
 for(const happy of [false,true])exportArt(name+(happy?'-happy':''),'-195 -231 390 420',a.guest(id,happy));
}
for(const type of ['cheese','pepper','mushroom','pineapple']){
 exportArt('pizza-'+type,'-150 -150 300 315',a.pizza(type,true));
}
for(const [id,art] of Object.entries(a.toppings))exportArt(id,'-85 -85 170 170',art);
exportArt('tomato','-38 -38 76 76',a.tomato());
exportArt('coin','-26 -26 52 52',a.coin);
