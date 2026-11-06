import {vitalsSchema,type Vitals} from './index';
export const vitalLabels:Record<keyof Vitals,string>={systolic:'Pressão sistólica (mmHg)',diastolic:'Pressão diastólica (mmHg)',pulse:'Pulso (bpm)',temperature:'Temperatura (°C)',oxygen:'Saturação (%)',weight:'Peso (kg)',height:'Altura (cm)'};
export const vitalKeys=Object.keys(vitalLabels) as (keyof Vitals)[];
export function parseVitalInput(input:Record<keyof Vitals,string>):Vitals{
 const values=Object.fromEntries(vitalKeys.map(key=>{const raw=input[key].trim();if(!raw)return[key,null];if(!/^\d+(?:[.,]\d+)?$/.test(raw))throw new Error(vitalLabels[key]+': informe apenas um número, na unidade indicada.');return[key,Number(raw.replace(',','.'))];}));
 const result=vitalsSchema.safeParse(values);if(!result.success)throw new Error('Confira os valores e unidades das aferições. '+result.error.issues.map(i=>i.path.length?vitalLabels[i.path[0] as keyof Vitals]:i.message).join('; '));return result.data;
}
export function vitalSummary(value:Vitals){return vitalKeys.filter(k=>value[k]!==null).map(k=>vitalLabels[k]+': '+String(value[k]).replace('.',','));}