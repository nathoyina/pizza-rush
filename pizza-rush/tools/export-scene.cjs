// Export an editable still from the same drawing functions the browser uses.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
process.chdir(path.join(__dirname,'..'));
const src=['rules','art','world'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n');
const {Art,World,Rules}=vm.runInNewContext(src+'\n;({Art,World,Rules})');
const s=Rules.fresh();
s.stage=0;
s.items=Rules.inventory.map(i=>i[0]);
const scene=World.draw(s,false).replace('-1200 0 3840 900','0 0 1440 900')
 .replace('</svg>',Art.g(22,9,Art.logo().replace('<svg ','<svg width="220" height="110" '))+'</svg>')
 .replace(/(fill|stroke)="(#[a-fA-F0-9]{6})([a-fA-F0-9]{2})"/g,(_,key,color,a)=>key+'="'+color+'" '+key+'-opacity="'+(parseInt(a,16)/255).toFixed(3)+'"');
fs.writeFileSync('Sunny-Street.svg',scene);
