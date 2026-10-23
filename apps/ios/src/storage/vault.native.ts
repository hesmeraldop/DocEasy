import * as SQLite from 'expo-sqlite';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import * as LocalAuthentication from 'expo-local-authentication';
import {Directory,File,Paths} from 'expo-file-system';
import {nativeSpeech} from '../speech/port.native';
import {MemoryMobileRepository,mobileVaultSchema,validateMobileTransition,VaultConflict,type MobileRepository,type MobileVault} from '../../../../packages/clinical-core/mobile';
const keyName='doceasy-vault-v1';
async function unlock(){const result=await LocalAuthentication.authenticateAsync({promptMessage:'Desbloquear DocEasy',cancelLabel:'Cancelar',disableDeviceFallback:false});return result.success;}
export async function openMobileVault():Promise<MobileRepository>{
 if(!nativeSpeech)return new MemoryMobileRepository();
 if(!await unlock())throw new Error('Desbloqueio não concluído. O cofre permanece fechado.');
 const directory=new Directory(Paths.document,'doceasy-vault');
 if(!directory.exists)directory.create({intermediates:true});
 await nativeSpeech.protectVault(directory.uri);
 const file=new File(directory,'clinical.db');const existed=file.exists;
 let key=await SecureStore.getItemAsync(keyName);
 if(!key&&existed)throw new Error('O banco existe, mas sua chave não está disponível. Nenhum dado foi recriado ou apagado.');
 if(!key){key=Array.from(await Crypto.getRandomBytesAsync(32),b=>b.toString(16).padStart(2,'0')).join('');await SecureStore.setItemAsync(keyName,key,{keychainAccessible:SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY});}
 if(!/^[a-f0-9]{64}$/.test(key))throw new Error('Chave do cofre inválida.');
 const database=await SQLite.openDatabaseAsync('clinical.db',{},directory.uri);
 try{
  const cipher=await database.getFirstAsync<Record<string,string>>('PRAGMA cipher_version');
  if(!cipher||!Object.values(cipher).some(Boolean))throw new Error('SQLCipher ausente nesta build. Nenhum conteúdo clínico será gravado em banco sem criptografia.');
  await database.execAsync(`PRAGMA key = "x'${key}'";`);
  await database.getFirstAsync('SELECT count(*) FROM sqlite_master');
  await database.execAsync('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS mobile_vault(slot INTEGER PRIMARY KEY CHECK(slot=1), revision INTEGER NOT NULL, payload TEXT NOT NULL); CREATE TABLE IF NOT EXISTS mobile_versions(revision INTEGER PRIMARY KEY,payload TEXT NOT NULL,at TEXT NOT NULL);');
  await nativeSpeech.protectVault(file.uri);
 }catch(error){await database.closeAsync();throw error;}
 return{
  persistent:true,description:'Cofre local • SQLCipher e chave no Keychain',unlock,
  async read(){const row=await database.getFirstAsync<{payload:string}>('SELECT payload FROM mobile_vault WHERE slot=1');return row?mobileVaultSchema.parse(JSON.parse(row.payload)):undefined;},
  async write(input:MobileVault,expected:number){let value:MobileVault|undefined;await database.withExclusiveTransactionAsync(async tx=>{const current=await tx.getFirstAsync<{revision:number;payload:string}>('SELECT revision,payload FROM mobile_vault WHERE slot=1');if((current?.revision||0)!==expected)throw new VaultConflict(mobileVaultSchema.parse(JSON.parse(current!.payload)));value=mobileVaultSchema.parse({...input,revision:expected+1});validateMobileTransition(current?mobileVaultSchema.parse(JSON.parse(current.payload)):undefined,value);const payload=JSON.stringify(value);await tx.runAsync('INSERT INTO mobile_vault(slot,revision,payload) VALUES(1,?,?) ON CONFLICT(slot) DO UPDATE SET revision=excluded.revision,payload=excluded.payload',value.revision,payload);await tx.runAsync('INSERT INTO mobile_versions VALUES(?,?,?)',value.revision,payload,new Date().toISOString());});return value!;}
 };
}