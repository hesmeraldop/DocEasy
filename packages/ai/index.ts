import { type Candidate, type Segment } from '../clinical-core/index';
export interface AnamnesisProvider { readonly id:string; extract(segment:Segment):Promise<Candidate[]>; }
export interface TranscriptionProvider { readonly id:string; start(onSegment:(s:Segment)=>void):Promise<void>; pause():void; resume():void; stop():void; }
// Intentionally conservative. Quotes are copied; no diagnosis or recommendation is inferred.
// Demonstration rules only, not a general clinical NLP engine.
export function extractQuotedFacts(segment:Segment):Candidate[] {
 if(segment.speaker!=='Paciente') return [];
 const text=segment.text.trim(); if(!text) return [];
 const source={segmentId:segment.id,text,at:segment.at};
 const uncertain=/acho|talvez|não tenho certeza|não sei/i.test(text);
 const kind=/corrigindo|na verdade|me enganei/i.test(text)?'correction' as const:'statement' as const;
 const base={value:text,source,uncertain,kind}; const result:Candidate[]=[];
 if(/dor de cabeça/i.test(text)) result.push({key:'chief',...base});
 if(/começou|começaram|há \d+ dias|há três dias/i.test(text)) result.push({key:'hpi',...base});
 if(/\bfebre\b/i.test(text)) result.push({key:'systems',...base});
 if(/alergia|alérgic[oa]/i.test(text)) result.push({key:'allergies',...base});
 if(/\btomo\b|\buso\b/i.test(text)) result.push({key:'medications',...base});
 return result;
}
export const simulatedProvider:AnamnesisProvider={id:'simulador-local',async extract(s){return extractQuotedFacts(s);}};
export const scenario:{speaker:Segment['speaker'];text:string}[]=[
 {speaker:'Médico',text:'O que trouxe você à consulta hoje?'},
 {speaker:'Paciente',text:'Estou com dor de cabeça na região da testa.'},
 {speaker:'Médico',text:'Quando começou? Percebeu outros sintomas?'},
 {speaker:'Paciente',text:'Começou há três dias, no final da tarde.'},
 {speaker:'Paciente',text:'Não tive febre. Não tenho certeza se a luz piora a dor.'},
 {speaker:'Médico',text:'Usa algum medicamento ou tem alguma alergia conhecida?'},
 {speaker:'Paciente',text:'Tomo losartana 50 mg uma vez ao dia.'},
 {speaker:'Paciente',text:'Acho que tenho alergia a penicilina.'},
 {speaker:'Paciente',text:'Corrigindo: tenho alergia a dipirona, com manchas na pele. Não à penicilina.'},
 {speaker:'Médico',text:'Vou registrar as informações e fazer o exame físico.'}
];