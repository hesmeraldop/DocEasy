import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {useUI} from './components';
import {Documents} from './Documents.web';
import type {DocumentSession} from './Documents';
import {styles} from './documents/styles';
import {Registration,Administration} from './documents/Registration.web';
import {request,type CloudEditor} from './documents/remote';
import {newDraft,today,types} from './documents/layout';
import type {Session,RecordItem} from './documents/cloud';
import {PwaStatus} from './PwaStatus.web';

declare global {interface Window{docEasyRelease?:{version:string;date:string;commit:string}}}
const labels={draft:'Rascunho',final:'Finalizado',cancelled:'Cancelado'};
const tabs=['Documentos','Meu perfil','Ajustes','Administração'];
const extra=`
.de-doc .desk{max-width:960px;overflow-wrap:anywhere}
.de-doc fieldset{border:0;padding:0;margin:0;min-width:0}
.de-doc .desk nav{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:22px}
.de-doc .desk a,.de-doc header a{color:var(--accent);font-weight:600;text-underline-offset:4px}
.de-doc .desk .file{gap:10px;padding:17px;border-top:1px solid var(--line)}
.de-doc .desk .file h3{font-size:1.08rem}
.de-doc .filters{display:grid;grid-template-columns:2fr 1fr 1.3fr;gap:12px}
.de-doc .desk .tag{padding:5px 10px;border-radius:20px;background:var(--tint);font-size:.82rem;font-weight:600;color:var(--accent)}
@media(max-width:600px){.de-doc .filters{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.de-doc .filters label:first-child{grid-column:span 2}.de-doc .desk .file{padding:14px 0}.de-doc .desk .row>*{max-width:100%}.de-doc .desk nav button{flex:1;padding:8px}}
`;
export function Portal({legacy}:{legacy:()=>void}){
  const {c}=useUI();
  const [data,set]=useState<Session>(),[message,warn]=useState(''),[busy,wait]=useState(false);
  const [tab,change]=useState(0),[name,search]=useState(''),[date,day]=useState(''),[type,filter]=useState('');
  const [editor,open]=useState<CloudEditor>(),session=useRef<DocumentSession>(null);
  const [issued,highlight]=useState('');
  const [updates,show]=useState('');
  useEffect(()=>{
    const notify=()=>{if((window as Window & {__doceasyPwa?:{updateReady:boolean}}).__doceasyPwa?.updateReady)show('Atualização disponível. Salve e feche todas as janelas para aplicar.');};
    window.addEventListener('doceasy-pwa',notify);notify();
    return ()=>window.removeEventListener('doceasy-pwa',notify);
  },[]);
  async function refresh(body?:object){
    wait(true);warn('');
    try{
      if(body)await request(body);
      set(await request<Session>());
      open(undefined);session.current=null;
      if(body)warn('Alterações registradas.');
    }catch(e){warn((e as Error).message||'Confira sua conexão.');}
    finally{wait(false);}
  }
  useEffect(()=>{void refresh();},[]);
  useEffect(()=>{
    if(!data)return;
    const check=async()=>{
      try{
        const next=await request<{uid:string;revision:number;clinical:boolean}>(undefined,'/api/check');
        if(next.uid!==data.me.uid||next.revision!==data.me.revision||next.clinical!==data.clinical){
          open(undefined);set(undefined);warn('O acesso mudou. Atualize a página para continuar.');
        }
      }catch(e){if(!navigator.onLine)return;if((e as Error).name==='AccessError'){open(undefined);set(undefined);}warn('Confira o acesso e a conexão antes de continuar.');}
    };
    const timer=setInterval(check,60000);
    const visibility=()=>{if(!document.hidden)void check();};
    const restore=(e:PageTransitionEvent)=>{if(e.persisted)location.reload();};
    document.addEventListener('visibilitychange',visibility);window.addEventListener('pageshow',restore);
    return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pageshow',restore);};
  },[data]);
  const theme={'--bg':c.bg,'--paper':c.surface,'--line':c.border,'--ink':c.text,'--muted':c.muted,'--accent':c.accent,'--tint':c.sage} as CSSProperties;
  function edit(item?:RecordItem,duplicate=false){
    if(!data)return;
    highlight('');
    const draft=item?{...item.draft}:newDraft();
    if(duplicate){draft.date=today();draft.consent=false;draft.cid='';}
    const facility=item&&!duplicate&&data.me.profile?.facilities[item.facility]?item.facility:item?-1:data.me.profile?.defaultFacility??-1;
    const patientId=item?.patientId??crypto.randomUUID();
    const patients:CloudEditor['patients']=[];
    for(const r of data.records)if(r.draft.patient&&!patients.some(p=>p.id===r.patientId))
      patients.push({id:r.patientId,name:r.draft.patient,cpf:r.draft.identifier,address:r.draft.address,birthDate:''});
    session.current={id:item?patientId:'',draft,facility,doctor:0};
    open({session:data,initial:{draft,facility,patientId},patients,id:item&&!duplicate?item.id:crypto.randomUUID(),revision:duplicate?0:item?.revision??0});
  }
  const release=window.docEasyRelease;
  if(editor&&data)return <Documents session={session} status="" cloud={editor} onIssued={()=>{highlight(editor.id);search('');day('');filter('');}} onClose={()=>{open(undefined);set(undefined);void refresh();}}
    data={{schema:1,revision:0,selectedId:null,patients:[],records:[],addenda:[]}} mutate={()=>{}}/>;
  const visible=data?.records.filter(r=>(!date||date===r.draft.date)&&(!type||type===r.draft.kind)&&r.draft.patient.toLocaleLowerCase().includes(name.trim().toLocaleLowerCase()));
  const ok=data?.clinical&&data.me.state==='verified'&&data.me.approvedUntil>Date.now();
  return <div style={theme} className="de-doc"><style>{styles+extra}</style>
    <header><div className="brand">DocEasy<b>.</b></div><div className="row"><small>Área restrita</small><a target="_top" href="/signout-with-chatgpt?return_to=%2Fmobile%2F">Sair</a></div></header>
    <main className="desk">
      {updates&&tab!==2&&<div className="notice" role="status">{updates}</div>}
      {message&&<div className="notice" role="status">{message}</div>}
      {!data?<section className="group"><h2>{busy?'Abrindo seus documentos…':'Acesso protegido'}</h2>
        {!busy&&<><a target="_top" href="/signin-with-chatgpt?return_to=%2Fmobile%2F">Entrar com ChatGPT</a><button onClick={()=>void refresh()}>Tentar novamente</button></>}</section>:
      <fieldset disabled={busy}>
        <nav>{tabs.slice(0,data.admin||data.me.reviewer?4:3).map((v,i)=><button key={v} className={tab===i?'active':''} onClick={()=>{change(i);warn('');}}>{v}</button>)}</nav>
        {tab===0?<div className="group">
          <div className="row"><div><h1>Documentos médicos</h1><p>{data.me.profile?.doctor.name||'Perfil profissional pendente'}</p></div>
            <button className="primary" onClick={()=>edit()}>+ Novo documento</button></div>
          {!ok&&<div className="notice">{data.clinical?'Para emitir, valide seu perfil médico. Até lá, use dados fictícios.':'Emissão suspensa pelo administrador.'} <button className="subtle" onClick={()=>change(1)}>Ver meu perfil</button></div>}
          <section className="group">
            {ok&&issued&&data.records.some(r=>r.id===issued&&r.state==='final')&&<div className="notice group" role="status">
              <strong>Documento emitido</strong>
              <p>Imprima, assine e carimbe cada via. O PDF não tem assinatura eletrônica.</p>
              <div className="row"><a target="_blank" rel="noreferrer" href={'/api/pdf/'+issued}>Abrir PDF para imprimir</a>
              <a href={'/api/pdf/'+issued+'?download'}>Salvar PDF</a></div>
            </div>}
            <div className="row"><h2>Histórico</h2><button onClick={()=>void refresh()}>Atualizar</button></div>
            <div className="filters"><label>Paciente<input type="search" placeholder="Buscar por nome" value={name} onChange={e=>search(e.target.value)}/></label>
              <label>Data<input type="date" value={date} onChange={e=>day(e.target.value)}/></label>
              <label>Modelo<select value={type} onChange={e=>filter(e.target.value)}><option value="">Todos</option>{types.map(t=><option key={t}>{t}</option>)}</select></label></div>
            {!visible?.length&&<p>{data.records.length?'Nenhum documento para esta busca.':'Seus rascunhos e documentos finalizados aparecerão aqui.'}</p>}
            {visible?.map(r=><div key={r.id} className="file group">
              <div className="row"><h3>{r.draft.patient||'Sem nome'}</h3><span className="tag">{labels[r.state]}</span></div>
              <p>{r.draft.kind} · {r.draft.date.split('-').reverse().join('/')} · v{r.revision} · {r.id.slice(0,8).toUpperCase()}</p>
              <div className="row">{r.state==='draft'&&<button className="primary" onClick={()=>edit(r)}>Continuar</button>}
                {r.state==='draft'&&r.revision>1&&<button onClick={()=>{
                  const v=Number(prompt('Restaurar qual versão? Escolha entre 1 e '+(r.revision-1)+'. A atual ficará no histórico.'));
                  if(v>0&&v<r.revision)void refresh({action:'restore',id:r.id,revision:r.revision,account:data.me.revision,version:v});
                }}>Restaurar versão</button>}
                {r.state==='final'&&ok&&<><a target="_blank" rel="noreferrer" href={'/api/pdf/'+r.id}>Ver e imprimir</a>
                  <a href={'/api/pdf/'+r.id+'?download'}>Baixar PDF</a>
                  <button onClick={()=>{if(confirm('Registrar cancelamento? Cópias já impressas ou baixadas precisam ser tratadas separadamente.'))void refresh({action:'cancel',account:data.me.revision,revision:r.revision,id:r.id});}}>Cancelar emissão</button></>}
                <button onClick={()=>edit(r,true)}>Duplicar</button>
              </div>
              {r.state==='final'&&<p>Imprima e assine cada via à mão. O PDF não tem assinatura eletrônica.</p>}
            </div>)}
          </section>
        </div>:tab===1?<Registration initial={data.initial} me={data.me} save={refresh}/>:tab===3?<Administration data={data} save={refresh}/>:<div className="group">
          <section className="group"><h2>Ajustes</h2><p>{data.me.email}</p>
            <p>DocEasy {release?.version} · {release?.date} · {release?.commit}</p>
            <PwaStatus/>
            <button onClick={async()=>{try{const r=await navigator.serviceWorker.getRegistration();if(!r)throw Error();await r.update();show(r.waiting||r.installing?'Atualização disponível. Salve e feche as janelas do aplicativo.':'Aplicativo atualizado.');}catch{show('Não foi possível verificar. Confira a conexão e tente novamente.');}}}>Verificar atualizações</button>
            {updates&&<p role="status">{updates}</p>}
            <button onClick={legacy}>Abrir consultas e cofre de testes neste aparelho</button>
            <p>O cofre local permanece separado. Reabra o aplicativo para voltar à área restrita.</p>
          </section>
          <section className="group"><h2>Atividade recente</h2>{data.audit.map((a,i)=><p key={i}>{new Date(a.at).toLocaleString('pt-BR')} · {a.event} · {a.item.slice(0,8)||a.subject.slice(0,8)} · por {a.actor.slice(0,8)}</p>)}</section>
        </div>}
      </fieldset>}
    </main>
  </div>;
}
