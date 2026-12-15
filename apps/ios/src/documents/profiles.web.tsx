import {useState} from 'react';
import {professionalSchema,facilitySchema,type Profiles} from '../../../../packages/clinical-core/documentProfiles';

const professionalFields={name:'Nome profissional',crm:'CRM',uf:'UF do CRM',rqe:'RQE, se houver',contact:'Telefone ou e-mail',address:'Endereço profissional completo'};
const facilityFields={name:'Nome do estabelecimento',registration:'CNPJ ou CNES',address:'Endereço completo',city:'Cidade',uf:'UF',zip:'CEP',phone:'Telefone (opcional)'};
type Category=keyof Profiles;
type Props={profiles:Profiles;category:Category;index:number;select:(n:number)=>void;save:(profiles:Profiles)=>void};

export function ProfileSelect({profiles,category,index,select,save}:Props){
  const [values,setValues]=useState<Record<string,string>>({});
  const [adding,setAdding]=useState(false),[confirmed,setConfirmed]=useState(false),[error,setError]=useState('');
  const doctor=category==='professionals';
  const fields=doctor?professionalFields:facilityFields;
  const title=doctor?'Profissional':'Estabelecimento';
  const entries=profiles[category];
  function reset(){setAdding(false);setValues({});setConfirmed(false);setError('');}
  function register(){
    const raw={...Object.fromEntries(Object.keys(fields).map(k=>[k,values[k]||''])),authorized:confirmed};
    const schema=doctor?professionalSchema:facilitySchema;
    const result=schema.safeParse(raw);
    if(!result.success){
      const field=result.error.issues[0].path[0];
      setError(!confirmed?'Confirme a autorização de teste.':'Confira o campo '+fields[field as keyof typeof fields]+' e seu tamanho.');
      return;
    }
    save({...profiles,[category]:[...entries,result.data]});
    select(entries.length);reset();
  }
  return <div className="group">
    <label>{title}<select value={index} onChange={e=>select(Number(e.target.value))}>
      {!doctor&&<option value={-1}>Sem estabelecimento</option>}
      {entries.map((v,i)=><option key={i} value={i}>{v.name} · {'crm' in v?'CRM/'+v.uf+' '+v.crm:v.registration}</option>)}
    </select></label>
    {!adding?<button disabled={entries.length>=100} onClick={()=>setAdding(true)}>+ Cadastrar {title.toLowerCase()}</button>:
    <div className="item group">
      {Object.entries(fields).map(([k,label])=><label key={k}>{label}
        <input maxLength={k==='uf'?2:100} value={values[k]||''} onChange={e=>setValues({...values,[k]:k==='uf'?e.target.value.toUpperCase():e.target.value})}/>
      </label>)}
      <label className="check"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/>Autorizo este cadastro fictício apenas para simulação.</label>
      {error&&<div className="notice err" role="alert">{error}</div>}
      <div className="row"><button onClick={reset}>Cancelar</button><button className="primary" onClick={register}>Salvar e selecionar</button></div>
    </div>}
  </div>;
}
