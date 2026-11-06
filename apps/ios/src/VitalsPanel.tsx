import {useState} from 'react';
import {View} from 'react-native';
import {type Vitals} from '../../../packages/clinical-core';
import {vitalKeys,vitalLabels,parseVitalInput,vitalSummary} from '../../../packages/clinical-core/mobile-vitals';
import {Button,Copy,Entry,Sheet,Notice} from './components';
export function VitalsSummary({value}:{value:Vitals}){const lines=vitalSummary(value);return<View style={{gap:5,marginVertical:12}}><Copy bold>Aferições registradas</Copy>{lines.length?lines.map(line=><Copy key={line}>{line}</Copy>):<Copy muted>Nenhuma aferição informada.</Copy>}</View>;}
export function VitalsPanel({value,locked,onApply}:{value:Vitals;locked:boolean;onApply:(v:Vitals)=>void}){
 const[open,setOpen]=useState(false),[dirty,setDirty]=useState(false),[error,setError]=useState('');
 const[draft,setDraft]=useState<Record<keyof Vitals,string>>({} as Record<keyof Vitals,string>);
 function begin(){setDraft(Object.fromEntries(vitalKeys.map(k=>[k,value[k]===null?'':String(value[k]).replace('.',',')])) as Record<keyof Vitals,string>);setError('');setDirty(false);setOpen(true);}
 return<View style={{marginVertical:15}}><VitalsSummary value={value}/>{!locked&&<Button label="Registrar aferições" onPress={begin}/>}{open&&<Sheet title="Aferições da consulta" onClose={()=>{if(dirty)setError('Aplique as aferições ou descarte as alterações antes de fechar.');else setOpen(false);}}><Copy muted>Campos vazios permanecem não informados. Valores são registrados manualmente, nas unidades indicadas.</Copy><View style={{height:15}}/>{vitalKeys.map(k=><Entry key={k} label={vitalLabels[k]} value={draft[k]} onChange={text=>{setDraft(d=>({...d,[k]:text}));setDirty(true);}}/>)}{error&&<Notice error message={error}/>}<Button label="Aplicar aferições" primary onPress={()=>{try{onApply(parseVitalInput(draft));setOpen(false);setDirty(false);}catch(e){setError((e as Error).message);}}}/><View style={{height:10}}/><Button label="Descartar alterações de aferições" onPress={()=>{setOpen(false);setDirty(false);}}/></Sheet>}</View>;
}