import {z} from 'zod';

const required = z.string().trim().min(1).max(100);
export const professionalSchema = z.object({
  name: required, crm: required.max(20), uf: required.regex(/^[A-Z]{2}$/),
  rqe: z.string().trim().max(16), contact: required.max(65),
  address: required, authorized: z.literal(true)
}).strict();

export const facilitySchema = z.object({
  name: required.max(70), registration: required.max(24), address: required,
  city: required.max(45), uf: required.regex(/^[A-Z]{2}$/),
  zip: required.max(12), phone: z.string().trim().max(30), authorized: z.literal(true)
}).strict();

export const documentProfiles = z.object({
  professionals: z.array(professionalSchema).max(100),
  facilities: z.array(facilitySchema).max(100)
}).strict();
export type Profiles = z.infer<typeof documentProfiles>;
export const sampleProfiles: Profiles = {
  professionals: [{name:'Profissional de demonstração', crm:'00000', uf:'CE', rqe:'',
    contact:'teste@example.invalid', address:'Rua de Exemplo, 100, Centro, Missão Velha - CE', authorized:true}],
  facilities: [{name:'Hospital Geral de Missão Velha', registration:'CNES fictício',
    address:'Rua Coronel José Dantas, 2103 - Centro', city:'Missão Velha', uf:'CE',
    zip:'63200-000', phone:'', authorized:true}]
};
