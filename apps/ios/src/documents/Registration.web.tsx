import {useState} from 'react';
import {profileSchema,type Profile,type Session} from './cloud';
import {sampleProfiles} from '../../../../packages/clinical-core/documentProfiles';
import {logoPath} from './layout';

const blank=()=>({name:'',address:'',city:'',uf:'CE' as const,zip:'',phone:'',registration:'',cnpj:'',cnes:'',logo:'',authorized:true as const});
const fields={name:'Nome completo',crm:'CRM (número)',uf:'UF',rqe:'RQE',specialty:'Especialidade registrada',address:'Endereço profissional completo, cidade e UF',contact:'Telefone com DDD'};
const facilityFields={name:'Estabelecimento',address:'Endereço',city:'Cidade',uf:'UF',zip:'CEP',phone:'Telefone',cnes:'CNES',cnpj:'CNPJ sem pontuação'};

async function convert(blob:Blob){
  if(blob.size>3000000||!['image/png','image/jpeg'].includes(blob.type))throw Error('Escolha PNG ou JPG de até 3 MB.');
  const image=await createImageBitmap(blob);
  const canvas=document.createElement('canvas');canvas.width=420;canvas.height=302;
  const ctx=canvas.getContext('2d')!;
  const scale=Math.min(420/image.width,302/image.height);
  const w=image.width*scale,h=image.height*scale;
  ctx.drawImage(image,(420-w)/2,(302-h)/2,w,h);image.close();
  const png=canvas.toDataURL();
  if(png.length>420000)throw Error('Use uma logomarca mais simples, com menos cores.');
  return png;
}
export function Registration({me,save}:{me:Session['me'];save:(body:object)=>void}){
  const [p,set]=useState<Profile>(me.profile??{doctor:{name:'',crm:'',uf:'CE',rqe:'',specialty:'',address:'',contact:'',authorized:true},facilities:[],defaultFacility:-1});
  const [checked,check]=useState(false),[error,warn]=useState('');
  const change=(next:Profile)=>{set(next);check(false);warn('');};
  const facility=(i:number,patch:Partial<Profile['facilities'][number]>)=>change({...p,facilities:p.facilities.map((f,j)=>i===j?{...f,...patch}:f)});
  const [uploading,upload]=useState(false);
  async function logo(i:number,file?:File){
    upload(true);
    try{
      const png=await convert(file??await (await fetch(logoPath)).blob());
      facility(i,{logo:png});
    }catch(e){warn((e as Error).message);}finally{upload(false);}
  }
  function submit(){
    const result=profileSchema.safeParse(p);
    if(!result.success){
      const field=result.error.issues[0].path.at(-1);
      const names:Record<string,string>={...fields,...facilityFields};
      warn('Confira '+(names[String(field)]||'os dados obrigatórios')+'. Especialidade exige RQE. Informe CRM numérico, UF, endereço e telefone com DDD.');return;
    }
    save({action:'profile',revision:me.revision,profile:p});
  }
  return <section className="group">
    <h2>Dados profissionais</h2><p>Uma conta por médico. A alteração do cadastro suspende a emissão até nova conferência.</p>
    <fieldset disabled={uploading} className="group">
      <div className="pair">{Object.entries(fields).map(([k,label])=><label key={k}>{label}
        <input autoComplete="off" maxLength={100} value={String(p.doctor[k as keyof Profile['doctor']])} onChange={e=>change({...p,doctor:{...p.doctor,[k]:k==='uf'?e.target.value.toUpperCase():e.target.value}})}/>
      </label>)}</div>
      <h2>Estabelecimentos</h2>
      <label>Padrão ao criar documento<select value={p.defaultFacility} onChange={e=>change({...p,defaultFacility:Number(e.target.value)})}><option value={-1}>Sem estabelecimento</option>
        {p.facilities.map((f,i)=><option key={i} value={i}>{f.name||'Unidade '+(i+1)}</option>)}</select></label>
      {p.facilities.map((f,i)=><div className="item group" key={i}>
        <div className="row"><h3>Unidade {i+1}</h3><button onClick={()=>change({...p,facilities:p.facilities.filter((_,j)=>j!==i),defaultFacility:-1})}>Remover unidade</button></div>
        <div className="pair">{Object.entries(facilityFields).map(([k,label])=><label key={k}>{label}
          <input maxLength={100} value={String(f[k as keyof typeof f])} onChange={e=>facility(i,{[k]:k==='uf'?e.target.value.toUpperCase():e.target.value})}/>
        </label>)}</div>
        {f.logo&&<div className="row"><img width="116" src={f.logo} alt="Logomarca para conferência"/><button onClick={()=>facility(i,{logo:''})}>Remover logomarca</button></div>}
        <label>Logomarca autorizada<input type="file" accept="image/png,image/jpeg" onChange={e=>{const file=e.target.files?.[0];if(file)void logo(i,file);}}/></label>
        {f.name===sampleProfiles.facilities[0].name&&<button onClick={()=>void logo(i)}>Carregar logomarca municipal para conferência</button>}
      </div>)}
      {p.facilities.length<8&&<div className="row"><button onClick={()=>change({...p,facilities:[...p.facilities,blank()]})}>+ Estabelecimento</button>
        {!p.facilities.length&&<button onClick={()=>change({...p,facilities:[{...blank(),...sampleProfiles.facilities[0],uf:'CE',registration:''}]})}>Modelo de Missão Velha</button>}</div>}
      <label className="check"><input type="checkbox" checked={checked} onChange={e=>check(e.target.checked)}/>Confirmo meus dados e a autorização para usar os estabelecimentos e as logomarcas informados.</label>
      {error&&<div role="alert" className="notice err">{error}</div>}
      <button disabled={!checked} className="primary" onClick={submit}>Enviar para verificação</button>
    </fieldset>
  </section>;
}

export function Administration({data,save}:{data:Session;save:(body:object)=>void}){
  const {me,admin,users,clinical}=data;
  return <div className="group">{admin&&<section className="group">
    <h2>Uso clínico · {clinical?'liberado':'suspenso'}</h2>
    <p>Acesso por convite da hospedagem. Para revogar, suspenda a conta aqui e retire também o convite. O revisor pode analisar cadastros, sem acesso a documentos de terceiros.</p>
    <p>Só libere após validar a hospedagem para dados de saúde, as regras locais, os impressos, os procedimentos de segurança e recuperação. O registro da decisão ficará na auditoria.</p>
    <button onClick={()=>{if(confirm(clinical?'Suspender emissão e acesso aos PDFs finais?':'Confirmo que a validação institucional, regulatória, contratual e de segurança foi concluída e autorizo o uso clínico.'))save({action:'release',confirmed:true,enabled:!clinical});}}>{clinical?'Suspender emissão':'Registrar liberação institucional'}</button>
  </section>}
  {users.map(u=><section className="group" key={u.uid}><h2>{u.email}</h2>
    <p>{u.uid===me.uid?'Sua conta · ':''}{u.state==='revoked'?'Suspensa':u.state==='verified'&&u.approvedUntil>Date.now()?'Verificada':'Pendente'}{u.reviewer?' · Revisor':''}</p>
    {u.profile&&<><strong>{u.profile.doctor.name} · CRM/{u.profile.doctor.uf} {u.profile.doctor.crm}</strong>
      <p>{[u.profile.doctor.specialty,u.profile.doctor.rqe,u.profile.doctor.address,u.profile.doctor.contact].filter(Boolean).join(' · ')}</p>
      {u.profile.facilities.map((f,i)=><div key={i}>{f.logo&&<img width="90" src={f.logo} alt="Logomarca declarada"/>}<p>{[f.name,f.address,f.city,f.uf,f.zip,f.phone,f.cnes,f.cnpj].filter(Boolean).join(' · ')}</p></div>)}</>}
    {u.uid===me.uid?<p>Outra pessoa autorizada deve conferir sua habilitação.</p>:<div className="row">
      {u.profile&&u.state!=='revoked'&&<button className="primary" onClick={()=>{if(confirm('Conferi de forma independente a identidade e a titularidade da conta, CRM ativo, RQE, vínculos e logomarcas. Aprovar por 90 dias?'))save({action:'approve',verified:true,uid:u.uid,revision:u.revision});}}>Aprovar após conferência</button>}
      {admin&&u.state!=='revoked'&&<button onClick={()=>{if(confirm('Alterar a permissão de revisão profissional?'))save({action:u.reviewer?'unreviewer':'reviewer',uid:u.uid,revision:u.revision});}}>{u.reviewer?'Remover revisor':'Designar revisor'}</button>}
      {admin&&<button onClick={()=>{if(confirm('Confirmar alteração do acesso?'))save({action:u.state==='revoked'?'reinstate':'revoke',uid:u.uid,revision:u.revision});}}>{u.state==='revoked'?'Reativar':'Revogar acesso'}</button>}</div>}
  </section>)}</div>;
}
