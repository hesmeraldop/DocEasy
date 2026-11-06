import {describe,it,expect} from 'vitest';
import {parseVitalInput,vitalKeys,vitalSummary} from '../packages/clinical-core/mobile-vitals';
import {emptyVitals,type Vitals} from '../packages/clinical-core';
const blank=()=>Object.fromEntries(vitalKeys.map(k=>[k,''])) as Record<keyof Vitals,string>;
describe('Aferições móveis',()=>{
 it('preserva valores ausentes como null',()=>expect(parseVitalInput(blank())).toEqual(emptyVitals));
 it('aceita vírgula decimal e unidades explícitas',()=>{const v=parseVitalInput({...blank(),temperature:'36,5',weight:'72.4',systolic:'120',diastolic:'80'});expect(v.temperature).toBe(36.5);expect(v.weight).toBe(72.4);expect(vitalSummary(v)).toContain('Temperatura (°C): 36,5');});
 it('recusa números ambíguos e valores fora do contrato',()=>{for(const text of ['abc','1e2','98%','-1','1,2,3','101'])expect(()=>parseVitalInput({...blank(),oxygen:text})).toThrow();});
 it('valida a relação entre as pressões',()=>expect(()=>parseVitalInput({...blank(),systolic:'80',diastolic:'120'})).toThrow());
});
import {appendMobileAddendum,demoMobileVault,mobileVaultSchema,MemoryMobileRepository,cloneClinical} from '../packages/clinical-core/mobile';
const item=()=>({id:'a-1',recordId:'mobile-demo',author:'Profissional fictício',reason:'Correção de registro',text:'Complemento fictício conferido.',createdAt:new Date().toISOString()});
describe('Complementos móveis imutáveis',()=>{
 it('abre cofres anteriores sem lista de complementos',()=>{const {addenda,...legacy}=demoMobileVault();expect(mobileVaultSchema.parse(legacy).addenda).toEqual([]);});
 it('rejeita complemento de rascunho ou consulta inexistente',()=>{expect(()=>appendMobileAddendum(demoMobileVault(),item())).toThrow();expect(()=>appendMobileAddendum(demoMobileVault(),{...item(),recordId:'missing'})).toThrow();});
 it('acrescenta sem alterar o registro e é idempotente',()=>{const v=demoMobileVault();v.records[0].status='finalized';const original=cloneClinical(v.records[0]),a=item(),next=appendMobileAddendum(v,a);expect(next.records[0]).toEqual(original);expect(appendMobileAddendum(next,a).addenda).toHaveLength(1);});
 it('preserva complemento no repositório e recusa edição ou exclusão',async()=>{const repo=new MemoryMobileRepository(),v=demoMobileVault();v.records[0].status='finalized';const saved=await repo.write(appendMobileAddendum(v,item()),0);for(const modified of [[],[{...saved.addenda[0],text:'Troca indevida'}]])await expect(repo.write({...saved,addenda:modified},1)).rejects.toThrow('imutáveis');expect((await repo.read())!.addenda).toEqual(saved.addenda);});
 it('recusa identificação incompleta, duplicidade e conteúdo de áudio',()=>{const v=demoMobileVault();v.records[0].status='finalized';for(const patch of [{author:' '},{reason:''},{text:''},{audio:'base64'}])expect(()=>appendMobileAddendum(v,{...item(),...patch})).toThrow();const a=item();expect(mobileVaultSchema.safeParse({...v,addenda:[a,a]}).success).toBe(false);});
});