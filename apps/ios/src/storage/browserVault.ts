import {demoMobileVault,mobileVaultSchema,validateMobileTransition,VaultConflict,type MobileRepository,type MobileVault} from '../../../../packages/clinical-core/mobile';

const DB='doceasy-pwa-v1',STORE='vault',SLOT='clinical';
const encoder=new TextEncoder();
type Envelope={version:1;revision:number;salt:Uint8Array<ArrayBuffer>;iv:Uint8Array<ArrayBuffer>;cipher:ArrayBuffer};
async function database():Promise<IDBDatabase>{
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open(DB,1);
  request.onupgradeneeded=()=>request.result.createObjectStore(STORE);
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(new Error('Armazenamento indisponível. Abra fora do modo privado; nenhum dado foi apagado.'));
  request.onblocked=()=>reject(new Error('Feche outras abas do DocEasy e tente novamente.'));
 });
}
async function readEnvelope():Promise<Envelope|undefined>{
 const db=await database();
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction(STORE,'readonly'),request=tx.objectStore(STORE).get(SLOT);
  tx.oncomplete=()=>resolve(request.result);
  tx.onerror=()=>reject(tx.error);
  tx.onabort=()=>reject(tx.error);
 });}finally{db.close();}
}
async function compareAndWrite(previous:Envelope|undefined,next:Envelope){
 const db=await database();
 try{return await new Promise<boolean>((resolve,reject)=>{
  const tx=db.transaction(STORE,'readwrite'),store=tx.objectStore(STORE),request=store.get(SLOT);let conflict=false;
  request.onsuccess=()=>{
   const value=request.result as Envelope|undefined;
   const same=(!value&&!previous)||(value&&previous&&value.revision===previous.revision&&
    new Uint8Array(value.cipher).toString()===new Uint8Array(previous.cipher).toString());
   if(!same){conflict=true;tx.abort();return;}store.put(next,SLOT);
  };
  tx.oncomplete=()=>resolve(true);
  tx.onabort=()=>conflict?resolve(false):reject(new Error('Não foi possível salvar. Mantenha esta tela aberta e libere espaço no aparelho.'));
  tx.onerror=()=>{};
 });}finally{db.close();}
}
async function derive(password:string,salt:Uint8Array<ArrayBuffer>){
 const material=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
const aad=(revision:number)=>encoder.encode('DocEasy PWA v1:'+revision);
async function decode(value:Envelope,key:CryptoKey):Promise<MobileVault>{
 if(value.version!==1)throw new Error('Versão de cofre incompatível. Nenhum dado foi modificado.');
 const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:value.iv,additionalData:aad(value.revision)},key,value.cipher);
 const parsed=mobileVaultSchema.parse(JSON.parse(new TextDecoder().decode(plain)));
 if(parsed.revision!==value.revision)throw new Error('Integridade do cofre inválida.');
 return parsed;
}
export async function hasBrowserVault(){return !!await readEnvelope();}
export async function openEncryptedBrowserVault(password:string,requestPassword:()=>Promise<string|null>):Promise<MobileRepository>{
 if(!globalThis.isSecureContext||!crypto.subtle)throw new Error('Abra o DocEasy em HTTPS para usar o cofre.');
 const existing=await readEnvelope();
 if(!existing&&password.length<12)throw new Error('Use uma senha com pelo menos 12 caracteres.');
 const salt=existing?.salt||crypto.getRandomValues(new Uint8Array(16)),key=await derive(password,salt);
 try{if(existing)await decode(existing,key);}catch{throw new Error('Senha incorreta ou cofre danificado. Nenhum dado foi alterado.');}
 const repository:MobileRepository={
  persistent:true,description:'Cofre de teste neste navegador • criptografado com sua senha; sem recuperação automática',
  async read(){const value=await readEnvelope();return value?decode(value,key):undefined;},
  async write(input,expected){
   const before=await readEnvelope(),previous=before?await decode(before,key):undefined;
   if((previous?.revision||0)!==expected)throw new VaultConflict(previous!);
   const next=mobileVaultSchema.parse({...input,revision:expected+1});
   validateMobileTransition(previous,next);
   const iv=crypto.getRandomValues(new Uint8Array(12));
   const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(next.revision)},key,encoder.encode(JSON.stringify(next)));
   if(!await compareAndWrite(before,{version:1,revision:next.revision,salt,iv,cipher})){
    throw new VaultConflict((await repository.read())!);
   }
   return next;
  },
  async unlock(){
   const attempt=await requestPassword();if(attempt===null)return false;
   try{const value=await readEnvelope();if(!value)return false;await decode(value,await derive(attempt,value.salt));return true;}catch{return false;}
  }
 };
 if(!existing)await repository.write(demoMobileVault(),0);
 return repository;
}