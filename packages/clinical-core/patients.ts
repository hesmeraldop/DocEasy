import { z } from 'zod';
export function normalizeSearch(value:string):string { return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').replace(/\s+/g,' ').trim(); }
export function validCPF(value:string):boolean {
 const digits=value.replace(/\D/g,'');if(!/^\d{11}$/.test(digits)||/^(\d)\1{10}$/.test(digits))return false;
 for(let length=9;length<=10;length++){let sum=0;for(let i=0;i<length;i++)sum+=Number(digits[i])*(length+1-i);const check=(sum*10)%11; if(Number(digits[length])!==(check===10?0:check))return false;}return true;
}
export function todayBrazil():string {const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Fortaleza',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());return ['year','month','day'].map(k=>parts.find(p=>p.type===k)!.value).join('-');}
const text=(max:number)=>z.string().trim().max(max);
const phone=text(30).refine(v=>!v||/^[+\d\s().-]+$/.test(v)&&v.replace(/\D/g,'').length>=10&&v.replace(/\D/g,'').length<=15,'Informe telefone com DDD (10 a 15 dígitos).');
export const patientInputSchema=z.object({
 name:text(160).min(3,'Informe o nome completo.'),socialName:text(160),
 birthDate:z.string().regex(/^\d{4}-\d{2}-\d{2}$/,'Informe uma data válida.').refine(v=>{const d=new Date(v+'T00:00:00Z');return !isNaN(d.getTime())&&d.toISOString().slice(0,10)===v&&v>='1900-01-01'&&v<=todayBrazil();},'Nascimento deve ser uma data existente entre 1900 e hoje.'),
 sex:z.enum(['Feminino','Masculino','Intersexo','Não informado']),
 cpf:text(20).refine(v=>!v||/^[\d.\s-]+$/.test(v)&&validCPF(v),'CPF inválido. Deixe vazio se não informado.').transform(v=>v.replace(/\D/g,'')),
 phone,email:text(180).refine(v=>!v||z.email().safeParse(v).success,'E-mail inválido.'),
 address:text(500),emergencyName:text(160),emergencyPhone:phone,legalGuardian:text(240),notes:text(2000)
}).strict();
export type PatientInput=z.infer<typeof patientInputSchema>;
export type Patient=PatientInput&{id:string;initials:string;color:string;version:number;createdAt:string;updatedAt:string};
export const emptyPatient:PatientInput={name:'',socialName:'',birthDate:'',sex:'Não informado',cpf:'',phone:'',email:'',address:'',emergencyName:'',emergencyPhone:'',legalGuardian:'',notes:''};
export function patientInput(p:Patient):PatientInput{return Object.fromEntries(Object.keys(emptyPatient).map(k=>[k,p[k as keyof PatientInput]])) as PatientInput;}
export function normalizePatient(legacy:Partial<Patient>&{id:string;name:string;birthDate:string}):Patient {
 const now=new Date().toISOString();const input={...emptyPatient,...legacy};
 return {...input,sex:input.sex||'Não informado',initials:input.name.split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase(),color:legacy.color||'sage',version:legacy.version||1,createdAt:legacy.createdAt||now,updatedAt:legacy.updatedAt||now};
}
export function matchesPatient(p:Patient,query:string):boolean {const q=normalizeSearch(query);const text=normalizeSearch([p.name,p.socialName,p.id,p.cpf,p.phone].join(' '));return text.includes(q)||!!q.replace(/\D/g,'')&&/^[-.\d\s()]+$/.test(q)&&[p.cpf,p.phone.replace(/\D/g,'')].some(v=>v.includes(q.replace(/\D/g,'')));}