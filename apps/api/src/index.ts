import { buildApp } from './app';
const app=await buildApp();
try { await app.listen({host:'127.0.0.1',port:Number(process.env.DOCEASY_PORT||3001)}); console.log('DocEasy local: http://127.0.0.1:'+String(process.env.DOCEASY_PORT||3001)+' · apenas dados fictícios'); }
catch { console.error('Falha ao iniciar o DocEasy. Verifique a porta 3001 e os arquivos .local.'); process.exitCode=1;await app.close(); }
for(const signal of ['SIGINT','SIGTERM'] as const)process.once(signal,async()=>{await app.close();process.exit(0);});