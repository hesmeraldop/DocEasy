import { z } from 'zod';
export const fieldLabels = {
  chief: 'Queixa principal', hpi: 'História da doença atual', personal: 'Antecedentes pessoais',
  surgical: 'Antecedentes cirúrgicos', family: 'Antecedentes familiares', medications: 'Medicamentos em uso',
  allergies: 'Alergias', habits: 'Hábitos de vida', systems: 'Revisão de sistemas', physical: 'Exame físico',
  diagnosis: 'Diagnósticos registrados', plan: 'Conduta registrada', followup: 'Plano de acompanhamento'
} as const;
export type FieldKey = keyof typeof fieldLabels;
export const fieldKeys = Object.keys(fieldLabels) as FieldKey[];
export const sourceSchema = z.object({ segmentId: z.string().max(100), text: z.string().max(2000), at: z.string().datetime(), corrected: z.boolean().optional(), speaker: z.enum(["Paciente","Médico","Não identificado"]).optional() }).strict();
export const proposalSchema = z.object({ id: z.string().max(100), value: z.string().max(8000), source: sourceSchema, uncertain: z.boolean(), kind: z.enum(['statement','correction','contradiction']) }).strict();
export const fieldSchema = z.object({
  id: z.string().max(100), value: z.string().max(8000), origin: z.enum(['manual','simulation','transcription','empty']),
  source: sourceSchema.nullable(), reviewed: z.boolean(), uncertain: z.boolean(), manual: z.boolean(), version: z.number().int().positive(),
  history: z.array(z.object({ value: z.string().max(8000), origin: z.string().max(30), at: z.string().datetime() }).strict()).max(100),
  proposals: z.array(proposalSchema).max(20)
}).strict();
export type ClinicalField = z.infer<typeof fieldSchema>;
export type Proposal = z.infer<typeof proposalSchema>;
export type Fields = Record<FieldKey, ClinicalField>;
export const fieldsSchema = z.object(Object.fromEntries(fieldKeys.map(k => [k, fieldSchema])) as Record<FieldKey, typeof fieldSchema>).strict();
export const vitalsSchema = z.object({
  systolic: z.number().min(30).max(300).nullable(), diastolic: z.number().min(10).max(200).nullable(),
  pulse: z.number().min(20).max(250).nullable(), temperature: z.number().min(25).max(45).nullable(),
  oxygen: z.number().min(0).max(100).nullable(), weight: z.number().min(0.3).max(500).nullable(), height: z.number().min(20).max(250).nullable()
}).strict().refine(v => v.systolic === null || v.diastolic === null || v.systolic > v.diastolic, {message:'A pressão sistólica deve ser maior que a diastólica.'});
export const emptyVitals: Vitals = {systolic:null,diastolic:null,pulse:null,temperature:null,oxygen:null,weight:null,height:null};
export type Vitals = z.infer<typeof vitalsSchema>;
export const modalities = ['Consulta ambulatorial','Retorno','Urgência','Visita domiciliar','Teleconsulta experimental'] as const;
export const updateSchema = z.object({ version: z.number().int().positive(), fields: fieldsSchema, vitals: vitalsSchema, informed: z.boolean(), status: z.enum(['in_progress','review','finalized']) }).strict();
export type { Patient } from './patients';
export type Consultation = {id:string;patientId:string;modality:typeof modalities[number];status:'in_progress'|'review'|'finalized';fields:Fields;vitals:Vitals;informed:boolean;version:number;createdAt:string;updatedAt:string};
export type Segment = {id:string;speaker:'Paciente'|'Médico'|'Não identificado';text:string;at:string;elapsed:number};
export function emptyFields(): Fields { return Object.fromEntries(fieldKeys.map(k => [k,{id:k,value:'',origin:'empty',source:null,reviewed:false,uncertain:false,manual:false,version:1,history:[],proposals:[]}])) as unknown as Fields; }
export function age(birthDate:string, now = new Date()):number { const d = new Date(birthDate+'T12:00:00'); return now.getFullYear()-d.getFullYear()-Number(now.getMonth()<d.getMonth() || (now.getMonth()===d.getMonth() && now.getDate()<d.getDate())); }
function previous(f:ClinicalField) { return f.value ? [...f.history,{value:f.value,origin:f.origin,at:new Date().toISOString()}].slice(-100) : f.history; }
export function editField(f:ClinicalField, value:string):ClinicalField { return {...f,value,manual:true,origin:'manual',reviewed:false,uncertain:false,version:f.version+1,history:previous(f)}; }
export type Candidate = {origin?:'simulation'|'transcription';key:FieldKey;value:string;source:z.infer<typeof sourceSchema>;uncertain:boolean;kind:'statement'|'correction'};
export function applyCandidates(fields:Fields, candidates:Candidate[]):Fields {
 const next = JSON.parse(JSON.stringify(fields)) as Fields;
 for(const c of candidates) {
   const f = next[c.key];
   if(f.value===c.value || f.proposals.some(p=>p.source.segmentId===c.source.segmentId && p.value===c.value)) continue;
   if(f.manual || (f.value && c.kind!=='correction')) {
     f.proposals = [...f.proposals.filter(p=>p.id!==c.source.segmentId+'-'+c.key),{id:c.source.segmentId+'-'+c.key,value:c.value,source:c.source,uncertain:c.uncertain,kind:f.manual?c.kind:'contradiction' as const}].slice(-20);
     f.reviewed=false;
   } else next[c.key] = {...f,value:c.value,origin:c.origin||'simulation',source:c.source,reviewed:false,uncertain:c.uncertain,version:f.version+1,history:previous(f)};
 }
 return fieldsSchema.parse(next);
}
export function resolveProposal(f:ClinicalField, id:string, accept:boolean):ClinicalField {
 const p = f.proposals.find(x=>x.id===id); if(!p) return f;
 return {...f,...(accept?{value:p.value,source:p.source,origin:'manual' as const,manual:true,uncertain:p.uncertain,history:previous(f)}:{}),proposals:f.proposals.filter(x=>x.id!==id),reviewed:false,version:f.version+1};
}
export function reviewIssues(c:Pick<Consultation,'fields'|'vitals'>):string[] {
 const issues:string[]=[];
 if(!c.fields.chief.value.trim()) issues.push('Registrar a queixa principal.');
 for(const key of fieldKeys) {const f=c.fields[key]; if(f.proposals.length) issues.push(fieldLabels[key]+': resolver propostas.'); if(f.value.trim()&&!f.reviewed) issues.push(fieldLabels[key]+': conferir o conteúdo.');}
 return issues;
}