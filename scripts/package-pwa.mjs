import {cp,mkdir,writeFile,readdir,readFile} from 'node:fs/promises';
import {resolve,relative} from 'node:path';
const root=resolve(import.meta.dirname,'..');
const source=resolve(root,'apps/ios/web-dist');
const site=resolve(root,'Entregas/doceasy-pwa-site');
await mkdir(resolve(site,'dist/mobile'),{recursive:true});
for(const file of ['index.html','manifest.webmanifest','sw.js','pwa-register.js'])await cp(resolve(source,file),resolve(site,'dist/mobile',file));
for(const dir of ['_expo','icons'])await cp(resolve(source,dir),resolve(site,'dist/mobile',dir),{recursive:true});
await writeFile(resolve(site,'dist/index.html'),'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url=/mobile/"><title>DocEasy</title><a href="/mobile/">Abrir DocEasy</a></html>');
await writeFile(resolve(site,'dist/_headers'),['/*','  X-Content-Type-Options: nosniff','  Referrer-Policy: no-referrer','  X-Frame-Options: DENY','/mobile/sw.js','  Cache-Control: no-cache','/mobile/index.html','  Cache-Control: no-cache','/mobile/manifest.webmanifest','  Content-Type: application/manifest+json','  Cache-Control: no-cache',''].join('\n'));
await cp(resolve(root,'INSTALAR-PWA.md'),resolve(site,'INSTALAR-PWA.md'));
await writeFile(resolve(site,'README.md'),'# DocEasy PWA de teste\n\nArquivos estáticos exportados do cliente Expo. Somente exemplos fictícios. O cofre é local e cifrado por senha. Não há backend clínico neste site. Consulte INSTALAR-PWA.md.\n');
async function walk(dir){const files=[];for(const e of await readdir(dir,{withFileTypes:true})){if(e.name==='.git')continue;const p=resolve(dir,e.name);if(e.isDirectory())files.push(...await walk(p));else files.push(p);}return files;}
const files=await walk(resolve(site,'dist'));
if(files.some(p=>/\.(db|sqlite|key|pem|p12|wav|mp3|m4a|map)$/i.test(p)||/node_modules|\.local/.test(relative(site,p))))throw new Error('Unexpected deployment content.');
const manifest=JSON.parse(await readFile(resolve(site,'dist/mobile/manifest.webmanifest'),'utf8'));
if(manifest.scope!=='/mobile/'||manifest.start_url!=='/mobile/')throw new Error('Invalid PWA paths.');
console.log(JSON.stringify({site,files:files.length,staticOnly:true}));