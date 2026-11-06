export type SpeechMode='local'|'system';
export type SpeechPhase='idle'|'starting'|'listening'|'stopping'|'paused'|'ended'|'error';
export type SpeechCapabilities={available:boolean;onDevice:boolean;locale:string;platform:string;reason?:string};
export type SpeechEvent={type:'result';sessionId:string;chunkId:string;text:string;isFinal:boolean}|{type:'state';sessionId:string;phase:'listening'|'ended'|'interrupted'}|{type:'error';sessionId:string;code:string};
export interface SpeechPort{
 capabilities(locale:string):Promise<SpeechCapabilities>;
 permissions():Promise<boolean>;
 start(options:{sessionId:string;locale:string;mode:SpeechMode}):Promise<void>;
 stop(sessionId:string):Promise<void>;
 abort(sessionId:string):Promise<void>;
 subscribe(listener:(e:SpeechEvent)=>void):()=>void;
}
export class SpeechFailure extends Error{constructor(public code:string,message:string){super(message);}}
const messages:Record<string,string>={unavailable:'Reconhecimento de fala indisponível neste ambiente. A edição manual continua disponível.',local_unavailable:'Português local indisponível neste aparelho. Nenhuma troca automática para o serviço com rede foi feita.',permission:'Permissão de microfone ou reconhecimento de fala não concedida.',network:'O reconhecimento do sistema perdeu a conexão. Confira os trechos parciais.',interrupted:'A captação foi interrompida. Confira o texto já recebido e retome explicitamente quando desejar.',busy:'Já existe uma sessão de captação em andamento.',consent:'Registre o aviso verbal antes de iniciar a captação.',cloud_consent:'Confirme o uso do serviço do sistema, que pode processar áudio pela rede.',no_speech:'Nenhuma fala foi reconhecida. Confira o microfone e tente novamente.',audio_capture:'Não foi possível acessar a entrada de áudio. Confira o microfone selecionado.',failed:'O reconhecimento falhou. Nenhum arquivo de áudio foi criado pelo DocEasy.'};
export function speechMessage(code:string){return messages[code]||messages.failed;}
export class DictationSession{
 phase:SpeechPhase='idle';private active:string|null=null;private sequence=0;private cancelListener:()=>void;private disposed=false;
 constructor(private port:SpeechPort,private events:{phase:(s:SpeechPhase)=>void;fragment:(e:Extract<SpeechEvent,{type:'result'}>)=>void;error:(e:SpeechFailure)=>void},private uuid:()=>string){this.cancelListener=port.subscribe(e=>this.receive(e));}
 private set(s:SpeechPhase){this.phase=s;this.events.phase(s);}
 private fail(code:string){const e=new SpeechFailure(code,speechMessage(code));this.events.error(e);return e;}
 async start(mode:SpeechMode,consent:{informed:boolean;allowSystem:boolean}){
  if(this.disposed)throw this.fail('unavailable');if(['starting','listening','stopping'].includes(this.phase))throw this.fail('busy');
  if(!consent.informed)throw this.fail('consent');if(mode==='system'&&!consent.allowSystem)throw this.fail('cloud_consent');
  const token=++this.sequence,sessionId=this.uuid();this.active=sessionId;this.set('starting');
  const alive=()=>!this.disposed&&token===this.sequence&&this.active===sessionId;
  try{const cap=await this.port.capabilities('pt-BR');if(!alive())return;
   if(mode==='local'&&!cap.onDevice)throw new SpeechFailure('local_unavailable',speechMessage('local_unavailable'));
   if(!cap.available)throw new SpeechFailure('unavailable',cap.reason||speechMessage('unavailable'));
   if(!await this.port.permissions())throw new SpeechFailure('permission',speechMessage('permission'));if(!alive())return;
   await this.port.start({sessionId,locale:'pt-BR',mode});if(!alive()){await this.port.abort(sessionId);return;}if(this.phase==='starting')this.set('listening');
  }catch(error){if(!alive())return;this.active=null;this.sequence++;this.set('error');const e=error instanceof SpeechFailure?error:new SpeechFailure('failed',speechMessage('failed'));this.events.error(e);await this.port.abort(sessionId).catch(()=>{});throw e;}
 }
 async stop(pause=false){
  if(this.disposed||this.phase==='stopping')return;
  const id=this.active,token=this.sequence;
  if(!id){this.set(pause?'paused':'ended');return;}
  if(this.phase==='starting'){this.sequence++;this.active=null;this.set(pause?'paused':'ended');await this.port.abort(id).catch(()=>{});return;}
  this.set('stopping');
  try{await this.port.stop(id);}catch{
   if(token!==this.sequence||this.disposed)return;
   this.active=null;this.sequence++;this.set('error');this.events.error(new SpeechFailure('interrupted',speechMessage('interrupted')));await this.port.abort(id).catch(()=>{});return;
  }
  if(token!==this.sequence||this.disposed)return;
  this.active=null;this.sequence++;this.set(pause?'paused':'ended');
 }
 async interrupt(){const id=this.active;this.sequence++;this.active=null;if(!this.disposed){this.set('paused');this.events.error(new SpeechFailure('interrupted',speechMessage('interrupted')));}if(id)await this.port.abort(id).catch(()=>{});}
 private receive(e:SpeechEvent){if(this.disposed||e.sessionId!==this.active)return;if(e.type==='result'){if(!['starting','listening','stopping'].includes(this.phase))return;if(typeof e.text==='string'&&e.text.trim())this.events.fragment({...e,text:e.text.trim()});}
  else if(e.type==='error'){void this.port.abort(e.sessionId).catch(()=>{});this.active=null;this.sequence++;this.set('error');this.events.error(new SpeechFailure(e.code,speechMessage(e.code)));}
  else if(e.phase==='interrupted'){void this.port.abort(e.sessionId).catch(()=>{});this.active=null;this.sequence++;this.set('paused');this.events.error(new SpeechFailure('interrupted',speechMessage('interrupted')));}
  else if(e.phase==='ended'){if(this.phase!=='stopping'){this.active=null;this.sequence++;this.set('ended');}}
  else if(this.phase==='starting')this.set('listening');
 }
 dispose(){this.disposed=true;this.sequence++;const id=this.active;this.active=null;this.cancelListener();if(id)void this.port.abort(id).catch(()=>{});}
}