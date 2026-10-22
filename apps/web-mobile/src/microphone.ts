// Meter only: no recorder, audio file, logging, upload or persistent audio queue.
export class MicrophoneMeter {
 private stream?:MediaStream;private context?:AudioContext;private frame?:number;
 async start(onLevel:(n:number)=>void,onInterrupted:()=>void){
  if(!navigator.mediaDevices?.getUserMedia)throw new Error('Microfone indisponível. Use um navegador compatível em localhost ou HTTPS.');
  this.stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false});
  for(const track of this.stream.getTracks())track.addEventListener('ended',onInterrupted,{once:true});
  this.context=new AudioContext();await this.context.resume();
  const analyser=this.context.createAnalyser();analyser.fftSize=256;
  this.context.createMediaStreamSource(this.stream).connect(analyser);
  const values=new Uint8Array(analyser.fftSize);
  const tick=()=>{analyser.getByteTimeDomainData(values);const rms=Math.sqrt(values.reduce((s,x)=>s+((x-128)/128)**2,0)/values.length);onLevel(Math.min(100,Math.round(rms*350)));this.frame=requestAnimationFrame(tick);};tick();
 }
 async pause(){this.stream?.getAudioTracks().forEach(t=>{t.enabled=false;});await this.context?.suspend();}
 async resume(){this.stream?.getAudioTracks().forEach(t=>{t.enabled=true;});await this.context?.resume();}
 stop(){if(this.frame)cancelAnimationFrame(this.frame);this.stream?.getTracks().forEach(t=>t.stop());void this.context?.close().catch(()=>{});this.stream=undefined;this.context=undefined;}
}