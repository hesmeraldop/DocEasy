import {chromium} from '@playwright/test';
import {createServer} from 'node:http';
import assert from 'node:assert/strict';
import {fixture} from './portalFixture.ts';
const before=(await import('../.local/portal-v5.mjs')).default;
const after=(await import('../.local/portal-build/dist/server/index.js')).default;
const {env,call,entry}=fixture();
let worker=before;
const base='http://127.0.0.1:3057';
const server=createServer(async(req,res)=>{
 const chunks=[];for await(const chunk of req)chunks.push(chunk);
 const headers=new Headers(req.headers);
 headers.set('oai-authenticated-user-id','medico');headers.set('oai-authenticated-user-email','medico@example.invalid');
 const response=await worker.fetch(new Request(base+req.url,{method:req.method,headers,...(chunks.length?{body:Buffer.concat(chunks)}:{})}),env);
 res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
});
await new Promise(r=>server.listen(3057,'127.0.0.1',r));
const b=await chromium.launch({channel:'chrome'});
try{
 const c=await b.newContext();
 const p=await c.newPage();p.setDefaultTimeout(25000);
 await call('medico',{action:'save',id:crypto.randomUUID(),account:0,revision:0,entry});
 await p.goto(base+'/mobile/');await p.getByText('Paciente Fictício',{exact:true}).waitFor();
 await p.evaluate(async()=>{await navigator.serviceWorker.ready;await new Promise((resolve,reject)=>{
 const req=indexedDB.open('doceasy-pwa-v1',1);req.onupgradeneeded=()=>req.result.createObjectStore('vault');
 req.onsuccess=()=>{const db=req.result,tx=db.transaction('vault','readwrite');tx.objectStore('vault').put('TESTE','sentinela');tx.oncomplete=()=>{db.close();resolve()};tx.onerror=reject;};
 });});
 assert.equal(await p.evaluate(()=>window.docEasyRelease.version),'0.5.0');
 worker=after;
 await p.evaluate(async()=>{const reg=await navigator.serviceWorker.ready;
   const changed=new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',()=>resolve(true),{once:true}));
   await reg.update();await Promise.race([changed,new Promise((_,reject)=>setTimeout(()=>reject(Error('update timeout')),25000))]);});
 assert.equal(await p.evaluate(()=>window.docEasyRelease.version),'0.5.0');
 await p.close();
 const q=await c.newPage();
 await q.goto(base+'/mobile/');await q.getByText('Paciente Fictício',{exact:true}).waitFor();
 assert.equal(await q.evaluate(()=>window.docEasyRelease.version),'0.6.0');
 assert.equal(await q.evaluate(()=>new Promise(resolve=>{const req=indexedDB.open('doceasy-pwa-v1',1);req.onsuccess=()=>{const r=req.result.transaction('vault').objectStore('vault').get('sentinela');r.onsuccess=()=>resolve(r.result);}})),'TESTE');
 await q.getByRole('button',{name:'Continuar'}).click();
 const emit=q.getByRole('button',{name:'Emitir documento',exact:true});
 await emit.waitFor();assert.ok(await emit.isDisabled());
 console.log('PWA 0.5.0 -> 0.6.0: rascunho e IndexedDB preservados, perfil sem credencial bloqueado');
}finally{await b.close();server.close()}
