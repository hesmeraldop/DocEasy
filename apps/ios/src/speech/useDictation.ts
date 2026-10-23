import {useEffect,useRef,useState} from 'react';
import {AppState} from 'react-native';
import * as Crypto from 'expo-crypto';
import {DictationSession,type SpeechCapabilities,type SpeechMode,type SpeechPhase,type SpeechEvent} from '../../../../packages/ai/speech';
import {scenario} from '../../../../packages/ai/index';
import {createSpeechPort} from './port';
export type MobileFragment={id:string;text:string;editedText?:string;isFinal:boolean;confirmedPartial:boolean;at:string;speaker:'Paciente'|'Médico'|'Não identificado';origin:'simulation'|'transcription';incorporated:boolean};
export function useDictation(){
 const [phase,setPhase]=useState<SpeechPhase>('idle'),[error,setError]=useState(''),[capabilities,setCapabilities]=useState<SpeechCapabilities|null>(null),[fragments,setFragments]=useState<Record<string,MobileFragment[]>>({}),[seconds,setSeconds]=useState(0);
 const engine=useRef<DictationSession|null>(null),record=useRef(''),simulation=useRef<ReturnType<typeof setInterval>|null>(null),simulationIndex=useRef(0);
 const phaseRef=useRef(phase);phaseRef.current=phase;
 function clearSimulation(){if(simulation.current)clearInterval(simulation.current);simulation.current=null;}
 useEffect(()=>{const port=createSpeechPort();engine.current=new DictationSession(port,{phase:setPhase,error:e=>setError(e.message),fragment:e=>receive(e)},()=>Crypto.randomUUID());void port.capabilities('pt-BR').then(setCapabilities).catch(()=>setCapabilities(null));const sub=AppState.addEventListener('change',state=>{if((state==='background'||state==='inactive'&&phaseRef.current==='listening')&&['starting','listening','stopping'].includes(phaseRef.current)){clearSimulation();void engine.current?.interrupt();setPhase('paused');setError('Captação interrompida ao sair do aplicativo. Confira os trechos e retome explicitamente.');}});return()=>{sub.remove();clearSimulation();engine.current?.dispose();};},[]);
 useEffect(()=>{if(phase!=='listening')return;const timer=setInterval(()=>setSeconds(n=>n+1),1000);return()=>clearInterval(timer);},[phase]);
 function receive(event:Extract<SpeechEvent,{type:'result'}>){const id=record.current;if(!id)return;setFragments(all=>{const list=all[id]||[],old=list.find(f=>f.id===event.chunkId);const fragment:MobileFragment={id:event.chunkId,text:event.text,isFinal:event.isFinal,confirmedPartial:old?.confirmedPartial||false,at:old?.at||new Date().toISOString(),speaker:old?.speaker||'Não identificado',origin:'transcription',incorporated:!!old?.incorporated&&old.text===event.text,...(old?.editedText!==undefined?{editedText:old.editedText}:{})};return{...all,[id]:old?list.map(f=>f.id===fragment.id?fragment:f):[...list,fragment]};});if(event.text.length>16000){void engine.current?.stop();setError('Limite de texto desta sessão atingido. Confira os trechos antes de retomar.');}}
 async function start(id:string,mode:SpeechMode|'simulation',consent:{informed:boolean;allowSystem:boolean}){if(['starting','listening','stopping'].includes(phaseRef.current))return;setError('');if(record.current!==id){simulationIndex.current=0;setSeconds(0);}record.current=id;
  if(mode==='simulation'){if(simulationIndex.current>=scenario.length)simulationIndex.current=0;setPhase('listening');simulation.current=setInterval(()=>{const index=simulationIndex.current++;if(index>=scenario.length){clearSimulation();setPhase('ended');return;}const line=scenario[index];const f:MobileFragment={id:Crypto.randomUUID(),text:line.text,isFinal:true,confirmedPartial:false,at:new Date().toISOString(),speaker:line.speaker,origin:'simulation',incorporated:false};setFragments(all=>({...all,[id]:[...(all[id]||[]),f]}));},2000);return;}
  try{await engine.current?.start(mode,consent);}catch{/* Error is exposed by the controller without logging the transcript. */}
 }
 async function stop(pause=false){if(simulation.current){clearSimulation();setPhase(pause?'paused':'ended');return;}await engine.current?.stop(pause);}
 function edit(recordId:string,id:string,patch:Partial<Pick<MobileFragment,'editedText'|'speaker'|'confirmedPartial'|'incorporated'>>){setFragments(all=>({...all,[recordId]:(all[recordId]||[]).map(f=>f.id===id?{...f,...patch}:f)}));}
 function discardFinalized(recordId:string){setFragments(all=>{const next={...all};delete next[recordId];return next;});}
 return{phase,error,capabilities,fragments,seconds,start,stop,edit,discardFinalized,busy:['starting','listening','stopping'].includes(phase),clearError:()=>setError('')};
}