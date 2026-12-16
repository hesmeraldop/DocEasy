import {copyFile,readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
import {resolve,relative} from 'node:path';
import {createHash} from 'node:crypto';
import {deflateSync} from 'node:zlib';
const root=resolve(import.meta.dirname,'../apps/ios/web-dist');
const base='/mobile/';
await mkdir(resolve(root,'icons'),{recursive:true});
await copyFile(resolve(root,'../src/documents/missao-velha.png'),resolve(root,'icons/missao-velha.png'));
function crc32(data){let crc=0xffffffff;for(const b of data){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^(0xedb88320&-(crc&1));}return (crc^0xffffffff)>>>0;}
function chunk(type,data){const label=Buffer.from(type),size=Buffer.alloc(4),crc=Buffer.alloc(4);size.writeUInt32BE(data.length);crc.writeUInt32BE(crc32(Buffer.concat([label,data])));return Buffer.concat([size,label,data,crc]);}
function icon(size){
 const pixels=Buffer.alloc((size*4+1)*size);
 for(let y=0;y<size;y++){const row=y*(size*4+1);for(let x=0;x<size;x++){
  const nx=x/size,ny=y/size;
  const ink=(nx>.38&&nx<.62&&ny>.23&&ny<.77)||(ny>.38&&ny<.62&&nx>.23&&nx<.77);
  const i=row+1+x*4;pixels[i]=ink?245:50;pixels[i+1]=ink?247:105;pixels[i+2]=ink?247:87;pixels[i+3]=255;
 }}
 const header=Buffer.alloc(13);header.writeUInt32BE(size,0);header.writeUInt32BE(size,4);header[8]=8;header[9]=6;
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(pixels)),chunk('IEND',Buffer.alloc(0))]);
}
for(const size of [180,192,512])await writeFile(resolve(root,'icons',size+'.png'),icon(size));
const manifest={id:base,name:'DocEasy',short_name:'DocEasy',description:'Documentos médicos e consultas de teste.',lang:'pt-BR',start_url:base,scope:base,display:'standalone',orientation:'any',theme_color:'#326957',background_color:'#f5f7f7',icons:[{src:base+'icons/192.png',sizes:'192x192',type:'image/png',purpose:'any maskable'},{src:base+'icons/512.png',sizes:'512x512',type:'image/png',purpose:'any maskable'}]};
await writeFile(resolve(root,'manifest.webmanifest'),JSON.stringify(manifest,null,2));
const bootstrap=`(()=>{
 if(${process.env.DOCEASY_PORTAL==='1'})window.docEasyRelease=${JSON.stringify({version:'0.6.0',date:new Date().toISOString().slice(0,10),commit:process.env.DOCEASY_COMMIT||'local'})};
 const status=window.__doceasyPwa={offlineReady:false,updateReady:false,error:false};
 const emit=()=>window.dispatchEvent(new Event('doceasy-pwa'));
 if(!('serviceWorker' in navigator)||!window.isSecureContext){status.error=true;emit();return;}
 window.addEventListener('load',async()=>{
  try{
   const registration=await navigator.serviceWorker.register('/mobile/sw.js',{scope:'/mobile/',updateViaCache:'none'});
   const update=()=>{if(navigator.onLine&&!document.hidden)registration.update().catch(()=>{});};
   window.addEventListener('focus',update);
   window.addEventListener('online',update);
   document.addEventListener('visibilitychange',update);
   setInterval(update,30*60*1000);
   const previous=navigator.serviceWorker.controller;
   navigator.serviceWorker.addEventListener('controllerchange',()=>{if(previous){status.updateReady=true;emit();}});
   const check=()=>{if(registration.waiting)status.updateReady=true;emit();};
   registration.addEventListener('updatefound',()=>registration.installing?.addEventListener('statechange',check));check();
   await navigator.serviceWorker.ready;status.offlineReady=true;emit();
  }catch{status.error=true;emit();}
 });
})();`;
await writeFile(resolve(root,'pwa-register.js'),bootstrap);
let html=await readFile(resolve(root,'index.html'),'utf8');
html=html.replace(/<html[^>]*>/,'<html lang="pt-BR">').replace(/<title>.*?<\/title>/,'<title>DocEasy</title>');
html=html.replace(/\s*<!-- doceasy-pwa -->[\s\S]*?<!-- \/doceasy-pwa -->/,'');
html=html.replace('</head>',`<!-- doceasy-pwa -->
<link rel="manifest" href="/mobile/manifest.webmanifest">
<link rel="apple-touch-icon" href="/mobile/icons/180.png">
<meta name="theme-color" content="#326957">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="DocEasy">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="robots" content="noindex,nofollow">
<script defer src="/mobile/pwa-register.js"></script>
<!-- /doceasy-pwa --></head>`);
await writeFile(resolve(root,'index.html'),html);
async function walk(dir){const list=[];for(const entry of await readdir(dir,{withFileTypes:true})){const path=resolve(dir,entry.name);if(entry.isDirectory())list.push(...await walk(path));else list.push(path);}return list;}
const files=(await walk(root)).filter(p=>!['sw.js','metadata.json'].includes(relative(root,p))&&!p.endsWith('.map')).sort();
const digest=createHash('sha256');
digest.update('redirect-safe-shell-v2');
for(const file of files){digest.update(relative(root,file));digest.update(await readFile(file));}
const version=digest.digest('hex').slice(0,16);
const urls=files.map(p=>base+relative(root,p).replaceAll('\\','/'));
const worker=`const CACHE='doceasy-shell-${version}';
const ASSETS=${JSON.stringify(urls)};
const ALLOWED=new Set(ASSETS);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{
   await Promise.all(ASSETS.map(async path=>{
     const response=await fetch(path,{cache:'reload'});
     const type=response.headers.get('content-type')||'';
     if(!response.ok||(path.endsWith('.js')&&!type.includes('javascript'))||
        (path.endsWith('.png')&&!type.includes('image/png'))||
        (path.endsWith('.webmanifest')&&!type.includes('manifest')&&!type.includes('json')))throw Error('Atualização incompleta');
     await cache.put(path,response);
   }));
   // Switch future navigations only. Never reload an open form or clear the vault.
   await self.skipWaiting();
 }catch(error){await caches.delete(CACHE);throw error;}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('doceasy-shell-')&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin||url.search)return;
 if(request.mode==='navigate'&&(url.pathname==='/mobile/'||url.pathname==='/mobile/index.html')){
  event.respondWith(caches.open(CACHE).then(async cache=>{
   const cached=await cache.match('/mobile/index.html');if(!cached)return fetch(request);
   // Hosted index.html may redirect to the directory. Navigation cannot reuse that redirect flag.
   const headers=new Headers(cached.headers);headers.delete('content-encoding');headers.delete('content-length');headers.delete('location');
   return new Response(cached.body,{status:200,headers});
  }));return;
 }
 if(!ALLOWED.has(url.pathname))return;
 event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(url.pathname))||fetch(request)));
});
`;
await writeFile(resolve(root,'sw.js'),worker);
console.log(JSON.stringify({pwa:root,version,precacheFiles:urls.length,cachePolicy:'Only bundled static assets. No clinical records or API responses.'}));