import {z} from 'zod';
import {types,issue,type Input} from './layout';

const line=(n=120)=>z.string().max(n).regex(/^[^\u0000-\u001f\u007f]*$/);
const required=(n=120)=>line(n).refine(s=>!!s.trim());
const uf=z.enum(['AC','AL','AM','AP','BA','CE','DF','ES','GO','MA','MG','MS','MT','PA','PB','PE','PI','PR','RJ','RN','RO','RR','RS','SC','SE','SP','TO']);
const doctor=z.strictObject({
  name:required(100).refine(s=>s.trim().split(/\s+/).length>=2),
  crm:z.string().regex(/^[1-9]\d{0,7}$/),uf,rqe:z.string().regex(/^\d{0,12}$/),specialty:line(65),
  contact:required(32).refine(s=>/^\d{10,13}$/.test(s.replace(/\D/g,''))),address:required(100),authorized:z.literal(true)
}).refine(p=>!p.specialty||!!p.rqe);
const facility=z.strictObject({
  name:required(70),address:required(100),city:required(45),uf,zip:z.string().regex(/^\d{5}-?\d{3}$/),
  phone:line(30),cnes:z.string().regex(/^(\d{7})?$/),cnpj:z.string().regex(/^([A-Z0-9]{12}\d{2})?$/),
  registration:line(32),logo:z.string().max(420000).regex(/^(?:data:image\/png;base64,[A-Za-z0-9+/]+=*)?$/),
  authorized:z.literal(true)
});
export const profileSchema=z.strictObject({
  doctor,facilities:z.array(facility).max(8),defaultFacility:z.number().int().min(-1)
}).refine(p=>p.defaultFacility<p.facilities.length&&p.facilities.reduce((n,f)=>n+f.logo.length,0)<580000);
export type Profile=z.infer<typeof profileSchema>;
export const draftSchema=z.strictObject({
  kind:z.enum(types),date:line(10),patient:line(),address:line(180),identifier:line(24),
  age:line(20),sex:line(20),passport:z.boolean(),free:z.boolean(),body:z.string().max(6000),half:z.boolean(),
  drugs:z.array(z.strictObject({name:line(160),strength:line(60),form:line(60),amount:line(90),instructions:z.string().max(600),
    route:line(60),duration:line(60)})).min(1).max(20),
  days:line(3),start:line(10),consent:z.boolean(),cid:line(12),report:z.string().max(12000)
});
export const documentSchema=z.strictObject({draft:draftSchema,facility:z.number().int().min(-1).max(7),patientId:z.uuid()});
export type Entry=z.infer<typeof documentSchema>;
export type RecordItem=Entry & {id:string;revision:number;state:'draft'|'final'|'cancelled';created:string};
export type Account={uid:string;email:string;state:'pending'|'verified'|'revoked';revision:number;reviewer:number;profile:Profile|null;approvedUntil:number};
export type Session={me:Account;initial?:Pick<Profile['doctor'],'name'|'crm'|'uf'>;admin:boolean;clinical:boolean;users:Account[];records:RecordItem[];
  audit:{item:string;event:string;at:string;actor:string;subject:string}[]};
export function validCpf(input:string){
  const n=input.replace(/[.-]/g,'');
  if(!/^\d{11}$/.test(n)||/^(\d)\1{10}$/.test(n))return false;
  for(const j of [9,10]){
    let sum=0;
    for(let i=0;i<j;i++)sum+=Number(n[i])*(j+1-i);
    if((sum*10%11)%10!==Number(n[j]))return false;
  }
  return true;
}
export function review(d:Input){
  const missing=issue(d);
  if(missing)return missing;
  if(!z.iso.date().safeParse(d.date).success||(d.kind===types[2]&&!z.iso.date().safeParse(d.start).success))return 'Confira as datas.';
  if(d.patient.trim().split(/\s+/).length<2)return 'Informe nome e sobrenome do paciente.';
  if(d.passport?!/^[a-z0-9]{5,20}$/i.test(d.identifier):!validCpf(d.identifier))return 'Confira o CPF ou o passaporte do paciente.';
  if(d.cid&&(!d.consent||d.kind!==types[2]))return 'Confirme a autorização para informar CID.';
  if(d.free&&d.kind!==types[0]||d.half&&d.kind!==types[0])return 'Este modelo exige A4 completo e formato estruturado.';
  if(d.kind===types[4]&&(!/^\d{1,3} (anos?|meses|mês|dias?)$/i.test(d.age)||!['Feminino','Masculino'].includes(d.sex)))return 'Confira idade e sexo. Exemplo de idade: 32 anos.';
  if(d.kind===types[1]||d.kind===types[4]){
    if(d.drugs.some(m=>!m.strength?.trim()||!m.form?.trim()||!m.route?.trim()||!m.duration?.trim()||!/[1-9]/.test(m.amount)))
      return 'Informe concentração, apresentação, quantidade em números, via e duração de cada item.';
    if(d.kind===types[1]&&d.drugs.some(m=>!/[a-zá-ú]{2}/i.test(m.amount)))return 'Inclua também a quantidade por extenso.';
  }
  return '';
}
