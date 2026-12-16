import {expect,it,describe} from 'vitest';
import {types,createLayout} from '../apps/ios/src/documents/layout';
import {PDFDocument} from '../apps/ios/node_modules/pdf-lib/cjs/index.js';
import {fixture} from './portalFixture';

describe('Portal privado',()=>{
  it('ignora sugestão sem destinatário e preserva perfis existentes',async()=>{
    const {env,login,call,profile}=fixture();
    const hint={name:'Nome Sugerido',uf:'CE',crm:'88888888'};
    env.INITIAL_REGISTRATION=JSON.stringify(hint);
    expect((await login('admin')).initial).toBeUndefined();
    expect((await login('medico')).initial).toBeUndefined();
    env.INITIAL_REGISTRATION=JSON.stringify({...hint,email:env.ADMIN_EMAIL});
    expect((await login('admin')).initial).toEqual(hint);
    expect((await login('admin')).me.state).toBe('pending');
    expect((await login('medico')).initial).toBeUndefined();
    await call('admin',{action:'profile',revision:0,profile});
    const data=await login('admin');
    expect(data.initial).toBeUndefined();
    expect(data.me.profile?.doctor.name).toBe(profile.doctor.name);
    expect(data.me.state).toBe('pending');
  });
  it('restringe o pré-cadastro ao destinatário autenticado e mantém a emissão bloqueada',async()=>{
    const {env,login,call,entry}=fixture();
    const hint={name:'Pessoa Fictícia',uf:'CE',crm:'77777777'};
    env.INITIAL_REGISTRATION=JSON.stringify({...hint,email:'MEDICO@example.invalid'});
    expect((await login('admin')).initial).toBeUndefined();
    expect((await login('outra')).initial).toBeUndefined();
    const session=await login();
    expect(session.initial).toEqual(hint);
    expect(session.me.state).toBe('pending');
    const doc={account:0,id:crypto.randomUUID()};
    expect((await call('medico',{action:'save',revision:0,entry,...doc})).status).toBe(200);
    expect((await call('medico',{action:'final',revision:1,confirmed:true,...doc})).status).toBe(403);
  });
  it('emite com credencial vinculada sem revisor ou liberação e respeita suspensão e retirada',async()=>{
    const {env,credential,call,profile,login,entry}=fixture();
    const cert=await credential();
    await call('medico',{action:'profile',revision:0,profile});
    const {me}=await login();
    expect(me.state).toBe('verified');
    const doc={id:crypto.randomUUID(),account:me.revision};
    expect((await call('medico',{...doc,action:'save',revision:0,entry})).status).toBe(200);
    expect((await call('medico',{...doc,action:'final',revision:1,confirmed:true})).status).toBe(200);
    const get=()=>call('medico',undefined,'/api/pdf/'+doc.id);
    expect((await get()).status).toBe(200);
    await call('admin',{action:'release',enabled:false,confirmed:true});
    expect((await get()).status).toBe(403);
    await call('admin',{action:'release',enabled:true,confirmed:true});
    expect((await get()).status).toBe(200);
    env.MEDICAL_CREDENTIALS=JSON.stringify([{...cert,active:false}]);
    expect((await get()).status).toBe(403);
    delete env.MEDICAL_CREDENTIALS;
    expect((await get()).status).toBe(403);
  });
  it('impede credencial vencida, divergente ou injetada pelo navegador',async()=>{
    const {credential,profile,env,call,login}=fixture();
    const cert=await credential();
    expect((await call('medico',{action:'profile',revision:0,profile,credential:cert})).status).toBe(422);
    await call('medico',{action:'profile',revision:0,profile});
    for(const patch of [{expiresAt:new Date(Date.now()-500).toISOString()},{email:'outra@example.invalid'},{name:'Outra Pessoa'},{uf:'SP'},{crm:'1234'},{account:'0'.repeat(64)},{rqe:'23'}]){
      env.MEDICAL_CREDENTIALS=JSON.stringify([{...cert,...patch}]);
      expect((await login()).me.state).toBe('pending');
    }
  });
  it('preserva a habilitação ao atualizar o contato',async()=>{
    const {enroll,profile,login,call}=fixture();
    const {revision}=await enroll();
    await call('medico',{action:'profile',revision,profile:{...profile,doctor:{...profile.doctor,contact:'00000000001'}}});
    expect((await login()).me.state).toBe('verified');
  });
  it('nega anonimato, origem externa, autoaprovação, falso perfil e liberação sem permissão',async()=>{
    const {call,login,profile,entry}=fixture();
    expect((await call('')).status).toBe(401);
    expect((await call('medico',{action:'profile',revision:0,profile},undefined,'https://other.invalid')).status).toBe(403);
    const {me}=await login('admin');
    expect((await call('admin',{action:'approve',verified:true,revision:0,uid:me.uid})).status).toBe(403);
    expect((await call('medico',{action:'release',enabled:true,confirmed:true})).status).toBe(403);
    const doc={id:crypto.randomUUID(),revision:0,account:0};
    expect((await call('medico',{action:'save',...doc,entry:{...entry,doctor:profile.doctor}})).status).toBe(422);
    expect((await call('medico',{action:'save',...doc,entry})).status).toBe(200);
    expect((await call('medico',{action:'final',...doc,revision:1,confirmed:true})).status).toBe(403);
    expect((await login('admin')).records).toHaveLength(0);
  });
  it('detecta conflito, recupera a versão anterior e cifra dados clínicos',async()=>{
    const {call,login,entry,db}=fixture();
    const cmd={action:'save',account:0,id:crypto.randomUUID(),revision:0,entry};
    expect((await call('medico',cmd)).status).toBe(200);
    expect((await call('medico',cmd)).status).toBe(409);
    expect((await call('medico',{...cmd,revision:1,entry:{...entry,draft:{...entry.draft,patient:'Outro Exemplo'}}})).status).toBe(200);
    expect((await call('medico',{action:'restore',id:cmd.id,account:0,revision:2,version:1})).status).toBe(200);
    const session=await login();
    expect(session.records[0].draft.patient).toBe(entry.draft.patient);
    expect(session.records[0].revision).toBe(3);
    expect(JSON.stringify(db.prepare('select * from records').all())).not.toContain(entry.draft.patient);
    expect(session.audit.some(a=>a.event==='rascunho restaurado')).toBe(true);
  });
  it.each(types)('emite, isola, reimprime e cancela %s',async kind=>{
    const {enroll,call,entry,files,profile,login}=fixture();
    const me=await enroll();
    expect(me.state).toBe('verified');
    const doc={id:crypto.randomUUID(),revision:0,account:me.revision};
    const draft={...entry.draft,kind};
    expect((await call('medico',{action:'save',...doc,entry:{...entry,draft}})).status).toBe(200);
    const confirm={action:'final',...doc,revision:1,confirmed:true};
    expect((await call('medico',{...confirm,confirmed:false})).status).toBe(422);
    expect((await call('medico',confirm)).status).toBe(200);
    expect((await call('medico',confirm)).status).toBe(409);
    const path='/api/pdf/'+doc.id;
    const result=await call('medico',undefined,path);
    expect(result.status).toBe(200);
    expect(result.headers.get('cache-control')).toContain('no-store');
    const bytes=await result.arrayBuffer();
    const pdf=await PDFDocument.load(bytes);
    expect(pdf.getTitle()).toBeUndefined();
    expect(pdf.getPageCount()).toBe(kind===types[1]||kind===types[4]?2:1);
    const draw=await createLayout();
    const sheets=draw({...draft,doctor:{...profile.doctor,authorized:true},portal:true},'TESTE');
    expect(JSON.stringify(sheets)).not.toMatch(/RASCUNHO|DocEasy|VALIDADE CLÍNICA|assinatura eletrônica|OPCIONAL|Preenchimento mediante|impressão deste|TESTE|CID:/);
    if(kind===types[1])for(const [i,sheet] of sheets.entries()){
      const text=sheet.flatMap(it=>it.type==='text'?[it.text]:[]).join(' ');
      expect(text).toContain(i?'2ª via – Paciente':'1ª via – Retenção pela Farmácia');
      for(const str of ['IDENTIFICAÇÃO DO EMITENTE','IDENTIFICAÇÃO DO PACIENTE','IDENTIFICAÇÃO DO COMPRADOR','PRESCRIÇÃO','DATA:', 'ASSINATURA DO PRESCRITOR',profile.doctor.name,profile.doctor.address,profile.doctor.contact,'99999999/CE','Passaporte: ZZ000000',draft.address])expect(text).toContain(str);
    }
    expect((await (await call('medico',undefined,path)).arrayBuffer())).toEqual(bytes);
    expect((await call('admin',undefined,path)).status).toBe(403);
    expect((await call('medico',{action:'save',...doc,revision:2,entry})).status).toBe(409);
    expect((await call('medico',{action:'cancel',...doc,revision:2})).status).toBe(200);
    expect((await call('medico',undefined,path)).status).toBe(403);
    expect(files.size).toBe(1);
    expect((await login()).records[0].state).toBe('cancelled');
  });
  it('retira a habilitação ao mudar perfil e impede reutilização de CRM e acesso revogado',async()=>{
    const {enroll,profile,call,login}=fixture();
    const {uid,revision}=await enroll();
    expect((await call('medico',{action:'profile',revision,profile:{...profile,doctor:{...profile.doctor,name:'Nome Alterado'}}})).status).toBe(200);
    expect((await login()).me.state).toBe('pending');
    await call('outro',{action:'profile',revision:0,profile});
    const {me}=await login('outro');
    expect((await call('admin',{action:'approve',uid:me.uid,verified:true,revision:1})).status).toBe(409);
    expect((await call('admin',{action:'revoke',uid,revision:revision+1})).status).toBe(200);
    expect((await call('medico')).status).toBe(403);
  });
});
