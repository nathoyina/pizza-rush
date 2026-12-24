// Static, loopback-only preview. Serve just the game assets.
const {createServer}=require('node:http');
const {readFile}=require('node:fs');
const {join,extname}=require('node:path');
const files=new Set(['index.html','src/style.css','src/rules.js','src/art.js','src/world.js','src/game.js','fonts/Nunito_700Bold.ttf','fonts/Caveat_700Bold.ttf']);
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript; charset=utf-8','.ttf':'font/ttf'};
const port=Number(process.env.PORT||4173);
createServer((req,res)=>{
 const file=req.url.split('?')[0].slice(1)||'index.html';
 if(!files.has(file)){res.writeHead(404);res.end();return}
 readFile(join(__dirname,'..',file),(err,data)=>{
  if(err){res.writeHead(500);res.end();return}
  res.writeHead(200,{'Content-Type':types[extname(file)],'Cache-Control':'no-store'});
  res.end(data);
 });
}).listen(port,'127.0.0.1',()=>console.log('Pizza Rush is ready at http://127.0.0.1:'+port));
