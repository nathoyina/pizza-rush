// Create a portable play copy. The files under src/ remain authoritative.
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const css=read('src/style.css').replace(/url\(\.\.\/fonts\/([^)]*)\)/g,(_,file)=>
 'url(data:font/ttf;base64,'+fs.readFileSync(path.join(root,'fonts',file)).toString('base64')+')');
const licenses=['nunito','caveat'].map(name=>name+'\n'+read('fonts/'+name+'-OFL.txt')).join('\n');
const html=read('index.html')
 .replace('<link rel="stylesheet" href="src/style.css">',()=>'<style>'+css+'</style>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>\n'+read(file)+'\n</script>')
 .replace('</body>',()=>'<template id="font-licenses">'+licenses.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</template>\n</body>');
fs.writeFileSync(path.resolve(process.argv[2]||'Pizza-Rush.html'),html);
