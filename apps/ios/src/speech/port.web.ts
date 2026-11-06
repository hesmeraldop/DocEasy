import {SpeechFailure,type SpeechPort,type SpeechEvent} from '../../../../packages/ai/speech';
type BrowserResult={isFinal:boolean;[index:number]:{transcript:string}};
type BrowserRecognizer={lang:string;continuous:boolean;interimResults:boolean;maxAlternatives:number;onstart:(()=>void)|null;onend:(()=>void)|null;onerror:((e:{error:string})=>void)|null;onresult:((e:{resultIndex:number;results:{length:number;[index:number]:BrowserResult}})=>void)|null;start:()=>void;stop:()=>void;abort:()=>void};
type RecognitionConstructor=new()=>BrowserRecognizer;
export function createSpeechPort():SpeechPort{
 let active:{id:string;recognizer:BrowserRecognizer;done?:()=>void;cancelStart:()=>void}|null=null;const listeners=new Set<(e:SpeechEvent)=>void>();
 const emit=(event:SpeechEvent)=>listeners.forEach(fn=>fn(event));
 const ctor=()=>{if(typeof window==='undefined')return;const w=window as unknown as {SpeechRecognition?:RecognitionConstructor;webkitSpeechRecognition?:RecognitionConstructor};return w.SpeechRecognition||w.webkitSpeechRecognition;};
 return{
  async capabilities(locale){return{available:!!ctor()&&(typeof window==='undefined'||window.isSecureContext),onDevice:false,locale,platform:'web',reason:'Esta prévia requer HTTPS (ou localhost) e reconhecimento de fala disponível no navegador.'};},
  async permissions(){return true;},
  async start(o){
   if(o.mode==='local')throw new SpeechFailure('local_unavailable','O modo local exige uma compilação própria iOS.');
   if(!navigator.onLine)throw new SpeechFailure('network','O serviço de fala do navegador está indisponível sem conexão.');
   const C=ctor();if(!C||!window.isSecureContext)throw new SpeechFailure('unavailable','Abra em HTTPS ou localhost e use um navegador com reconhecimento de fala.');if(active)throw new SpeechFailure('busy','Captação já ativa.');
   const recognition=new C(),id=o.sessionId;recognition.lang=o.locale;recognition.continuous=true;recognition.interimResults=true;recognition.maxAlternatives=1;
   await new Promise<void>((resolve,reject)=>{
    let pending=true;let timeout:ReturnType<typeof setTimeout>;
    const settle=(failure?:SpeechFailure)=>{if(!pending)return;pending=false;clearTimeout(timeout);failure?reject(failure):resolve();};
    active={id,recognizer:recognition,cancelStart:()=>settle(new SpeechFailure('interrupted','Início cancelado.'))};
    recognition.onstart=()=>{if(active?.id===id){settle();emit({type:'state',sessionId:id,phase:'listening'});}};
    recognition.onresult=e=>{if(active?.id!==id)return;for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];emit({type:'result',sessionId:id,chunkId:id+'-'+i,text:r[0]?.transcript||'',isFinal:r.isFinal});}};
    recognition.onerror=e=>{if(active?.id!==id)return;const code=e.error==='not-allowed'||e.error==='service-not-allowed'?'permission':e.error==='network'?'network':e.error==='no-speech'?'no_speech':e.error==='audio-capture'?'audio_capture':'interrupted';settle(new SpeechFailure(code,'Não foi possível iniciar ou manter o reconhecimento.'));emit({type:'error',sessionId:id,code});};
    recognition.onend=()=>{if(active?.id!==id)return;const done=active.done;active=null;const beforeStart=pending;settle(new SpeechFailure('interrupted','Captação encerrada antes de iniciar.'));if(beforeStart)emit({type:'error',sessionId:id,code:'interrupted'});else emit({type:'state',sessionId:id,phase:'ended'});done?.();};
    timeout=setTimeout(()=>{if(active?.id!==id)return;settle(new SpeechFailure('permission','O navegador não confirmou a abertura do microfone.'));const current=active;active=null;try{current.recognizer.abort();}catch{}},15000);
    try{recognition.start();}catch{active=null;settle(new SpeechFailure('failed','Falha ao abrir o reconhecedor.'));}
   });
  },
  async stop(id){if(active?.id!==id)return;const current=active;await new Promise<void>((resolve,reject)=>{let finished=false;let timer:ReturnType<typeof setTimeout>;const finish=()=>{if(finished)return;finished=true;clearTimeout(timer);resolve();};current.done=finish;timer=setTimeout(()=>{if(active?.id===id){active=null;current.cancelStart();try{current.recognizer.abort();}catch{}}finish();},3000);try{current.recognizer.stop();}catch{if(active===current)active=null;current.cancelStart();try{current.recognizer.abort();}catch{}clearTimeout(timer);finished=true;reject(new SpeechFailure('interrupted','Falha ao encerrar o reconhecedor.'));}});},
  async abort(id){if(active?.id!==id)return;const current=active;active=null;current.cancelStart();try{current.recognizer.abort();}finally{current.done?.();}},
  subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn);}
 };
}