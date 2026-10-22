import { z } from 'zod';
import { type Consultation, type FieldKey, type ClinicalField } from './index';
import { type Patient } from './patients';
export const addendumSchema=z.object({id:z.string().uuid(),reason:z.string().trim().min(10,'Descreva o motivo com pelo menos 10 caracteres.').max(1000),text:z.string().trim().min(10,'Registre a retificação com pelo menos 10 caracteres.').max(8000)}).strict();
export type Addendum=z.infer<typeof addendumSchema>&{consultationId:string;createdAt:string;author:string};
export type ClinicalFact={field:FieldKey;data:ClinicalField;consultationId:string;at:string;hasAddenda:boolean};
export type PatientHistory={patient:Patient;consultations:Consultation[];addenda:Addendum[];facts:ClinicalFact[]};
export function longitudinalFacts(records:Consultation[],addenda:Addendum[]):ClinicalFact[]{
 const keys:FieldKey[]=['personal','surgical','family','allergies','medications','diagnosis'];
 return records.filter(r=>r.status==='finalized').flatMap(r=>keys.filter(k=>r.fields[k].reviewed&&r.fields[k].value.trim()&&!r.fields[k].proposals.length).map(field=>({field,data:r.fields[field],consultationId:r.id,at:r.updatedAt,hasAddenda:addenda.some(a=>a.consultationId===r.id)})));
}
export type ConflictSnapshot={id:string;candidate:Consultation;serverVersion:number;createdAt:string;state:'open'|'resolved'};
export type ConflictSummary={id:string;consultationId:string;patientId:string;baseVersion:number;serverVersion:number;createdAt:string;state:'open'|'resolved'};
export type ConflictDetail={snapshot:ConflictSnapshot;current:Consultation};