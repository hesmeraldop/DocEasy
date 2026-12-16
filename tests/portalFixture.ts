import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {api,type Env,type Statement} from '../apps/portal/api';
import type {Session} from '../apps/ios/src/documents/cloud';
import {newDraft} from '../apps/ios/src/documents/layout';

export function fixture(){
  const db=new DatabaseSync(':memory:');
  db.exec(readFileSync('apps/portal/drizzle/0000_clumsy_kulan_gath.sql','utf8'));
  const files=new Map<string,string>();
  function prepare(sql:string):Statement{
    let args:(number|string|null)[]=[];
    const stmt=db.prepare(sql);
    return {
      bind(...values){args=values;return this;},
      async first<T>(){return stmt.get(...args) as T??null;},
      async all<T>(){return {results:stmt.all(...args) as T[]};},
      async run(){return {meta:{changes:Number(stmt.run(...args).changes)}};}
    };
  }
  const env:Env={DOCUMENT_KEY:randomBytes(32).toString('hex'),ADMIN_EMAIL:'admin@example.invalid',
    BUCKET:{async put(k,v){files.set(k,v);},async get(k){return files.has(k)?{async text(){return files.get(k)!;}}:null;}},
    DB:{prepare,async batch(stmts){
      db.exec('BEGIN');
      try{const result=[];for(const s of stmts)result.push(await s.run());db.exec('COMMIT');return result;}
      catch(e){db.exec('ROLLBACK');throw e;}
    }}};
  function call(actor:string,body?:object,path=body?'/api/action':'/api/session',origin='https://test.invalid'){
    return api(new Request('https://test.invalid'+path,{method:body?'POST':'GET',headers:{
      'oai-authenticated-user-id':actor,'oai-authenticated-user-email':actor+'@example.invalid','Content-Type':'application/json','X-DocEasy':'1',origin
    },body:body?JSON.stringify(body):undefined}),env);
  }
  async function login(actor='medico'):Promise<Session>{return (await call(actor)).json() as Promise<Session>;}
  const profile={doctor:{name:'Médico Fictício',crm:'99999999',uf:'CE',rqe:'',specialty:'',contact:'00000000000',address:'Rua Fictícia, 1, Cidade de Teste - CE',authorized:true},defaultFacility:-1,facilities:[]};
  async function credential(){
    const {me}=await login();
    const {name,crm,uf,rqe,specialty}=profile.doctor;
    const credential={account:me.uid,email:me.email,name,crm,uf,rqe,specialty,active:true,
      checkedAt:new Date(Date.now()-60000).toISOString(),expiresAt:new Date(Date.now()+86400000).toISOString()};
    env.MEDICAL_CREDENTIALS=JSON.stringify([credential]);
    return credential;
  }
  async function enroll(){
    await call('medico',{action:'profile',revision:0,profile});
    const {me}=await login();
    await call('admin',{action:'approve',uid:me.uid,revision:me.revision,verified:true});
    await call('admin',{action:'release',enabled:true,confirmed:true});
    return (await login()).me;
  }
  const entry={draft:{...newDraft(),date:new Date(Date.now()-10800000).toISOString().slice(0,10),patient:'Paciente Fictício',
    identifier:'ZZ000000',passport:true,address:'Avenida de Teste, 123',age:'30 anos',sex:'Feminino',days:'2',report:'Simulação de relatório.',
    drugs:[{name:'Produto fictício',strength:'Exemplo',form:'Forma de teste',amount:'01 (uma) unidade',instructions:'Exemplo sem uso clínico.',route:'Teste',duration:'Teste'}]},
    facility:-1,patientId:crypto.randomUUID()};
  return {db,files,env,call,login,profile,credential,enroll,entry};
}
