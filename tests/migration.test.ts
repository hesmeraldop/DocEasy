import {it,expect} from 'vitest';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,copyFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve,dirname,basename} from 'node:path';
import {randomBytes,createCipheriv} from 'node:crypto';
import {Store} from '../apps/api/src/store';
import {emptyFields,emptyVitals,type Consultation} from '../packages/clinical-core/index';
function seal(value:unknown,key:Buffer){const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv);const bytes=Buffer.concat([cipher.update(JSON.stringify(value)),cipher.final()]);return[iv,cipher.getAuthTag(),bytes].map(b=>b.toString('base64')).join('.');}
it('migra banco da primeira entrega, preserva chave/consultas e restaura snapshot anterior',()=>{
 const directory=mkdtempSync(join(tmpdir(),'doceasy-migration-'));
 try{
  const key=randomBytes(32);writeFileSync(join(directory,'development.key'),key);
  const db=new DatabaseSync(join(directory,'doceasy.sqlite'));
  db.exec(readFileSync(new URL('../apps/api/migrations/001-initial.sql',import.meta.url),'utf8'));
  const legacy={id:'p-maria',name:'Paciente Legada Fictícia',birthDate:'1988-04-15',sex:'Feminino',initials:'PL',color:'sage',notes:'Cadastro anterior preservado'};
  const originalPayload=seal(legacy,key);db.prepare('INSERT INTO patients VALUES(?,?)').run(legacy.id,originalPayload);
  const now=new Date().toISOString();const record:Consultation={id:'legacy-consultation',patientId:legacy.id,modality:'Retorno',version:3,status:'in_progress',fields:emptyFields(),vitals:{...emptyVitals},informed:true,createdAt:now,updatedAt:now};record.fields.chief.value='Rascunho clínico anterior';record.fields.chief.manual=true;
  const payload=seal(record,key);db.prepare('INSERT INTO consultations VALUES(?,?,?,?,?)').run(record.id,legacy.id,3,payload,now);db.prepare('INSERT INTO versions VALUES(?,?,?,?)').run(record.id,3,payload,now);db.close();
  const upgraded=new Store(directory);expect(upgraded.patient(legacy.id)?.name).toBe(legacy.name);expect(upgraded.patient(legacy.id)?.cpf).toBe('');expect(upgraded.get(record.id)).toEqual(record);expect(upgraded.db.prepare('SELECT * FROM schema_migrations').all()).toHaveLength(2);expect(readFileSync(join(directory,'development.key'))).toEqual(key);expect(upgraded.verifyAudit()).toBe(true);upgraded.close();
  const reopened=new Store(directory);expect(reopened.get(record.id)?.version).toBe(3);expect(reopened.db.prepare('SELECT * FROM patient_versions WHERE patient_id=?').all(legacy.id)).toHaveLength(1);reopened.close();
  const snapshot=new DatabaseSync(join(directory,'pre-phase2.sqlite'));expect(snapshot.prepare('SELECT payload FROM patients WHERE id=?').get(legacy.id)?.payload).toBe(originalPayload);expect(snapshot.prepare('SELECT name FROM sqlite_master WHERE name=?').get('patient_versions')).toBeUndefined();snapshot.close();
  const restore=join(directory,'restore-check');mkdirSync(restore);copyFileSync(join(directory,'development.key'),join(restore,'development.key'));copyFileSync(join(directory,'pre-phase2.sqlite'),join(restore,'doceasy.sqlite'));
  const restored=new Store(restore);expect(restored.get(record.id)).toEqual(record);expect(restored.patient(legacy.id)?.notes).toBe(legacy.notes);expect(restored.verifyAudit()).toBe(true);restored.close();
 }finally{if(dirname(resolve(directory))!==resolve(tmpdir())||!basename(directory).startsWith('doceasy-migration-'))throw new Error('Diretório inesperado');rmSync(directory,{recursive:true,force:true});}
});