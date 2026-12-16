import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {request,type CloudEditor} from './documents/remote';
import {review,type Entry} from './documents/cloud';
import {createPortal} from 'react-dom';
import {sampleProfiles} from '../../../packages/clinical-core/documentProfiles';
import type {DocumentsProps} from './Documents';
import {useUI} from './components';
import {styles} from './documents/styles';
import {ProfileSelect} from './documents/profiles.web';
import {W,H,types,logoPath,issue,createLayout,exportPDF,newDraft,emptyDrug,type Draft,type Sheet} from './documents/layout';

function Paper({sheet,logo=logoPath}:{sheet:Sheet;logo?:string}){
  return <svg viewBox={'0 0 '+W+' '+H} xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Rascunho em A4">
    {sheet.map((it,i)=>it.type==='text'?
      <text key={i} x={it.x} y={it.y} fontFamily="Arial,Helvetica,sans-serif" fontWeight={it.face==='bold'?700:400}
        fontStyle={it.face==='italic'?'italic':'normal'} fontSize={it.size} fill={it.stamp?'#993b29':'black'}
        transform={it.stamp?'rotate(-33 '+it.x+' '+it.y+')':undefined} opacity={it.stamp?.15:1}
        lengthAdjust="spacingAndGlyphs" textLength={it.width}>{it.text}</text>:
      it.type==='line'?<line key={i} x1={it.x} x2={it.x+it.width} y1={it.y} y2={it.y} stroke="black" strokeWidth=".65"/>:
      it.type==='logo'?<image key={i} href={logo} x={it.x} y={it.y} width={it.width} height={it.height}/>:
      <rect key={i} x={it.x} y={it.y} width={it.width} height={it.height} stroke="black" strokeWidth=".65" fill="none"/>)}
  </svg>;
}

function Icon({index}:{index:number}){
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 2h10l5 5v15H5z M14 2v6h6"/>
    <path d={['M9 14h7m-3.5-3.5v7','M9 11h7m-7 4h7m-7 3h4','m9 14 2 2 5-5','M9 17v-3m3 3v-6m3 6v-4','M7 12h10m-5-5v10'][index]}/>
  </svg>;
}

export function Documents({data,mutate,onClose,session,status,cloud,onIssued}:DocumentsProps & {cloud?:CloudEditor;onIssued?:()=>void}){
  const me=cloud?.session.me;
  const profile=me?.profile;
  const patients=cloud?.patients??data.patients;
  const [patientId,setPatientId]=useState(cloud?.initial.patientId??'');
  const [sync,setSync]=useState(''),[retry,setRetry]=useState(0),[reviewed,confirmReview]=useState(false);
  const revision=useRef(cloud?.revision??0);
  const saving=useRef(false);
  const saved=useRef<string>(cloud?.revision?JSON.stringify(cloud.initial):'');
  const {c,large}=useUI();
  const profiles=profile?{professionals:[profile.doctor],facilities:profile.facilities}:cloud?{professionals:[{...sampleProfiles.professionals[0],name:'Perfil pendente',crm:'—',address:'',contact:''}],facilities:[]}:data.profiles??sampleProfiles;
  const [draft,setDraft]=useState<Draft>(()=>session.current?.draft??newDraft());
  const [doctor,setDoctor]=useState(session.current?.doctor??0),[facility,setFacility]=useState(session.current?.facility??-1);
  const [id,setId]=useState(session.current?.id??'');
  const [layout,setLayout]=useState<Awaited<ReturnType<typeof createLayout>>>();
  const [error,setError]=useState(''),[busy,setBusy]=useState(false);
  const top=useRef<HTMLElement>(null),preview=useRef<HTMLElement>(null);
  useEffect(()=>{session.current={draft,id,doctor,facility};},[draft,id,doctor,facility,session]);
  useEffect(()=>{void createLayout().then(draw=>setLayout(()=>draw)).catch(()=>setError('Falha ao preparar os modelos. Reabra Documentos.'));},[]);
  const input={...draft,doctor:profiles.professionals[doctor],facility:profiles.facilities[facility],portal:!!cloud};
  const logo=cloud?profile?.facilities[facility]?.logo:logoPath;
  const entry:Entry={draft,facility,patientId};
  const version=JSON.stringify(entry);
  const dirty=!!cloud&&saved.current!==version;
  const [conflict,setConflict]=useState('');
  useEffect(()=>{
    confirmReview(false);
    if(!cloud||!dirty||conflict)return;
    const protect=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};
    window.addEventListener('beforeunload',protect);
    const timer=setTimeout(async()=>{
      if(saving.current)return;
      saving.current=true;setSync('Salvando…');
      try{
        await request({action:'save',id:cloud.id,revision:revision.current,account:cloud.session.me.revision,entry});
        saved.current=version;revision.current++;setSync('Salvo na nuvem');
      }catch(e){setSync('');setConflict((e as Error).message);}
      finally{saving.current=false;setRetry(r=>r+1);}
    },850);
    return ()=>{clearTimeout(timer);window.removeEventListener('beforeunload',protect);};
  },[version,cloud,dirty,retry,conflict]);
  async function finish(){
    if(!cloud||!reviewed||dirty||busy||saving.current||reason||blocked)return;
    setBusy(true);
    try{
      await request({action:'final',confirmed:true,id:cloud.id,account:cloud.session.me.revision,revision:revision.current});
      onIssued?.();onClose();
    }catch(e){setError((e as Error).message);setBusy(false);}
  }
  const special=draft.kind===types[1],anti=draft.kind===types[4],prescription=special||anti||draft.kind===types[0];
  const patch=(change:Partial<Draft>)=>{setDraft(current=>({...current,...change}));setError('');};
  const changeDrug=(n:number,change:Partial<Draft['drugs'][number]>)=>patch({drugs:draft.drugs.map((v,i)=>i===n?{...v,...change}:v)});
  function reset(nextId=''){
    const p=patients.find(v=>v.id===nextId);
    setDraft({...newDraft(),kind:draft.kind,patient:p?.name??'',identifier:p?.cpf??'',passport:cloud?cloud.session.records.find(r=>r.patientId===nextId)?.draft.passport??false:false,address:p?.address??''});
    if(cloud)setPatientId(nextId||crypto.randomUUID());setId(nextId);setError('');
  }
  function switchPatient(nextId:string){
    if((draft.patient||draft.body||draft.address||draft.identifier||draft.days||draft.report||draft.drugs.some(m=>m.name||m.amount||m.instructions))&&
      !window.confirm('Descartar o rascunho atual, incluindo medicamentos e texto, para começar outro?'))return;
    reset(nextId);
  }
  let pages:Sheet[]=[],problem='';
  try{if(layout)pages=layout(input);}catch(e){problem=(e as Error).message;}
  const missing=issue(input);
  async function output(print:boolean){
    if(problem||missing||!pages.length||busy)return;
    setBusy(true);setError('');
    try{
      if(print){window.print();return;}
      let logoBytes=new Uint8Array();
      if(pages.some(sheet=>sheet.some(i=>i.type==='logo'))){
        if(cloud&&logo)logoBytes=Uint8Array.from(atob(logo.split(',')[1]),ch=>ch.charCodeAt(0));
        else{
          const response=await fetch(logoPath);
          if(!response.ok)throw new Error();
          logoBytes=new Uint8Array(await response.arrayBuffer());
        }
      }
      const bytes=await exportPDF(pages,logoBytes);
      const link=document.createElement('a');
      const url=URL.createObjectURL(new Blob([new Uint8Array(bytes)],{type:'application/pdf'}));
      link.href=url;link.download='DocEasy-rascunho-'+['simples','controle','atestado','relatorio','antimicrobianos'][types.indexOf(draft.kind)]+'.pdf';
      document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
    }catch{setError('Não foi possível preparar o arquivo. Confira o carregamento da logomarca e tente novamente.');}
    finally{setBusy(false);}
  }
  const verified=me?.state==='verified'&&me.approvedUntil>Date.now();
  const reason=!cloud?'':!cloud.session.clinical?'Emissão suspensa pelo administrador.':!verified?'Valide sua habilitação em Meu perfil para emitir.':review(input);
  const blocked=busy||!!missing||!!problem||!pages.length;
  const style={'--bg':c.bg,'--paper':c.surface,'--line':c.border,'--ink':c.text,'--muted':c.muted,'--accent':c.accent,'--tint':c.sage,
    colorScheme:c.bg==='#15201c'?'dark':'light',fontSize:large?'1.15rem':'1rem'} as CSSProperties;
  return <div className="de-doc" style={style}>
    <style>{styles}</style>
    <header ref={top}><div className="brand">DocEasy<b>.</b></div><div className="row">
      <button className="jump" onClick={()=>preview.current?.scrollIntoView()}>Ver prévia</button>
      <button disabled={busy||dirty&&!conflict} onClick={()=>{if(!dirty||confirm('Há alterações sem salvar. Sair e descartar as alterações locais?'))onClose();}}>Voltar</button></div></header>
    <main>{cloud&&busy&&<div role="status" className="notice">Preparando o documento. Aguarde…</div>}
      <div className="intro row"><div><h1>Documentos médicos</h1><p>{cloud?(verified?'Revise todas as vias antes de emitir.':'Perfil pendente. Use apenas dados fictícios.'):'Somente dados fictícios. Os rascunhos ficam nesta sessão e não têm validade clínica.'}</p>
        {cloud&&<small role="status">{dirty?'Alterações pendentes':sync||'Salvo na nuvem'}</small>}
        {conflict&&<div className="notice err" role="alert">{conflict} <button onClick={()=>setConflict('')}>Tentar novamente</button></div>}</div>
        {!cloud&&<button onClick={()=>switchPatient('')}>Novo documento</button>}</div>
      {status==='error'&&<div className="notice err" role="alert">Falha ao salvar cadastros. Mantenha esta sessão aberta e confira o cofre.</div>}
      <div className="workspace">
        <div className="editor" inert={busy}>
          <section className="group"><h2>Modelo</h2>
            <div className="pair types">{types.map((kind,i)=><button key={kind} className={draft.kind===kind?'active':''} aria-pressed={draft.kind===kind}
              onClick={()=>patch({kind,consent:false,cid:'',half:false,free:false})}><Icon index={i}/>{kind}</button>)}</div>
            {cloud&&draft.kind===types[0]&&<label className="check"><input type="checkbox" checked={draft.half} onChange={e=>patch({half:e.target.checked})}/>Meia folha na parte superior do A4</label>}
            {special&&cloud&&<p>Duas vias. Confira se a substância e a quantidade admitem receita de controle especial branca. Não substitui notificações de receita.</p>}
            {anti&&<p>Informe a denominação comum brasileira (DCB). A segunda via ficará na farmácia.</p>}
            {special&&!cloud&&<p>Modelo simplificado em duas vias, apenas para testes com CPF fictício. Sem assinatura, validação regulatória ou integração ao SNCR.</p>}
          </section>
          <section className="group"><h2>Paciente</h2>
            <label>{cloud?'Pacientes do histórico':'Cadastro neste aparelho'}<select value={id} onChange={e=>switchPatient(e.target.value)}>
              <option value="">Preencher manualmente</option>
              {patients.map(p=><option key={p.id} value={p.id}>{p.name}{p.birthDate?' · '+p.birthDate.split('-').reverse().join('/'):''}</option>)}
            </select></label>
            <label>Nome completo<input maxLength={120} value={draft.patient} onChange={e=>patch({patient:e.target.value})}/></label>
            <div className="pair">
              <label>{draft.passport?'Passaporte':cloud||special?'CPF':'CPF, se houver'}<input maxLength={24} value={draft.identifier} onChange={e=>patch({identifier:e.target.value})}/></label>
              <label>Data do documento<input type="date" value={draft.date} onChange={e=>patch({date:e.target.value})}/></label>
            </div>
            {cloud&&<label className="check"><input type="checkbox" checked={draft.passport} onChange={e=>patch({passport:e.target.checked,identifier:''})}/>Estrangeiro com passaporte</label>}
            {anti&&<div className="pair"><label>Idade<input placeholder="32 anos" maxLength={20} value={draft.age} onChange={e=>patch({age:e.target.value})}/></label>
              <label>Sexo<select value={draft.sex} onChange={e=>patch({sex:e.target.value})}><option value="">Selecione</option><option>Feminino</option><option>Masculino</option></select></label></div>}
            {draft.kind!==types[2]&&<label>Endereço completo<input maxLength={180} value={draft.address} onChange={e=>patch({address:e.target.value})}/></label>}
            {id&&<p>As edições valem apenas para este rascunho.</p>}
          </section>
          {cloud?<section className="group"><h2>Profissional e estabelecimento</h2>
            <p>{profile?profile.doctor.name+' · CRM/'+profile.doctor.uf+' '+profile.doctor.crm:'Complete o perfil para solicitar habilitação.'}</p>
            <label>Estabelecimento<select value={facility} onChange={e=>setFacility(Number(e.target.value))}><option value={-1}>Sem estabelecimento</option>
              {profile?.facilities.map((f,i)=><option key={i} value={i}>{f.name}</option>)}</select></label>
          </section>:<details><summary>Profissional e estabelecimento</summary>
            <div className="group"><p>Autorização simulada, sem verificação de habilitação. Os cadastros usam o mesmo armazenamento dos pacientes.</p>
              <ProfileSelect category="professionals" index={doctor} select={setDoctor} profiles={profiles} save={v=>mutate(old=>({...old,profiles:v}))}/>
              <ProfileSelect category="facilities" index={facility} select={setFacility} profiles={profiles} save={v=>mutate(old=>({...old,profiles:v}))}/>
            </div>
          </details>}
          {prescription?<section className="group"><h2>Prescrição</h2>
            {draft.kind===types[0]&&<label className="check"><input type="checkbox" checked={draft.free} onChange={e=>patch({free:e.target.checked})}/>Escrever em texto livre</label>}
            {draft.free?<label>Texto da prescrição<textarea rows={8} maxLength={6000} value={draft.body} onChange={e=>patch({body:e.target.value})}/></label>:<>
            {draft.drugs.map((m,i)=><div key={i} className="group item">
              <div className="row"><h3>Item {i+1}</h3>{draft.drugs.length>1&&<button className="subtle" onClick={()=>patch({drugs:draft.drugs.filter((_,j)=>j!==i)})}>Remover item {i+1}</button>}</div>
              {i>0&&<button onClick={()=>{const drugs=draft.drugs.slice();[drugs[i],drugs[i-1]]=[drugs[i-1],drugs[i]];patch({drugs});}}>Subir item {i+1}</button>}
              <label>{cloud?'Medicamento (DCB)':'Medicamento, concentração e forma'}<input maxLength={160} value={m.name} onChange={e=>changeDrug(i,{name:e.target.value})}/></label>
              {(cloud||anti)&&<div className="pair">{(['strength','form','route','duration'] as const).map((key,j)=><label key={key}>{['Concentração','Apresentação','Via','Duração'][j]}<input maxLength={60} value={m[key]} onChange={e=>changeDrug(i,{[key]:e.target.value})}/></label>)}</div>}
              <label>Quantidade em número e por extenso<input maxLength={90} value={m.amount} onChange={e=>changeDrug(i,{amount:e.target.value})}/></label>
              <label>{cloud?'Posologia':'Posologia, via e duração'}<textarea rows={3} maxLength={600} value={m.instructions} onChange={e=>changeDrug(i,{instructions:e.target.value})}/></label>
            </div>)}
            <button disabled={draft.drugs.length>=(special?3:20)} onClick={()=>patch({drugs:[...draft.drugs,emptyDrug()]})}>+ Adicionar medicamento</button></>}
          </section>:draft.kind===types[2]?<section className="group"><h2>Afastamento</h2>
            <div className="pair"><label>Dias de afastamento<input inputMode="numeric" maxLength={3} value={draft.days} onChange={e=>patch({days:e.target.value})}/></label>
            <label>Data de início<input type="date" value={draft.start} onChange={e=>patch({start:e.target.value})}/></label></div>
            <label className="check"><input type="checkbox" checked={draft.consent} onChange={e=>patch({consent:e.target.checked,cid:''})}/>{cloud?'Confirmo autorização expressa':'Simular autorização expressa'} do paciente ou representante para incluir o CID</label>
            {draft.consent&&<label>CID (opcional)<input maxLength={12} value={draft.cid} onChange={e=>patch({cid:e.target.value})}/></label>}
          </section>:<section className="group"><h2>Relatório médico</h2>
            <label>Texto do relatório<textarea rows={10} maxLength={12000} placeholder="Descreva a finalidade, o período de acompanhamento, a evolução e as condutas." value={draft.report} onChange={e=>patch({report:e.target.value})}/></label>
            <p>Evite dados identificáveis e diagnósticos sem autorização.</p>
          </section>}
        </div>
        <aside ref={preview}>
          <div className="row"><h2>Pré-visualização</h2><small>A4 · {pages.length===1?'1 página':pages.length+' páginas'}</small>
            <button className="jump" onClick={()=>top.current?.scrollIntoView()}>Editar</button></div>
          {pages.length>0&&<div className="canvas">{pages.map((sheet,i)=><Paper logo={logo} key={i} sheet={sheet}/>)}</div>}
          {(error||problem||missing)&&<div className={'notice'+(error||problem?' err':'')} role="status">{error||problem||missing}</div>}
          <div className="actions"><button disabled={blocked} onClick={()=>void output(true)}>{cloud?'Imprimir rascunho':'Imprimir'}</button>
            <button className={cloud?undefined:"primary"} disabled={blocked} onClick={()=>void output(false)}>{busy?'Preparando…':cloud?'PDF de rascunho':'Baixar PDF'}</button></div>
          {cloud&&<>
            {!!reason&&reason!==missing&&<div className="notice">{reason}</div>}
            {!reason&&<label className="check"><input type="checkbox" disabled={blocked||dirty} checked={reviewed} onChange={e=>confirmReview(e.target.checked)}/>Conferi a identidade do paciente e revisei todas as vias em meu nome.</label>}
            <button className="primary" disabled={blocked||!!reason||!reviewed||dirty} onClick={()=>void finish()}>Emitir documento</button>
            <small>Após emitir, imprima, assine e carimbe cada via.{special?' A farmácia pode carimbar a identificação do comprador.':''}</small>
          </>}
          <small>O arquivo baixado fica fora do cofre. Para imprimir, use A4 em escala de 100% e desative cabeçalhos e rodapés.</small>
        </aside>
      </div>
    </main>
    {createPortal(<div className="de-print" aria-hidden="true">{!missing&&!problem&&pages.map((sheet,i)=><Paper logo={logo} key={i} sheet={sheet}/>)}</div>,document.body)}
  </div>;
}
