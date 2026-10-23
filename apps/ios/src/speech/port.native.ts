import {requireOptionalNativeModule} from 'expo-modules-core';
import {type SpeechPort,type SpeechEvent,type SpeechCapabilities} from '../../../../packages/ai/speech';
export type NativeSpeech={capabilities:(locale:string)=>Promise<SpeechCapabilities>;permissions:()=>Promise<boolean>;start:(id:string,locale:string,localOnly:boolean)=>Promise<void>;stop:(id:string)=>Promise<void>;abort:(id:string)=>Promise<void>;protectVault:(path:string)=>Promise<void>;addListener:(event:string,callback:(e:SpeechEvent)=>void)=>{remove:()=>void}};
export const nativeSpeech=requireOptionalNativeModule<NativeSpeech>('DocEasySpeech');
export function createSpeechPort():SpeechPort{return{
 async capabilities(locale){return nativeSpeech?nativeSpeech.capabilities(locale):{available:false,onDevice:false,locale,platform:'ios',reason:'O Expo Go não contém o módulo de ditado. Use uma development build do DocEasy para reconhecimento nativo.'};},
 async permissions(){return nativeSpeech?nativeSpeech.permissions():false;},
 async start(o){if(!nativeSpeech)throw new Error('Módulo nativo indisponível.');await nativeSpeech.start(o.sessionId,o.locale,o.mode==='local');},
 async stop(id){await nativeSpeech?.stop(id);},async abort(id){await nativeSpeech?.abort(id);},
 subscribe(listener){const sub=nativeSpeech?.addListener('speechEvent',listener);return()=>sub?.remove();}
};}