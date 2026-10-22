import { DatabaseSync } from 'node:sqlite';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { randomBytes, createCipheriv, createDecipheriv, createHmac } from 'node:crypto';
import { emptyFields, emptyVitals, type Consultation, type Patient } from '../../../packages/clinical-core/index';
export const demoPatients:Patient[]=[
 {id:'p-maria',name:'Maria Clara Oliveira',birthDate:'1988-04-15',sex:'Feminino',initials:'MC',color:'sage',notes:'Paciente fictícia · cenário de cefaleia'},
 {id:'p-rafael',name:'Rafael Almeida Santos',birthDate:'1975-08-22',sex:'Masculino',initials:'RA',color:'blue',notes:'Paciente fictício · consulta manual'},
 {id:'p-ana',name:'Ana Beatriz Costa',birthDate:'2001-11-03',sex:'Feminino',initials:'AB',color:'peach',notes:'Paciente fictícia · consulta manual'}
];
export class Store {
 db:DatabaseSync; key:Buffer;
 constructor(directory:string) {
  mkdirSync(directory,{recursive:true}); const keyPath=resolve(directory,'development.key');
  if(!existsSync(keyPath)) writeFileSync(keyPath,randomBytes(32),{mode:0o600,flag:'wx'});
  this.key=readFileSync(keyPath); if(this.key.length!==32) throw new Error('Chave local inválida.');
  this.db=new DatabaseSync(resolve(directory,'doceasy.sqlite'));
  this.db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;');
  this.db.exec(readFileSync(new URL('../migrations/001-initial.sql',import.meta.url),'utf8'));
  if(!this.verifyAudit()) {this.db.close();throw new Error('Falha de integridade na auditoria.');}
  for(const p of demoPatients) this.db.prepare('INSERT OR IGNORE INTO patients(id,payload) VALUES(?,?)').run(p.id,this.seal(p));
  if(!this.db.prepare('SELECT id FROM consultations LIMIT 1').get()) this.create('c-demo','p-maria','Consulta ambulatorial');
 }
 seal(value:unknown):string {const iv=randomBytes(12);const c=createCipheriv('aes-256-gcm',this.key,iv);const data=Buffer.concat([c.update(JSON.stringify(value),'utf8'),c.final()]);return [iv,c.getAuthTag(),data].map(x=>x.toString('base64')).join('.');}
 unseal<T>(value:string):T {const [iv,tag,data]=value.split('.').map(x=>Buffer.from(x,'base64'));const c=createDecipheriv('aes-256-gcm',this.key,iv);c.setAuthTag(tag);return JSON.parse(Buffer.concat([c.update(data),c.final()]).toString('utf8'));}
 audit(action:string,id:string) {const at=new Date().toISOString();const previous=(this.db.prepare('SELECT hash FROM audit ORDER BY seq DESC LIMIT 1').get()?.hash as string)||'genesis';const hash=createHmac('sha256',this.key).update(JSON.stringify([at,action,id,previous])).digest('hex');this.db.prepare('INSERT INTO audit(at,action,record_id,previous_hash,hash) VALUES(?,?,?,?,?)').run(at,action,id,previous,hash);}
 verifyAudit():boolean {let previous='genesis';for(const r of this.db.prepare('SELECT * FROM audit ORDER BY seq').all()){const hash=createHmac('sha256',this.key).update(JSON.stringify([r.at,r.action,r.record_id,previous])).digest('hex');if(r.previous_hash!==previous||r.hash!==hash)return false;previous=hash;}return true;}
 transaction<T>(fn:()=>T):T {this.db.exec('BEGIN IMMEDIATE');try{const result=fn();this.db.exec('COMMIT');return result;}catch(e){this.db.exec('ROLLBACK');throw e;}}
 patients():Patient[]{return this.db.prepare('SELECT payload FROM patients').all().map(r=>this.unseal<Patient>(r.payload as string));}
 get(id:string):Consultation|undefined {const row=this.db.prepare('SELECT payload FROM consultations WHERE id=?').get(id);return row?this.unseal(row.payload as string):undefined;}
 list():Consultation[]{return this.db.prepare('SELECT payload FROM consultations ORDER BY updated_at DESC').all().map(r=>this.unseal<Consultation>(r.payload as string));}
 create(id:string,patientId:string,modality:Consultation['modality']):Consultation {return this.transaction(()=>{const now=new Date().toISOString();const c:Consultation={id,patientId,modality,status:'in_progress',fields:emptyFields(),vitals:{...emptyVitals},informed:false,version:1,createdAt:now,updatedAt:now};const sealed=this.seal(c);this.db.prepare('INSERT INTO consultations VALUES(?,?,?,?,?)').run(id,patientId,1,sealed,now);this.db.prepare('INSERT INTO versions VALUES(?,?,?,?)').run(id,1,sealed,now);this.audit('create',id);return c;});}
 save(id:string,expected:number,patch:Pick<Consultation,'fields'|'vitals'|'informed'|'status'>):{ok:true;value:Consultation}|{ok:false;reason:'missing'|'finalized'|'conflict'} {return this.transaction(()=>{
  const c=this.get(id);if(!c)return {ok:false,reason:'missing'};if(c.status==='finalized')return {ok:false,reason:'finalized'};if(c.version!==expected)return {ok:false,reason:'conflict'};
  const next:Consultation={...c,...patch,version:c.version+1,updatedAt:new Date().toISOString()};const sealed=this.seal(next);
  this.db.prepare('UPDATE consultations SET payload=?,version=?,updated_at=? WHERE id=? AND version=?').run(sealed,next.version,next.updatedAt,id,expected);
  this.db.prepare('INSERT INTO versions VALUES(?,?,?,?)').run(id,next.version,sealed,next.updatedAt);this.audit(next.status==='finalized'?'finalize':'update',id);return {ok:true,value:next};
 });}
 close(){this.db.close();}
}