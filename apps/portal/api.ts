import {z} from 'zod';
import {createLayout,exportPDF} from '../ios/src/documents/layout';
import {documentSchema,profileSchema,review,type Account,type Entry} from '../ios/src/documents/cloud';

export interface Statement{
  bind(...args:(string|number|null)[]):Statement;
  first<T>():Promise<T|null>;
  all<T>():Promise<{results:T[]}>;
  run():Promise<{meta:{changes:number}}>;
}
export interface Env{
  DB:{prepare(sql:string):Statement;batch(statements:Statement[]):Promise<{meta:{changes:number}}[]>};
  BUCKET:{get(key:string):Promise<{text():Promise<string>}|null>;put(key:string,value:string):Promise<unknown>};
  ADMIN_EMAIL:string; DOCUMENT_KEY:string; MEDICAL_CREDENTIALS?:string; INITIAL_REGISTRATION?:string;
}
type Stored=Omit<Account,'profile'> & {profile:string|null;license:string|null};
type Row={id:string;state:string;revision:number;payload:string;pdf:string|null;created:string};
const enc=new TextEncoder();
const decode=(value:string)=>Uint8Array.from(atob(value),c=>c.charCodeAt(0));
function encode(bytes:Uint8Array){
  let result='';
  for(let i=0;i<bytes.length;i+=8192)result+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return btoa(result);
}
async function hash(value:string){
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(value))),b=>b.toString(16).padStart(2,'0')).join('');
}
// Independent of the profile form. Only credentials checked outside the app
// may be provisioned in this server-only secret. Never trust a browser claim.
const credentials=z.array(z.strictObject({
  account:z.string().regex(/^[a-f0-9]{64}$/),email:z.email(),name:z.string().min(3),
  crm:z.string().regex(/^[1-9]\d{0,7}$/),uf:z.string().regex(/^[A-Z]{2}$/),
  rqe:z.string(),specialty:z.string(),checkedAt:z.iso.datetime(),expiresAt:z.iso.datetime(),
  active:z.boolean()
}));
const normalize=(s:string)=>s.normalize('NFC').trim().replace(/\s+/g,' ').toLocaleUpperCase('pt-BR');
function accreditation(env:Env,me:Account,profile:Account['profile']){
  if(!env.MEDICAL_CREDENTIALS)return undefined;
  const entries=credentials.parse(JSON.parse(env.MEDICAL_CREDENTIALS)).filter(a=>a.account===me.uid);
  if(!entries.length)return undefined;
  const [a]=entries,p=profile?.doctor,now=Date.now();
  const start=Date.parse(a.checkedAt),end=Date.parse(a.expiresAt);
  if(entries.length!==1||!p||!a.active||a.email.toLowerCase()!==me.email||
     start>now||end<=now||end-start>90*86400000||a.crm!==p.crm||a.uf!==p.uf||
     normalize(a.name)!==normalize(p.name)||a.rqe!==p.rqe||normalize(a.specialty)!==normalize(p.specialty))return 0;
  return end;
}
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers});
function fail(status=403,message='Acesso não autorizado.'):never{throw reply({error:message},status);}
const stale=()=>fail(409,'A versão foi alterada. Mantenha a aba aberta e confira o histórico antes de continuar.');
const revision=z.number().int().nonnegative();
const record={id:z.uuid(),revision,account:revision};
const target={uid:z.string().regex(/^[a-f0-9]{64}$/),revision};
const command=z.discriminatedUnion('action',[
  z.strictObject({action:z.literal('profile'),revision,profile:profileSchema}),
  z.strictObject({action:z.enum(['revoke','reinstate','reviewer','unreviewer']),...target}),
  z.strictObject({action:z.literal('approve'),...target,verified:z.literal(true)}),
  z.strictObject({action:z.literal('release'),enabled:z.boolean(),confirmed:z.literal(true)}),
  z.strictObject({action:z.literal('save'),...record,entry:documentSchema}),
  z.strictObject({action:z.literal('final'),...record,confirmed:z.literal(true)}),
  z.strictObject({action:z.literal('cancel'),...record}),
  z.strictObject({action:z.literal('restore'),...record,version:revision}),
]);
export async function api(req:Request,env:Env):Promise<Response>{
  try{return await handle(req,env);}
  catch(e){
    if(e instanceof Response)return e;
    if(e instanceof Error&&/UNIQUE constraint failed/.test(e.message))return reply({error:'Conflito de versão ou CRM já vinculado. Confira o cadastro.'},409);
    return reply({error:'Serviço temporariamente indisponível. Não feche alterações pendentes.'},503);
  }
}
async function handle(req:Request,env:Env){
  const url=new URL(req.url);
  const raw=req.headers.get('oai-authenticated-user-id');
  const email=req.headers.get('oai-authenticated-user-email')?.toLowerCase();
  if(!raw||!email)fail(401,'Entre novamente para continuar.');
  if(req.method!=='GET'&&(req.method!=='POST'||req.headers.get('origin')!==url.origin||
      req.headers.get('x-doceasy')!=='1'||req.headers.get('content-type')!=='application/json'))fail();
  if(!env.DB||!env.BUCKET||!/^[\da-f]{64}$/.test(env.DOCUMENT_KEY))fail(503,'Armazenamento indisponível.');
  const uid=await hash('subject:'+raw);
  const sql=(s:string,...args:(string|number|null)[])=>env.DB.prepare(s).bind(...args);
  const key=await crypto.subtle.importKey('raw',Uint8Array.from(env.DOCUMENT_KEY.match(/../g)!,v=>parseInt(v,16)),'AES-GCM',false,['encrypt','decrypt']);
  async function seal(label:string,data:unknown){
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(label)},key,enc.encode(JSON.stringify(data)));
    return encode(iv)+encode(new Uint8Array(bytes));
  }
  async function open<T>(label:string,value:string):Promise<T>{
    const result=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(value.slice(0,16)),additionalData:enc.encode(label)},key,decode(value.slice(16)));
    return JSON.parse(new TextDecoder().decode(result));
  }
  const now=new Date().toISOString();
  const log=(event:string,subject=uid,item='',onChange=false)=>sql('INSERT INTO audit(actor,subject,item,event,at) SELECT ?,?,?,?,?'+(onChange?' WHERE changes()=1':''),uid,subject,item,event,now);
  const atomic=async(stmt:Statement,event:string,subject=uid,item='')=>{
    const [r]=await env.DB.batch([stmt,log(event,subject,item,true)]);
    if(!r.meta.changes)stale();
    return reply({ok:true});
  };
  const get=(id:string)=>sql('SELECT * FROM accounts WHERE uid=?',id).first<Stored>();
  const unpack=async(a:Stored):Promise<Account>=>({
    uid:a.uid,email:await open(a.uid+':email',a.email),state:a.state,revision:a.revision,reviewer:a.reviewer,
    approvedUntil:a.approvedUntil,profile:a.profile?await open(a.uid+':profile',a.profile):null
  });
  let existing=await get(uid);
  if(!existing){
    await env.DB.batch([sql('INSERT OR IGNORE INTO accounts(uid,email) VALUES (?,?)',uid,await seal(uid+':email',email)),log('cadastro',uid,'',true)]);
    existing=await get(uid);
  }
  if(!existing||existing.state==='revoked')fail();
  const me=await unpack(existing);
  if(me.email!==email)fail();
  const admin=email===env.ADMIN_EMAIL?.toLowerCase();
  const credential=accreditation(env,me,me.profile);
  // A removed external credential cannot leave a verified account behind.
  const source=await sql("SELECT event FROM audit WHERE subject=? AND event IN ('credencial conferida','identidade, habilitação e vínculos conferidos') ORDER BY seq DESC LIMIT 1",uid).first<{event:string}>();
  if((source?.event==='credencial conferida'&&!credential)||credential===0){
    me.state='pending';me.approvedUntil=0;
  }else if(credential&&me.profile){
    const license=await hash('crm:'+me.profile.doctor.uf+me.profile.doctor.crm);
    if(existing.license&&existing.license!==license)fail(409,'Já existe outro registro profissional vinculado.');
    if(me.state!=='verified'||me.approvedUntil!==credential||source?.event!=='credencial conferida'){
      const [r]=await env.DB.batch([sql("UPDATE accounts SET state='verified',license=?,approvedUntil=?,revision=revision+1 WHERE uid=? AND revision=? AND state!='revoked'",license,credential,uid,me.revision),log('credencial conferida',uid,'',true)]);
      if(!r.meta.changes)stale();
      me.revision++;me.state='verified';me.approvedUntil=credential;
    }
  }
  const releaseSQL="COALESCE((SELECT event FROM audit WHERE event IN ('liberação','suspensão') ORDER BY seq DESC LIMIT 1),'')!='suspensão'";
  const clinical=!!(await sql('SELECT 1 WHERE '+releaseSQL).first());
  const last='SELECT * FROM records WHERE uid=? AND id=? ORDER BY revision DESC LIMIT 1';
  const payload=(row:Row)=>open<Entry>(uid+':'+row.id+':'+row.revision,row.payload);
  if(req.method==='GET'){
    if(url.pathname==='/api/session'){
      const accounts=admin||me.reviewer?(await sql('SELECT * FROM accounts ORDER BY rowid DESC LIMIT 100').all<Stored>()).results:[];
      const items=(await sql('SELECT r.* FROM records r WHERE uid=? AND revision=(SELECT MAX(revision) FROM records WHERE uid=r.uid AND id=r.id) ORDER BY created DESC LIMIT 300',uid).all<Row>()).results;
      const audit=(await sql('SELECT actor,subject,event,item,at FROM audit WHERE subject=? OR (?=1 AND item=?) ORDER BY seq DESC LIMIT 80',uid,Number(admin),'').all()).results;
      await log('consulta do histórico').run();
      // Optional onboarding hint only. It is never a credential or an authorization.
      let initial;
      if(!me.profile&&env.INITIAL_REGISTRATION){
        const hint=z.strictObject({name:z.string().max(100),crm:z.string().regex(/^[1-9]\d{0,7}$/),
          uf:z.string().regex(/^[A-Z]{2}$/),email:z.email().optional()}).parse(JSON.parse(env.INITIAL_REGISTRATION));
        // Older configurations without a recipient must not suggest a doctor to the administrator.
        if(hint.email?.toLowerCase()===me.email)
          initial={name:hint.name,crm:hint.crm,uf:hint.uf};
      }
      return reply({me,initial,admin,clinical,users:await Promise.all(accounts.map(unpack)),audit,
        records:await Promise.all(items.map(async row=>({id:row.id,state:row.state,created:row.created,revision:row.revision,...await payload(row)})))});
    }
    if(url.pathname==='/api/check')return reply({revision:me.revision,clinical,uid});
    const match=url.pathname.match(/^\/api\/pdf\/([a-f0-9-]{36})$/);
    if(!match)fail(404);
    const row=await sql(last,uid,match[1]).first<Row>();
    if(!row?.pdf||row.state!=='final'||me.state!=='verified'||me.approvedUntil<=Date.now()||!clinical)fail();
    const file=await env.BUCKET.get(row.pdf);
    if(!file)fail(503,'Arquivo indisponível. Solicite a restauração.');
    const data=decode(await open<string>(uid+':'+row.pdf,await file.text()));
    await log('acesso ao PDF',uid,row.id).run();
    return new Response(data,{headers:{...headers,'Content-Type':'application/pdf',
      'Content-Disposition':(url.searchParams.has('download')?'attachment':'inline')+'; filename="DocEasy.pdf"'}});
  }
  if(url.pathname!=='/api/action')fail(404);
  if(Number(req.headers.get('content-length'))>700000)fail(413);
  const body=await req.text();
  if(body.length>700000)fail(413);
  let json:unknown;try{json=JSON.parse(body);}catch{fail(400,'Pedido inválido.');}
  const parsed=command.safeParse(json);
  if(!parsed.success)fail(422,'Confira os campos, formatos e confirmações obrigatórias.');
  const c=parsed.data;
  if(c.action==='release'){
    if(!admin)fail();
    await log(c.enabled?'liberação':'suspensão').run();
    return reply({ok:true});
  }
  if(c.action==='profile'){
    for(const f of c.profile.facilities)if(f.logo){
      const png=decode(f.logo.split(',')[1]);
      const view=new DataView(png.buffer);
      if(png.length<33||view.getUint32(0)!==0x89504e47||view.getUint32(16)!==420||view.getUint32(20)!==302)fail(422,'Logomarca inválida.');
    }
    const a=me.profile?.doctor,b=c.profile.doctor;
    if(existing.license&&existing.license!==await hash('crm:'+b.uf+b.crm))
      fail(409,'Esta conta já está vinculada a outro CRM/UF.');
    const same=a&&normalize(a.name)===normalize(b.name)&&a.crm===b.crm&&a.uf===b.uf&&
      a.rqe===b.rqe&&normalize(a.specialty)===normalize(b.specialty);
    const keep=same&&me.state==='verified'&&me.approvedUntil>Date.now();
    return atomic(sql("UPDATE accounts SET profile=?,revision=revision+1,state=?,approvedUntil=? WHERE uid=? AND revision=? AND state!='revoked'",
      await seal(uid+':profile',c.profile),keep?'verified':'pending',keep?me.approvedUntil:0,uid,c.revision),'perfil atualizado');
  }
  if('uid' in c){
    if(c.uid===uid||(!admin&&!(me.reviewer&&c.action==='approve')))fail();
    const other=await get(c.uid);
    if(!other||other.revision!==c.revision)stale();
    const person=await unpack(other!);
    if(c.action==='approve'){
      if(accreditation(env,person,person.profile)!==undefined)fail(409,'Verificação gerenciada pela credencial externa.');
      if(!person.profile||person.state==='revoked')fail();
      const p=person.profile.doctor;
      const license=await hash('crm:'+p.uf+p.crm);
      const stmt=sql("UPDATE accounts SET state='verified',license=?,approvedUntil=?,revision=revision+1 WHERE uid=? AND revision=? AND (license IS NULL OR license=?) AND EXISTS(SELECT 1 FROM accounts WHERE uid=? AND revision=? AND state!='revoked')",
        license,Date.now()+90*86400000,c.uid,c.revision,license,uid,me.revision);
      return atomic(stmt,'identidade, habilitação e vínculos conferidos',c.uid);
    }
    if(!admin||person.email===env.ADMIN_EMAIL.toLowerCase())fail();
    if(c.action==='reviewer'||c.action==='unreviewer')
      return atomic(sql("UPDATE accounts SET reviewer=?,revision=revision+1 WHERE uid=? AND revision=? AND state!='revoked'",Number(c.action==='reviewer'),c.uid,c.revision),c.action==='reviewer'?'revisor designado':'revisor removido',c.uid);
    return atomic(sql('UPDATE accounts SET state=?,reviewer=0,approvedUntil=0,revision=revision+1 WHERE uid=? AND revision=?',
      c.action==='revoke'?'revoked':'pending',c.uid,c.revision),c.action==='revoke'?'acesso revogado':'acesso restaurado',c.uid);
  }
  if(me.revision!==c.account)stale();
  const row=await sql(last,uid,c.id).first<Row>();
  if(c.revision!==(row?.revision??0))stale();
  if(c.action==='cancel'?row?.state!=='final':row&&row.state!=='draft')fail(409,'A versão concluída é imutável.');
  if(!row&&c.action!=='save')fail(404);
  let entry=c.action==='save'?c.entry:await payload(row!);
  let pdf:string|null=null;
  let event='rascunho salvo',state='draft';
  if(c.action==='restore'){
    const prev=await sql("SELECT * FROM records WHERE uid=? AND id=? AND revision=? AND state='draft'",uid,c.id,c.version).first<Row>();
    if(!prev)fail(404);
    entry=await payload(prev);event='rascunho restaurado';
  }
  if(c.action==='cancel'){state='cancelled';event='cancelamento';pdf=row!.pdf;}
  if(c.action==='final'){
    if(!clinical)fail(403,'A emissão está suspensa pelo administrador.');
    if(me.state!=='verified'||me.approvedUntil<=Date.now()||!me.profile)fail(403,'Confira a habilitação em Meu perfil.');
    const facility=me.profile.facilities[entry.facility];
    if(entry.facility!==-1&&!facility)fail();
    const d={...entry.draft,doctor:me.profile.doctor,facility,portal:true};
    const problem=review(d);
    if(problem)fail(422,problem);
    const local=new Date(Date.now()-3*3600000).toISOString().slice(0,10);
    if(d.date!==local)fail(422,'Confira a data de hoje em Fortaleza antes de emitir.');
    const draw=await createLayout();
    let pages;
    try{pages=draw(d,c.id.slice(0,8).toUpperCase());}catch{fail(422,'Revise a prévia e o tamanho dos campos.');}
    if(pages.length>30)fail(422,'Limite de 30 páginas por impressão.');
    const bytes=await exportPDF(pages,facility?.logo?decode(facility.logo.split(',')[1]):new Uint8Array());
    pdf=crypto.randomUUID();
    await env.BUCKET.put(pdf,await seal(uid+':'+pdf,encode(bytes)));
    state='final';event='revisão e emissão para assinatura manual';
  }
  const next=c.revision+1;
  const sealed=await seal(uid+':'+c.id+':'+next,entry);
  const write=sql('INSERT INTO records(uid,id,revision,state,created,payload,pdf) SELECT ?,?,?,?,?,?,? WHERE COALESCE((SELECT MAX(revision) FROM records WHERE uid=? AND id=?),0)=? AND EXISTS (SELECT 1 FROM accounts WHERE uid=? AND revision=? AND state!=?'+
    (state==='final'?" AND state='verified' AND approvedUntil>? AND "+releaseSQL:'')+')',
    uid,c.id,next,state,now,sealed,pdf,uid,c.id,c.revision,uid,me.revision,'revoked',...(state==='final'?[Date.now()]:[]));
  return atomic(write,event,uid,c.id);
}
