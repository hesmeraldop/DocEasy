import {type SpeechEvent} from './speech';
export type MobileFragment={id:string;text:string;editedText?:string;isFinal:boolean;confirmedPartial:boolean;at:string;speaker:'Paciente'|'Médico'|'Não identificado';origin:'simulation'|'transcription';incorporated:boolean};
// A final recognition result is immutable; duplicate callbacks must not rerender the transcript.
export function mergeSpeechFragment(list:MobileFragment[],event:Extract<SpeechEvent,{type:'result'}>,at:string):MobileFragment[]{
 const old=list.find(f=>f.id===event.chunkId);
 if(old?.isFinal)return list;
 if(old&&old.text===event.text&&old.isFinal===event.isFinal)return list;
 const unchanged=old?.text===event.text;
 const fragment:MobileFragment={id:event.chunkId,text:event.text,isFinal:event.isFinal,confirmedPartial:!!old?.confirmedPartial&&!!unchanged,at:old?.at||at,speaker:old?.speaker||'Não identificado',origin:'transcription',incorporated:!!old?.incorporated&&!!unchanged,...(old?.editedText!==undefined?{editedText:old.editedText}:{})};
 return old?list.map(f=>f.id===fragment.id?fragment:f):[...list,fragment];
}