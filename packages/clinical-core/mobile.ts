import {z} from 'zod';
import {emptyFields,emptyVitals,fieldsSchema,modalities,vitalsSchema,type Consultation} from './index';
import {normalizePatient,patientInputSchema,type Patient} from './patients';
export const mobilePatientSchema=patientInputSchema.extend({id:z.string().max(100),initials:z.string().max(10),color:z.string().max(20),version:z.number().int().positive(),createdAt:z.string().datetime(),updatedAt:z.string().datetime()}).strict();
export const mobileConsultationSchema=z.object({id:z.string().max(100),patientId:z.string().max(100),modality:z.enum(modalities),status:z.enum(['in_progress','review','finalized']),fields:fieldsSchema,vitals:vitalsSchema,informed:z.boolean(),version:z.number().int().positive(),createdAt:z.string().datetime(),updatedAt:z.string().datetime()}).strict();
export const mobileVaultSchema=z.object({schema:z.literal(1),revision:z.number().int().nonnegative(),patients:z.array(mobilePatientSchema).max(1000),records:z.array(mobileConsultationSchema).max(5000),selectedId:z.string().max(100).nullable()}).strict().superRefine((state,ctx)=>{const p=new Set(state.patients.map(x=>x.id)),r=new Set(state.records.map(x=>x.id));if(p.size!==state.patients.length||r.size!==state.records.length)ctx.addIssue({code:'custom',message:'Identificadores duplicados no cofre.'});if(state.records.some(x=>!p.has(x.patientId)))ctx.addIssue({code:'custom',message:'Atendimento sem paciente vinculado.'});if(state.selectedId&&!r.has(state.selectedId))ctx.addIssue({code:'custom',message:'Consulta selecionada inválida.'});});
export type MobileVault=z.infer<typeof mobileVaultSchema>;
export function cloneClinical<T>(v:T):T{return JSON.parse(JSON.stringify(v)) as T;}
export function newMobileConsultation(id:string,patientId:string):Consultation{const at=new Date().toISOString();return{id,patientId,modality:'Consulta ambulatorial',status:'in_progress',fields:emptyFields(),vitals:{...emptyVitals},informed:false,version:1,createdAt:at,updatedAt:at};}
export function demoMobileVault():MobileVault{
 const patients:Patient[]=[normalizePatient({id:'p-maria',name:'Maria Clara Oliveira',birthDate:'1988-04-15',sex:'Feminino',notes:'Paciente fictícia',color:'sage'}),normalizePatient({id:'p-rafael',name:'Rafael Almeida Santos',birthDate:'1975-08-22',sex:'Masculino',notes:'Paciente fictício',color:'blue'})];
 const record=newMobileConsultation('mobile-demo',patients[0].id);return{schema:1,revision:0,patients,records:[record],selectedId:record.id};
}
export function validateMobileTransition(previous:MobileVault|undefined,next:MobileVault){
 if(!previous)return;
 for(const record of previous.records){
  const after=next.records.find(r=>r.id===record.id);
  if(!after)throw new Error('Um atendimento existente não pode ser removido nesta versão.');
  if(record.patientId!==after.patientId)throw new Error('O vínculo do atendimento com o paciente é imutável.');
  if(record.status==='finalized'&&JSON.stringify(record)!==JSON.stringify(after))throw new Error('Consulta finalizada é imutável. Retificações exigem um novo registro vinculado.');
 }
 for(const patient of previous.patients)if(!next.patients.some(p=>p.id===patient.id))throw new Error('Um paciente com histórico não pode ser removido nesta versão.');
}
export interface MobileRepository{persistent:boolean;description:string;read():Promise<MobileVault|undefined>;write(value:MobileVault,expected:number):Promise<MobileVault>;unlock():Promise<boolean>;}
export class VaultConflict extends Error{constructor(public server:MobileVault){super('Outra operação alterou o cofre. As duas versões permanecem abertas; não feche o aplicativo antes de conciliar.');}}
export class MemoryMobileRepository implements MobileRepository{
 persistent=false;description='Demonstração temporária • dados apenas em memória';private value?:MobileVault;
 async read(){return this.value?cloneClinical(this.value):undefined;}
 async write(input:MobileVault,expected:number){if((this.value?.revision||0)!==expected)throw new VaultConflict(cloneClinical(this.value!));const value=mobileVaultSchema.parse({...input,revision:expected+1});validateMobileTransition(this.value,value);this.value=cloneClinical(value);return cloneClinical(value);}
 async unlock(){return true;}
}