// Browser regression against the packaged Worker, with isolated synthetic identity and storage.
import {chromium,webkit} from '@playwright/test';
import {createServer} from 'node:http';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {fixture} from './portalFixture.ts';
import {PDFDocument} from '../apps/ios/node_modules/pdf-lib/cjs/index.js';

const worker=(await import('../.local/portal-build/dist/server/index.js')).default;
const {env,credential,call,profile,db}=fixture();
await credential();
await call('medico',{action:'profile',revision:0,profile});
const base='http://127.0.0.1:3056';
const server=createServer(async(req,res)=>{
  const chunks=[];for await(const chunk of req)chunks.push(chunk);
  const body=Buffer.concat(chunks);
  const headers=new Headers(req.headers);
  headers.set('oai-authenticated-user-id','medico');headers.set('oai-authenticated-user-email','medico@example.invalid');
  const response=await worker.fetch(new Request(base+req.url,{method:req.method,headers,...(body.length?{body}:{})}),env);
  res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
});
await new Promise(r=>server.listen(3056,'127.0.0.1',r));
const engine=process.argv.includes('--webkit')?webkit:chromium;
const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{});
try{
  for(const width of engine===webkit?[390,820]:[1360]){
    const page=await browser.newPage({viewport:{width,height:900}});
    page.setDefaultTimeout(30000);
    page.on('pageerror',error=>console.error(error.message.slice(0,180)));
    page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,140));});
    const button=name=>page.getByRole('button',{name,exact:true}).first();
    const fill=(name,value)=>page.getByLabel(name,{exact:true}).fill(value);
    try{
      await page.goto(base+'/mobile/');
      await button('+ Novo documento').click();
      await fill('Nome completo','Paciente de Demonstração');
      await page.getByLabel('Estrangeiro com passaporte').check();
      await fill('Passaporte','ZZ000000');
      await fill('Endereço completo','Avenida Fictícia, 100');
      await button('Antimicrobianos').click();
      await fill('Idade','30 anos');
      await page.getByLabel(/^Sexo/).selectOption('Feminino');
      for(const [k,v] of Object.entries({'Medicamento (DCB)':'Produto fictício','Concentração':'Exemplo','Apresentação':'Forma simulada','Via':'Teste','Duração':'Teste','Quantidade em número e por extenso':'01 (uma) unidade','Posologia':'Demonstração sem uso clínico.'}))await fill(k,v);
      await page.getByText('Salvo na nuvem',{exact:true}).waitFor();
      assert.equal(await page.locator('.canvas svg').count(),2);
      assert.ok(await page.locator('.de-doc').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      await button('Voltar').click();
      await page.reload();
      await button('Continuar').click();
      await page.getByLabel(/Conferi a identidade/).check();
      await button('Emitir documento').click();
      await page.getByText('Documento emitido',{exact:true}).waitFor();
      const link=page.getByRole('link',{name:'Baixar PDF'}).first();
      await link.waitFor();
      const res=await page.request.get(base+await link.getAttribute('href'));
      const pdf=await PDFDocument.load(await res.body());
      assert.equal(pdf.getPageCount(),2);
      assert.equal(pdf.getTitle(),undefined);
      await writeFile('.local/portal-final.pdf',await res.body());
      await button('Duplicar').click();
      await button('Receituário simples').click();
      await page.getByLabel(/Meia folha/).check();
      await page.getByLabel(/Escrever em texto livre/).check();
      await fill('Texto da prescrição','Demonstração do editor de texto livre.');
      await page.getByText('Salvo na nuvem',{exact:true}).waitFor();
      await button('Voltar').click();
      await button('Meu perfil').click();
      await button('Modelo de Missão Velha').click();
      await button('Carregar logomarca municipal para conferência').click();
      await page.getByAltText('Logomarca para conferência').waitFor();
      await button('Documentos').click();
      await page.getByLabel(/^Modelo/).selectOption('Antimicrobianos');
      await page.screenshot({path:'.local/portal-'+width+'.png'});
      const keys=await page.evaluate(async()=>{await navigator.serviceWorker.ready;const cache=await caches.keys();return (await Promise.all(cache.map(async key=>(await (await caches.open(key)).keys()).map(r=>new URL(r.url).pathname)))).flat();});
      assert.ok(keys.length&&keys.every(k=>k.startsWith('/mobile/')));
      console.log('OK',width,'PDF, autosave, restauração, logo, cache e histórico');
    }catch(e){console.log((await page.locator('body').innerText()).slice(-550));await page.screenshot({path:'.local/portal-error.png'});throw e;}
    finally{await page.close();}
    db.exec('DELETE FROM records');
  }
}finally{await browser.close();server.close();}
