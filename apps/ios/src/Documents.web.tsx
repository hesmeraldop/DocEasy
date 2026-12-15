import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {createPortal} from 'react-dom';
import {sampleProfiles} from '../../../packages/clinical-core/documentProfiles';
import type {DocumentsProps} from './Documents';
import {useUI} from './components';
import {styles} from './documents/styles';
import {ProfileSelect} from './documents/profiles.web';
import {W,H,types,logoPath,issue,createLayout,exportPDF,newDraft,emptyDrug,type Draft,type Sheet} from './documents/layout';

function Paper({sheet}:{sheet:Sheet}){
  return <svg viewBox={'0 0 '+W+' '+H} xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Rascunho em A4">
    {sheet.map((it,i)=>it.type==='text'?
      <text key={i} x={it.x} y={it.y} fontFamily="Arial,Helvetica,sans-serif" fontWeight={it.face==='bold'?700:400}
        fontStyle={it.face==='italic'?'italic':'normal'} fontSize={it.size} fill={it.stamp?'#993b29':'black'}
        transform={it.stamp?'rotate(-33 '+it.x+' '+it.y+')':undefined} opacity={it.stamp?.15:1}
        lengthAdjust="spacingAndGlyphs" textLength={it.width}>{it.text}</text>:
      it.type==='line'?<line key={i} x1={it.x} x2={it.x+it.width} y1={it.y} y2={it.y} stroke="black" strokeWidth=".65"/>:
      it.type==='logo'?<image key={i} href={logoPath} x={it.x} y={it.y} width={it.width} height={it.height}/>:
      <rect key={i} x={it.x} y={it.y} width={it.width} height={it.height} stroke="black" strokeWidth=".65" fill="none"/>)}
  </svg>;
}

function Icon({index}:{index:number}){
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 2h10l5 5v15H5z M14 2v6h6"/>
    <path d={['M9 14h7m-3.5-3.5v7','M9 11h7m-7 4h7m-7 3h4','m9 14 2 2 5-5','M9 17v-3m3 3v-6m3 6v-4'][index]}/>
  </svg>;
}

export function Documents({data,mutate,onClose,session,status}:DocumentsProps){
  const {c,large}=useUI();
  const profiles=data.profiles??sampleProfiles;
  const [draft,setDraft]=useState<Draft>(()=>session.current?.draft??newDraft());
  const [doctor,setDoctor]=useState(session.current?.doctor??0),[facility,setFacility]=useState(session.current?.facility??-1);
  const [id,setId]=useState(session.current?.id??'');
  const [layout,setLayout]=useState<Awaited<ReturnType<typeof createLayout>>>();
  const [error,setError]=useState(''),[busy,setBusy]=useState(false);
  const top=useRef<HTMLElement>(null),preview=useRef<HTMLElement>(null);
  useEffect(()=>{session.current={draft,id,doctor,facility};},[draft,id,doctor,facility,session]);
  useEffect(()=>{void createLayout().then(draw=>setLayout(()=>draw)).catch(()=>setError('Falha ao preparar os modelos. Reabra Documentos.'));},[]);
  const input={...draft,doctor:profiles.professionals[doctor],facility:profiles.facilities[facility]};
  const special=draft.kind===types[1],prescription=special||draft.kind===types[0];
  const patch=(change:Partial<Draft>)=>{setDraft(current=>({...current,...change}));setError('');};
  const changeDrug=(n:number,change:Partial<Draft['drugs'][number]>)=>patch({drugs:draft.drugs.map((v,i)=>i===n?{...v,...change}:v)});
  function reset(nextId=''){
    const p=data.patients.find(v=>v.id===nextId);
    setDraft({...newDraft(),kind:draft.kind,patient:p?.name??'',identifier:p?.cpf??'',address:p?.address??''});
    setId(nextId);setError('');
  }
  function switchPatient(nextId:string){
    if((draft.patient||draft.address||draft.identifier||draft.days||draft.report||draft.drugs.some(m=>m.name||m.amount||m.instructions))&&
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
      let logo=new Uint8Array();
      if(pages.some(sheet=>sheet.some(i=>i.type==='logo'))){
        const response=await fetch(logoPath);
        if(!response.ok)throw new Error();
        logo=new Uint8Array(await response.arrayBuffer());
      }
      const bytes=await exportPDF(pages,logo);
      const link=document.createElement('a');
      const url=URL.createObjectURL(new Blob([new Uint8Array(bytes)],{type:'application/pdf'}));
      link.href=url;link.download='DocEasy-rascunho-'+['simples','controle','atestado','relatorio'][types.indexOf(draft.kind)]+'.pdf';
      document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
    }catch{setError('Não foi possível preparar o arquivo. Confira o carregamento da logomarca e tente novamente.');}
    finally{setBusy(false);}
  }
  const blocked=busy||!!missing||!!problem||!pages.length;
  const style={'--bg':c.bg,'--paper':c.surface,'--line':c.border,'--ink':c.text,'--muted':c.muted,'--accent':c.accent,'--tint':c.sage,
    colorScheme:c.bg==='#15201c'?'dark':'light',fontSize:large?'1.15rem':'1rem'} as CSSProperties;
  return <div className="de-doc" style={style}>
    <style>{styles}</style>
    <header ref={top}><div className="brand">DocEasy<b>.</b></div><div className="row">
      <button className="jump" onClick={()=>preview.current?.scrollIntoView()}>Ver prévia</button>
      <button onClick={onClose}>Voltar</button></div></header>
    <main>
      <div className="intro row"><div><h1>Documentos médicos</h1><p>Somente dados fictícios. Os rascunhos ficam nesta sessão e não têm validade clínica.</p></div>
        <button onClick={()=>switchPatient('')}>Novo documento</button></div>
      {status==='error'&&<div className="notice err" role="alert">Falha ao salvar cadastros. Mantenha esta sessão aberta e confira o cofre.</div>}
      <div className="workspace">
        <div className="editor">
          <section className="group"><h2>Modelo</h2>
            <div className="pair types">{types.map((kind,i)=><button key={kind} className={draft.kind===kind?'active':''} aria-pressed={draft.kind===kind}
              onClick={()=>patch({kind,consent:false,cid:''})}><Icon index={i}/>{kind}</button>)}</div>
            {special&&<p>Modelo simplificado em duas vias, apenas para testes com CPF fictício. Sem assinatura, validação regulatória ou integração ao SNCR.</p>}
          </section>
          <section className="group"><h2>Paciente</h2>
            <label>Cadastro neste aparelho<select value={id} onChange={e=>switchPatient(e.target.value)}>
              <option value="">Preencher manualmente</option>
              {data.patients.map(p=><option key={p.id} value={p.id}>{p.name} · {p.birthDate.split('-').reverse().join('/')}</option>)}
            </select></label>
            <label>Nome completo<input maxLength={120} value={draft.patient} onChange={e=>patch({patient:e.target.value})}/></label>
            <div className="pair">
              <label>{special?'CPF':'CPF, se houver'}<input maxLength={24} value={draft.identifier} onChange={e=>patch({identifier:e.target.value})}/></label>
              <label>Data do documento<input type="date" value={draft.date} onChange={e=>patch({date:e.target.value})}/></label>
            </div>
            {draft.kind!==types[2]&&<label>Endereço completo<input maxLength={180} value={draft.address} onChange={e=>patch({address:e.target.value})}/></label>}
            {id&&<p>As edições valem apenas para este rascunho.</p>}
          </section>
          <details><summary>Profissional e estabelecimento</summary>
            <div className="group"><p>Autorização simulada, sem verificação de habilitação. Os cadastros usam o mesmo armazenamento dos pacientes.</p>
              <ProfileSelect category="professionals" index={doctor} select={setDoctor} profiles={profiles} save={v=>mutate(old=>({...old,profiles:v}))}/>
              <ProfileSelect category="facilities" index={facility} select={setFacility} profiles={profiles} save={v=>mutate(old=>({...old,profiles:v}))}/>
            </div>
          </details>
          {prescription?<section className="group"><h2>Prescrição</h2>
            {draft.drugs.map((m,i)=><div key={i} className="group item">
              <div className="row"><h3>Item {i+1}</h3>{draft.drugs.length>1&&<button className="subtle" onClick={()=>patch({drugs:draft.drugs.filter((_,j)=>j!==i)})}>Remover item {i+1}</button>}</div>
              <label>Medicamento, concentração e forma<input maxLength={160} value={m.name} onChange={e=>changeDrug(i,{name:e.target.value})}/></label>
              <label>Quantidade em número e por extenso<input maxLength={90} value={m.amount} onChange={e=>changeDrug(i,{amount:e.target.value})}/></label>
              <label>Posologia, via e duração<textarea rows={3} maxLength={600} value={m.instructions} onChange={e=>changeDrug(i,{instructions:e.target.value})}/></label>
            </div>)}
            <button disabled={draft.drugs.length>=(special?3:20)} onClick={()=>patch({drugs:[...draft.drugs,emptyDrug()]})}>+ Adicionar medicamento</button>
          </section>:draft.kind===types[2]?<section className="group"><h2>Afastamento</h2>
            <div className="pair"><label>Dias de afastamento<input inputMode="numeric" maxLength={3} value={draft.days} onChange={e=>patch({days:e.target.value})}/></label>
            <label>Data de início<input type="date" value={draft.start} onChange={e=>patch({start:e.target.value})}/></label></div>
            <label className="check"><input type="checkbox" checked={draft.consent} onChange={e=>patch({consent:e.target.checked,cid:''})}/>Simular autorização expressa do paciente ou representante para incluir o CID</label>
            {draft.consent&&<label>CID (opcional)<input maxLength={12} value={draft.cid} onChange={e=>patch({cid:e.target.value})}/></label>}
          </section>:<section className="group"><h2>Relatório médico</h2>
            <label>Texto do relatório<textarea rows={10} maxLength={12000} placeholder="Descreva a finalidade, o período de acompanhamento, a evolução e as condutas fictícias." value={draft.report} onChange={e=>patch({report:e.target.value})}/></label>
            <p>Evite dados identificáveis e diagnósticos sem autorização.</p>
          </section>}
        </div>
        <aside ref={preview}>
          <div className="row"><h2>Pré-visualização</h2><small>A4 · {pages.length===1?'1 página':pages.length+' páginas'}</small>
            <button className="jump" onClick={()=>top.current?.scrollIntoView()}>Editar</button></div>
          {pages.length>0&&<div className="canvas">{pages.map((sheet,i)=><Paper key={i} sheet={sheet}/>)}</div>}
          {(error||problem||missing)&&<div className={'notice'+(error||problem?' err':'')} role="status">{error||problem||missing}</div>}
          <div className="actions"><button disabled={blocked} onClick={()=>void output(true)}>Imprimir</button>
            <button className="primary" disabled={blocked} onClick={()=>void output(false)}>{busy?'Preparando…':'Baixar PDF'}</button></div>
          <small>O arquivo baixado fica fora do cofre. Para imprimir, use A4 em escala de 100% e desative cabeçalhos e rodapés.</small>
        </aside>
      </div>
    </main>
    {createPortal(<div className="de-print" aria-hidden="true">{!missing&&!problem&&pages.map((sheet,i)=><Paper key={i} sheet={sheet}/>)}</div>,document.body)}
  </div>;
}
