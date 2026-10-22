import { DatabaseSync } from 'node:sqlite';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { randomBytes, randomUUID, createCipheriv, createDecipheriv, createHmac } from 'node:crypto';
import { emptyFields, emptyVitals, fieldKeys, type Consultation } from '../../../packages/clinical-core/index';
import { normalizePatient, normalizeSearch, patientInput, type Patient, type PatientInput } from '../../../packages/clinical-core/patients';
import { longitudinalFacts, type Addendum, type ConflictSnapshot, type ConflictSummary, type ConflictDetail, type PatientHistory } from '../../../packages/clinical-core/history';
export const demoPatients=[
 {id:'p-maria',name:'Maria Clara Oliveira',birthDate:'1988-04-15',sex:'Feminino' as const,color:'sage',notes:'Paciente fictícia · cenário de cefaleia'},
 {id:'p-rafael',name:'Rafael Almeida Santos',birthDate:'1975-08-22',sex:'Masculino' as const,color:'blue',notes:'Paciente fictício · consulta manual'},
 {id:'p-ana',name:'Ana Beatriz Costa',birthDate:'2001-11-03',sex:'Feminino' as const,color:'peach',notes:'Paciente fictícia · consulta manual'}
].map(normalizePatient);
type Patch=Pick<Consultation,'fields'|'vitals'|'informed'|'status'>;
export type StoreResult<T>={ok:true;value:T;created?:boolean}|{ok:false;reason:'missing'|'conflict'|'finalized'|'not_finalized'|'duplicate'|'already_resolved';duplicateId?:string;conflictId?:string};
export class Store {
 db:DatabaseSync; key:Buffer;
 constructor(directory:string) {
  mkdirSync(directory,{recursive:true});const keyPath=resolve(directory,'development.key');
  if(!existsSync(keyPath))writeFileSync(keyPath,randomBytes(32),{mode:0o600,flag:'wx'});
  this.key=readFileSync(keyPath);if(this.key.length!==32)throw new Error('Chave local inválida.');
  this.db=new DatabaseSync(resolve(directory,'doceasy.sqlite'));
  this.db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;');
  this.db.exec(readFileSync(new URL('../migrations/001-initial.sql',import.meta.url),'utf8'));
  if(!this.verifyAudit()){this.db.close();throw new Error('Falha de integridade na auditoria.');}
  this.migrate(directory);
  for(const p of demoPatients)if(!this.patient(p.id))this.createPatient(p.id,patientInput(p));
  if(!this.db.prepare('SELECT id FROM consultations LIMIT 1').get())this.create('c-demo','p-maria','Consulta ambulatorial');
 }
 private migrate(directory:string){
  if(this.db.prepare('SELECT version FROM schema_migrations WHERE version=2').get())return;
  // VACUUM INTO creates a consistent SQLite snapshot, including committed WAL contents.
  const snapshot=resolve(directory,'pre-phase2.sqlite');
  if(this.db.prepare('SELECT id FROM patients LIMIT 1').get()&&!existsSync(snapshot))this.db.prepare('VACUUM INTO ?').run(snapshot);
  this.transaction(()=>{
   this.db.exec(readFileSync(new URL('../migrations/002-patients-history-conflicts.sql',import.meta.url),'utf8'));
   for(const row of this.db.prepare('SELECT id,payload FROM patients').all()){
    const p=normalizePatient(this.unseal<Patient>(row.payload as string));const payload=this.seal(p);
    this.db.prepare('UPDATE patients SET payload=?,version=?,duplicate_key=?,cpf_key=? WHERE id=?').run(payload,p.version,this.identityKey(p),this.cpfKey(p),p.id);
    this.db.prepare('INSERT INTO patient_versions VALUES(?,?,?,?)').run(p.id,p.version,payload,p.updatedAt);
   }
   this.db.prepare('INSERT INTO schema_migrations VALUES(2,?)').run(new Date().toISOString());this.audit('migration','schema-2');
  });
 }
 seal(value:unknown):string{const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',this.key,iv);const data=Buffer.concat([c.update(JSON.stringify(value),'utf8'),c.final()]);return[iv,c.getAuthTag(),data].map(x=>x.toString('base64')).join('.');}
 unseal<T>(value:string):T{const[iv,tag,data]=value.split('.').map(x=>Buffer.from(x,'base64'));const c=createDecipheriv('aes-256-gcm',this.key,iv);c.setAuthTag(tag);return JSON.parse(Buffer.concat([c.update(data),c.final()]).toString('utf8'));}
 private digest(value:string){return createHmac('sha256',this.key).update(value).digest('hex');}
 private identityKey(p:PatientInput){return this.digest('identity:'+normalizeSearch(p.name)+':'+p.birthDate);}
 private cpfKey(p:PatientInput){return p.cpf?this.digest('cpf:'+p.cpf):null;}
 audit(action:string,id:string){const at=new Date().toISOString(),previous=(this.db.prepare('SELECT hash FROM audit ORDER BY seq DESC LIMIT 1').get()?.hash as string)||'genesis';const hash=this.digest(JSON.stringify([at,action,id,previous]));this.db.prepare('INSERT INTO audit(at,action,record_id,previous_hash,hash) VALUES(?,?,?,?,?)').run(at,action,id,previous,hash);}
 verifyAudit():boolean{let previous='genesis';for(const r of this.db.prepare('SELECT * FROM audit ORDER BY seq').all()){const hash=this.digest(JSON.stringify([r.at,r.action,r.record_id,previous]));if(r.previous_hash!==previous||r.hash!==hash)return false;previous=hash;}return true;}
 transaction<T>(fn:()=>T):T{this.db.exec('BEGIN IMMEDIATE');try{const result=fn();this.db.exec('COMMIT');return result;}catch(e){this.db.exec('ROLLBACK');throw e;}}
 patient(id:string):Patient|undefined{const row=this.db.prepare('SELECT payload FROM patients WHERE id=?').get(id);return row?this.unseal<Patient>(row.payload as string):undefined;}
 patients():Patient[]{return this.db.prepare('SELECT payload FROM patients').all().map(r=>this.unseal<Patient>(r.payload as string)).sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));}
 private duplicate(p:PatientInput,except:string):string|undefined{const row=this.db.prepare('SELECT id FROM patients WHERE id<>? AND (duplicate_key=? OR (cpf_key IS NOT NULL AND cpf_key=?)) LIMIT 1').get(except,this.identityKey(p),this.cpfKey(p));return row?.id as string|undefined;}
 createPatient(id:string,input:PatientInput):StoreResult<Patient>{return this.transaction(()=>{
  const existing=this.patient(id);if(existing)return JSON.stringify(patientInput(existing))===JSON.stringify(input)?{ok:true,value:existing,created:false}:{ok:false,reason:'conflict'};
  const duplicateId=this.duplicate(input,id);if(duplicateId)return{ok:false,reason:'duplicate',duplicateId};
  const p=normalizePatient({id,...input});const payload=this.seal(p);
  this.db.prepare('INSERT INTO patients(id,payload,version,duplicate_key,cpf_key) VALUES(?,?,?,?,?)').run(id,payload,1,this.identityKey(p),this.cpfKey(p));
  this.db.prepare('INSERT INTO patient_versions VALUES(?,?,?,?)').run(id,1,payload,p.createdAt);this.audit('patient_create',id);return{ok:true,value:p,created:true};
 });}
 updatePatient(id:string,version:number,input:PatientInput):StoreResult<Patient>{return this.transaction(()=>{
  const p=this.patient(id);if(!p)return{ok:false,reason:'missing'};if(p.version!==version)return{ok:false,reason:'conflict'};
  const duplicateId=this.duplicate(input,id);if(duplicateId)return{ok:false,reason:'duplicate',duplicateId};
  const next=normalizePatient({...p,...input,version:version+1,updatedAt:new Date().toISOString()});const payload=this.seal(next);
  this.db.prepare('UPDATE patients SET payload=?,version=?,duplicate_key=?,cpf_key=? WHERE id=? AND version=?').run(payload,next.version,this.identityKey(next),this.cpfKey(next),id,version);
  this.db.prepare('INSERT INTO patient_versions VALUES(?,?,?,?)').run(id,next.version,payload,next.updatedAt);this.audit('patient_update',id);return{ok:true,value:next};
 });}
 get(id:string):Consultation|undefined{const row=this.db.prepare('SELECT payload FROM consultations WHERE id=?').get(id);return row?this.unseal(row.payload as string):undefined;}
 list(patientId?:string):Consultation[]{const rows=patientId?this.db.prepare('SELECT payload FROM consultations WHERE patient_id=? ORDER BY updated_at DESC,id').all(patientId):this.db.prepare('SELECT payload FROM consultations ORDER BY updated_at DESC,id').all();return rows.map(r=>this.unseal<Consultation>(r.payload as string));}
 create(id:string,patientId:string,modality:Consultation['modality']):Consultation{return this.transaction(()=>{const now=new Date().toISOString();const c:Consultation={id,patientId,modality,status:'in_progress',fields:emptyFields(),vitals:{...emptyVitals},informed:false,version:1,createdAt:now,updatedAt:now};const sealed=this.seal(c);this.db.prepare('INSERT INTO consultations VALUES(?,?,?,?,?)').run(id,patientId,1,sealed,now);this.db.prepare('INSERT INTO versions VALUES(?,?,?,?)').run(id,1,sealed,now);this.audit('create',id);return c;});}
 private writeConsultation(c:Consultation,patch:Patch):Consultation{const next={...c,...patch,version:c.version+1,updatedAt:new Date().toISOString()},sealed=this.seal(next);this.db.prepare('UPDATE consultations SET payload=?,version=?,updated_at=? WHERE id=? AND version=?').run(sealed,next.version,next.updatedAt,c.id,c.version);this.db.prepare('INSERT INTO versions VALUES(?,?,?,?)').run(c.id,next.version,sealed,next.updatedAt);this.audit(next.status==='finalized'?'finalize':'update',c.id);return next;}
 save(id:string,expected:number,patch:Patch):StoreResult<Consultation>{return this.transaction(()=>{
  const c=this.get(id);if(!c)return{ok:false,reason:'missing'};
  if(c.status==='finalized'||c.version!==expected){const conflictId=this.preserveConflict({...c,...patch,version:expected},c.version);return{ok:false,reason:c.status==='finalized'?'finalized':'conflict',conflictId};}
  return{ok:true,value:this.writeConsultation(c,patch)};
 });}
 private preserveConflict(candidate:Consultation,serverVersion:number):string{const fingerprint=this.digest('conflict:'+JSON.stringify([candidate.id,candidate.version,candidate.fields,candidate.vitals,candidate.informed,candidate.status]));const existing=this.db.prepare('SELECT id FROM conflicts WHERE fingerprint=?').get(fingerprint);if(existing)return existing.id as string;
  const snapshot:ConflictSnapshot={id:randomUUID(),candidate,serverVersion,createdAt:new Date().toISOString(),state:'open'};this.db.prepare('INSERT INTO conflicts VALUES(?,?,?,?,?,?)').run(snapshot.id,candidate.id,fingerprint,this.seal(snapshot),'open',snapshot.createdAt);this.audit('conflict',candidate.id);return snapshot.id;
 }
 conflicts():ConflictSummary[]{return this.db.prepare('SELECT payload,state FROM conflicts WHERE state=? ORDER BY created_at DESC').all('open').map(row=>{const s=this.unseal<ConflictSnapshot>(row.payload as string);return{id:s.id,consultationId:s.candidate.id,patientId:s.candidate.patientId,baseVersion:s.candidate.version,serverVersion:s.serverVersion,createdAt:s.createdAt,state:row.state as 'open'};});}
 conflict(id:string):ConflictDetail|undefined{const row=this.db.prepare('SELECT payload,state FROM conflicts WHERE id=?').get(id);if(!row)return;const snapshot=this.unseal<ConflictSnapshot>(row.payload as string);snapshot.state=row.state as ConflictSnapshot['state'];const current=this.get(snapshot.candidate.id);return current?{snapshot,current}:undefined;}
 resolveConflict(id:string,version:number,patch:Omit<Patch,'status'>):StoreResult<Consultation>{return this.transaction(()=>{const detail=this.conflict(id);if(!detail)return{ok:false,reason:'missing'};if(detail.snapshot.state!=='open')return{ok:false,reason:'already_resolved'};if(detail.current.status==='finalized')return{ok:false,reason:'finalized'};if(detail.current.version!==version)return{ok:false,reason:'conflict'};
  const fields=structuredClone(patch.fields);for(const k of fieldKeys)if(JSON.stringify(fields[k])!==JSON.stringify(detail.current.fields[k]))fields[k].reviewed=false;
  const value=this.writeConsultation(detail.current,{...patch,fields,status:detail.current.status});this.db.prepare('UPDATE conflicts SET state=? WHERE id=?').run('resolved',id);this.audit('resolve_conflict',value.id);return{ok:true,value};
 });}
 addenda(consultationId:string):Addendum[]{return this.db.prepare('SELECT payload FROM addenda WHERE consultation_id=? ORDER BY created_at,id').all(consultationId).map(row=>this.unseal<Addendum>(row.payload as string));}
 addAddendum(consultationId:string,input:Pick<Addendum,'id'|'reason'|'text'>):StoreResult<Addendum>{return this.transaction(()=>{const c=this.get(consultationId);if(!c)return{ok:false,reason:'missing'};if(c.status!=='finalized')return{ok:false,reason:'not_finalized'};const row=this.db.prepare('SELECT payload FROM addenda WHERE id=?').get(input.id);if(row){const a=this.unseal<Addendum>(row.payload as string);return a.consultationId===consultationId&&a.text===input.text&&a.reason===input.reason?{ok:true,value:a,created:false}:{ok:false,reason:'conflict'};}
  const value:Addendum={...input,consultationId,createdAt:new Date().toISOString(),author:'Médico demonstrador'};this.db.prepare('INSERT INTO addenda VALUES(?,?,?,?)').run(value.id,consultationId,this.seal(value),value.createdAt);this.audit('rectify',consultationId);return{ok:true,value,created:true};
 });}
 history(id:string):PatientHistory|undefined{const patient=this.patient(id);if(!patient)return;const consultations=this.list(id).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)||b.id.localeCompare(a.id)),addenda=consultations.flatMap(c=>this.addenda(c.id));return{patient,consultations,addenda,facts:longitudinalFacts(consultations,addenda)};}
 close(){this.db.close();}
}