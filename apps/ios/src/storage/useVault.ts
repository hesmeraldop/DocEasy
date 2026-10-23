import {useCallback,useEffect,useRef,useState} from 'react';
import {demoMobileVault,cloneClinical,VaultConflict,type MobileVault,type MobileRepository} from '../../../../packages/clinical-core/mobile';
import {openMobileVault} from './vault';
export function useVault(){
 const [data,setData]=useState<MobileVault|null>(null),[description,setDescription]=useState('Preparando ambiente…'),[persistent,setPersistent]=useState(false),[error,setError]=useState(''),[status,setStatus]=useState<'loading'|'pending'|'saving'|'saved'|'error'>('loading');
 const repo=useRef<MobileRepository|null>(null),current=useRef<MobileVault|null>(null),revision=useRef(0),busy=useRef(false),sequence=useRef(0),lastSaved=useRef(-1),blocked=useRef(false);
 const initialise=useCallback(async()=>{setError('');setStatus('loading');try{const repository=await openMobileVault();const existing=await repository.read();repo.current=repository;revision.current=existing?.revision||0;const value=existing||demoMobileVault();current.current=value;setData(value);setPersistent(repository.persistent);setDescription(repository.description);setStatus(existing?'saved':'pending');sequence.current++;}catch(e){setError((e as Error).message||'Cofre indisponível. Nenhum dado foi apagado.');setStatus('error');}},[]);
 useEffect(()=>{void initialise();},[initialise]);
 function mutate(fn:(v:MobileVault)=>MobileVault){if(!current.current)return;const value=fn(cloneClinical(current.current));current.current=value;sequence.current++;setData(value);setStatus('pending');}
 const save=useCallback(async()=>{if(!repo.current||!current.current||busy.current||blocked.current)return false;busy.current=true;setStatus('saving');setError('');const token=sequence.current;const value=cloneClinical(current.current);
  try{const result=await repo.current.write(value,revision.current);revision.current=result.revision;lastSaved.current=token;if(current.current){current.current={...current.current,revision:result.revision};setData(current.current);}setStatus(sequence.current===token?'saved':'pending');return true;}catch(e){setError((e as Error).message||'Não foi possível salvar. Mantenha o aplicativo aberto.');setStatus('error');if(e instanceof VaultConflict)blocked.current=true;return false;}finally{busy.current=false;}
 },[]);
 useEffect(()=>{if(!data||status!=='pending')return;const timer=setTimeout(()=>void save(),1000);return()=>clearTimeout(timer);},[data,status,save]);
 useEffect(()=>{if(typeof window==='undefined'||typeof window.addEventListener!=='function')return;const warn=(e:BeforeUnloadEvent)=>{if(sequence.current!==lastSaved.current||!repo.current?.persistent){e.preventDefault();e.returnValue='';}};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[]);
 return{data,current,mutate,save,persistent,description,error,status,retry:initialise,unlock:async()=>repo.current?repo.current.unlock():false};
}