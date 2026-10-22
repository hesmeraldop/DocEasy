import {type FastifyInstance,type FastifyReply} from 'fastify';
import {z} from 'zod';
import {patientInputSchema} from '../../../packages/clinical-core/patients';
import {addendumSchema} from '../../../packages/clinical-core/history';
import {fieldsSchema,vitalsSchema} from '../../../packages/clinical-core/index';
import {Store,type StoreResult} from './store';
export function sendStoreResult<T>(reply:FastifyReply,result:StoreResult<T>){
 if(result.ok)return reply.code(result.created?201:200).send(result.value);
 const messages={missing:'Registro não encontrado.',duplicate:'Já existe um cadastro com esse CPF ou com o mesmo nome e nascimento. Abra o cadastro existente.',conflict:'O registro mudou em outra aba. Suas alterações não foram aplicadas; confira a versão mais recente.',finalized:'Consulta finalizada: o registro original permanece imutável. Use uma retificação.',not_finalized:'Retificações só podem ser adicionadas a consultas finalizadas.',already_resolved:'Este conflito já foi conciliado. Recarregue a lista.'};
 return reply.code(result.reason==='missing'?404:409).send({code:result.reason,message:messages[result.reason],...('duplicateId'in result?{duplicateId:result.duplicateId}:{}),...('conflictId'in result?{conflictId:result.conflictId}:{})});
}
export function registerRecordRoutes(app:FastifyInstance,store:Store){
 app.get('/api/patients',async()=>{store.audit('patient_list','patients');return store.patients();});
 app.post('/api/patients',async(req,reply)=>{const {id,patient}=z.object({id:z.string().uuid(),patient:patientInputSchema}).strict().parse(req.body);return sendStoreResult(reply,store.createPatient(id,patient));});
 app.get<{Params:{id:string}}>('/api/patients/:id',async(req,reply)=>{const p=store.patient(req.params.id);if(!p)return reply.code(404).send({message:'Paciente não encontrado.'});store.audit('patient_access',p.id);return p;});
 app.patch<{Params:{id:string}}>('/api/patients/:id',async(req,reply)=>{const b=z.object({version:z.number().int().positive(),patient:patientInputSchema}).strict().parse(req.body);return sendStoreResult(reply,store.updatePatient(req.params.id,b.version,b.patient));});
 app.get<{Params:{id:string}}>('/api/patients/:id/history',async(req,reply)=>{const h=store.history(req.params.id);if(!h)return reply.code(404).send({message:'Paciente não encontrado.'});store.audit('history_access',req.params.id);return h;});
 app.get<{Params:{id:string}}>('/api/consultations/:id/addenda',async(req,reply)=>{if(!store.get(req.params.id))return reply.code(404).send({message:'Atendimento não encontrado.'});store.audit('addendum_access',req.params.id);return store.addenda(req.params.id);});
 app.post<{Params:{id:string}}>('/api/consultations/:id/addenda',async(req,reply)=>sendStoreResult(reply,store.addAddendum(req.params.id,addendumSchema.parse(req.body))));
 app.get('/api/conflicts',async()=>{store.audit('conflict_list','conflicts');return store.conflicts();});
 app.get<{Params:{id:string}}>('/api/conflicts/:id',async(req,reply)=>{const c=store.conflict(req.params.id);if(!c)return reply.code(404).send({message:'Conflito não encontrado.'});store.audit('conflict_access',c.snapshot.candidate.id);return c;});
 app.post<{Params:{id:string}}>('/api/conflicts/:id/resolve',async(req,reply)=>{const b=z.object({version:z.number().int().positive(),fields:fieldsSchema,vitals:vitalsSchema,informed:z.boolean()}).strict().parse(req.body);return sendStoreResult(reply,store.resolveConflict(req.params.id,b.version,b));});
}