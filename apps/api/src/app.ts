import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import staticFiles from '@fastify/static';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';
import { modalities, reviewIssues, updateSchema } from '../../../packages/clinical-core/index';
import { Store } from './store';
import { registerRecordRoutes,sendStoreResult } from './record-routes';
const allowedOrigins = new Set(['http://127.0.0.1:5173','http://localhost:5173','http://127.0.0.1:3001','http://localhost:3001','http://127.0.0.1:3002']);
export async function buildApp(options:{directory?:string;password?:string;static?:boolean}={}) {
 const app=Fastify({logger:false,bodyLimit:256*1024,ajv:{customOptions:{removeAdditional:false}}});
 const store=new Store(options.directory||resolve(process.env.DOCEASY_DATA_DIR||'.local'));const salt=randomBytes(16);const passwordHash=scryptSync(options.password||process.env.DOCEASY_DEMO_PASSWORD||'doceasy-demo',salt,32);
 const sessions=new Map<string,number>();const attempts=new Map<string,{count:number;reset:number}>();
 await app.register(cookie);
 app.addHook('onClose',async()=>store.close());
 app.addHook('onRequest',async(req,reply)=>{
  reply.header('Cache-Control','no-store').header('X-Content-Type-Options','nosniff').header('Referrer-Policy','no-referrer').header('X-Frame-Options','DENY');
  reply.header('Permissions-Policy','microphone=(self), camera=(), geolocation=()');
  reply.header('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");
  if(!req.url.startsWith('/api/'))return;
  if(req.headers.origin && !allowedOrigins.has(req.headers.origin)) return reply.code(403).send({message:'Origem não permitida.'});
  if(['POST','PUT','PATCH','DELETE'].includes(req.method)&&req.headers['x-doceasy-client']!=='local-demo')return reply.code(403).send({message:'Cabeçalho de proteção ausente.'});
  if(req.url==='/api/health'||req.url==='/api/session/login')return;
  const token=req.cookies.doceasy_session;const last=token?sessions.get(token):undefined;
  if(!last||Date.now()-last>30*60*1000){if(token)sessions.delete(token);return reply.code(401).send({message:'Sessão encerrada. Entre novamente; suas alterações abertas serão preservadas na tela.'});}
  sessions.set(token!,Date.now());
 });
 app.setErrorHandler((error,req,reply)=>{if(error instanceof z.ZodError)return reply.code(400).send({message:'Dados inválidos. Confira campos, unidades e limites.',details:error.issues.map(x=>({path:x.path.join('.'),message:x.message}))});return reply.code(500).send({message:'Não foi possível concluir a operação. Seu rascunho não foi substituído.'});});
 app.get('/api/health',async()=>({ok:true,mode:'fictional-local',database:'sqlite',audit:store.verifyAudit()}));
 app.post('/api/session/login',async(req,reply)=>{
  const bucket=attempts.get(req.ip);if(bucket&&bucket.reset>Date.now()&&bucket.count>=5)return reply.code(429).send({message:'Muitas tentativas. Aguarde um minuto.'});
  const {password}=z.object({password:z.string().min(1).max(200)}).strict().parse(req.body);
  if(!timingSafeEqual(scryptSync(password,salt,32),passwordHash)){attempts.set(req.ip,{count:bucket&&bucket.reset>Date.now()?bucket.count+1:1,reset:bucket&&bucket.reset>Date.now()?bucket.reset:Date.now()+60000});return reply.code(401).send({message:'Senha incorreta.'});}
  attempts.delete(req.ip);const token=randomBytes(32).toString('hex');sessions.set(token!,Date.now());reply.setCookie('doceasy_session',token,{httpOnly:true,sameSite:'strict',path:'/',maxAge:1800});store.audit('login','local-demo');return {ok:true};
 });
 app.get('/api/session',async()=>({name:'Médico demonstrador',mode:'fictional-local'}));
 app.post('/api/session/logout',async(req,reply)=>{if(req.cookies.doceasy_session)sessions.delete(req.cookies.doceasy_session);reply.clearCookie('doceasy_session',{path:'/'});return {ok:true};});
 registerRecordRoutes(app,store);
 app.get('/api/consultations',async()=>{store.audit('consultation_list','consultations');return store.list();});
 app.get<{Params:{id:string}}>('/api/consultations/:id',async(req,reply)=>{const c=store.get(req.params.id);if(!c)return reply.code(404).send({message:'Atendimento não encontrado.'});store.audit('access',c.id);return c;});
 app.post('/api/consultations',async(req,reply)=>{
  const b=z.object({id:z.string().regex(/^[\w-]{1,100}$/),patientId:z.string().max(100),modality:z.enum(modalities)}).strict().parse(req.body);
  if(!store.patients().some(p=>p.id===b.patientId))return reply.code(400).send({message:'Selecione um paciente fictício válido.'});
  const existing=store.get(b.id);if(existing){if(existing.patientId!==b.patientId||existing.modality!==b.modality)return reply.code(409).send({message:'Identificador já utilizado.'});return existing;}
  return reply.code(201).send(store.create(b.id,b.patientId,b.modality));
 });
 app.patch<{Params:{id:string}}>('/api/consultations/:id',async(req,reply)=>{
  const b=updateSchema.parse(req.body);
  if(b.status==='finalized'){const issues=reviewIssues(b);if(issues.length)return reply.code(422).send({message:'Conclua a revisão antes de finalizar.',issues});}
  return sendStoreResult(reply,store.save(req.params.id,b.version,b));
 });
 app.get('/api/audit',async()=>({valid:store.verifyAudit(),events:store.db.prepare('SELECT seq,at,action,record_id FROM audit ORDER BY seq DESC LIMIT 100').all()}));
 if(options.static!==false&&existsSync(resolve('apps/ios/web-dist/index.html'))){
  app.get('/mobile/index.html',async(_,reply)=>reply.redirect('/mobile/'));
  await app.register(staticFiles,{root:resolve('apps/ios/web-dist'),prefix:'/mobile/',decorateReply:false});
  app.get('/mobile',async(_,reply)=>reply.redirect('/mobile/'));
 }
 if(options.static!==false&&existsSync(resolve('dist/index.html'))){await app.register(staticFiles,{root:resolve('dist')});app.setNotFoundHandler((req,reply)=>req.url.startsWith('/api/')?reply.code(404).send({message:'Rota não encontrada.'}):reply.sendFile('index.html'));}
 return app;
}