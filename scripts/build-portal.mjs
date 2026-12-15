import {build} from 'esbuild';
import {readFile,writeFile,readdir,mkdir,cp,rename,stat} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {resolve,extname} from 'node:path';
import {execFileSync} from 'node:child_process';

const dest=resolve(process.argv[2]||'.local/portal-build');
const web='apps/ios/web-dist';
const manifest=resolve(dest,'.openai/hosting.json');
let original={};
try{original=JSON.parse(await readFile(manifest,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
if(original.project_id&&original.project_id!=='appgprj_6aeda486631c8191a6639c808911b5be')throw Error('Destino inesperado');
const {static:oldStatic,...base}=original;
const hosting={...base,d1:'DB',r2:'BUCKET'};
await mkdir(resolve(dest,'.openai'),{recursive:true});
await mkdir(resolve(dest,'worker'),{recursive:true});
const files={};
const mime={'.png':'image/png','.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.webmanifest':'application/manifest+json'};
for(const file of await readdir(web,{recursive:true})){
  if(!mime[extname(file)])continue;
  const name='/mobile/'+file.replaceAll('\\','/');
  const raw=await readFile(resolve(web,file));
  files[name]=[mime[extname(file)],gzipSync(raw,{level:9}).toString('base64')];
}
if(!files['/mobile/index.html']||!files['/mobile/sw.js'])throw Error('Exporte a PWA primeiro.');
const out=await build({entryPoints:['apps/portal/worker.ts'],bundle:true,platform:'browser',format:'esm',target:'es2022',minify:true,write:false,
  define:{PWA:JSON.stringify(files)}});
const code=out.outputFiles[0].contents;
const sha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
await writeFile(resolve(dest,'worker/index.js'),code);
await writeFile(manifest,JSON.stringify(hosting,null,2));
await cp('apps/portal/drizzle',resolve(dest,'drizzle'),{recursive:true});
await writeFile(resolve(dest,'README.md'),'DocEasy · Portal privado. Fonte e instruções em https://github.com/hesmeraldop/DocEasy/tree/'+sha+' . Gere com scripts/build-portal.mjs. O módulo worker/index.js contém a aplicação e a interface empacotada.\n');
await writeFile(resolve(dest,'INSTALAR-PWA.md'),'Entre com a conta autorizada em /mobile/. No Safari, use Compartilhar → Adicionar à Tela de Início. Acesso à nuvem exige conexão.\n');
const dist=resolve(dest,'dist');
if(oldStatic&&await stat(dist).catch(()=>null))await rename(dist,resolve(dest,'../static-before-portal-'+Date.now()));
await mkdir(resolve(dist,'server'),{recursive:true});
await mkdir(resolve(dist,'.openai'),{recursive:true});
await cp(manifest,resolve(dist,'.openai/hosting.json'));
await cp(resolve(dest,'worker/index.js'),resolve(dist,'server/index.js'));
console.log({files:Object.keys(files).length,worker:code.length,compressed:gzipSync(code).length,sha});
