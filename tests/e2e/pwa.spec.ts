import {test,expect,type Page} from '@playwright/test';
const password='Cofre-ficticio-2026!';
async function createVault(page:Page){
 await page.goto('/mobile/');
 await page.getByLabel('Senha do cofre',{exact:true}).fill(password);
 await page.getByLabel('Confirmar senha',{exact:true}).fill(password);
 await page.getByRole('button',{name:'Criar cofre de teste',exact:true}).click();
 await expect(page.getByText('Foco na consulta')).toBeVisible();
}
async function unlock(page:Page,pass=password){
 await page.getByLabel('Senha do cofre',{exact:true}).fill(pass);
 await page.getByRole('button',{name:'Desbloquear cofre',exact:true}).click();
}
async function save(page:Page){
 await page.getByRole('button',{name:'Ajustes',exact:true}).click();
 await page.getByRole('button',{name:'Salvar registro agora',exact:true}).click();
 await page.getByRole('button',{name:'Fechar',exact:true}).click();
 await expect(page.getByText('Salvo no cofre local',{exact:true})).toBeVisible();
}
test('PWA: manifesto, ícones e cache offline excluem API e conteúdo clínico',async({page,context,request})=>{
 const response=await request.get('/mobile/manifest.webmanifest');expect(response.ok()).toBe(true);
 const manifest=await response.json();expect(manifest.display).toBe('standalone');expect(manifest.start_url).toBe('/mobile/');expect(manifest.scope).toBe('/mobile/');
 for(const icon of manifest.icons){const response=await request.get(icon.src);expect(response.ok()).toBe(true);expect((await response.body()).subarray(0,8).toString('hex')).toBe('89504e470d0a1a0a');}
 await page.goto('/mobile/');await page.evaluate(()=>navigator.serviceWorker.ready);
 await page.reload();await page.evaluate(()=>fetch('/api/health'));
 expect(await page.evaluate(async()=> (await caches.match('/mobile/index.html'))?.redirected)).toBe(true);
 const keys=await page.evaluate(async()=>{const result:string[]=[];for(const key of await caches.keys())for(const req of await (await caches.open(key)).keys())result.push(new URL(req.url).pathname);return result;});
 expect(keys).toContain('/mobile/index.html');expect(keys.every(key=>key.startsWith('/mobile/'))).toBe(true);expect(keys.some(key=>key.includes('/api/'))).toBe(false);
 await context.setOffline(true);await page.reload();await expect(page.getByRole('button',{name:'Usar demonstração temporária',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Usar demonstração temporária',exact:true}).click();await expect(page.getByText('Foco na consulta')).toBeVisible();
});
test('PWA: cofre criptografado sobrevive à recarga e funciona offline sem transmitir registros',async({page,context})=>{
 const apiRequests:string[]=[];page.on('request',r=>{if(new URL(r.url()).pathname.startsWith('/api/'))apiRequests.push(r.url());});
 await createVault(page);await page.getByRole('textbox',{name:'Queixa principal',exact:true}).fill('MARCADOR_FICTICIO_PRIVADO_7391');await save(page);
 const stored=await page.evaluate(()=>new Promise<string>((resolve,reject)=>{const req=indexedDB.open('doceasy-pwa-v1',1);req.onsuccess=()=>{const db=req.result;const tx=db.transaction('vault');const read=tx.objectStore('vault').get('clinical');read.onsuccess=()=>{resolve(JSON.stringify({...read.result,cipher:Array.from(new Uint8Array(read.result.cipher))}));db.close();};read.onerror=()=>reject(read.error);};req.onerror=()=>reject(req.error);}));
 expect(stored).not.toContain('MARCADOR_FICTICIO_PRIVADO_7391');expect(stored).not.toContain(password);expect(JSON.parse(stored).cipher.length).toBeGreaterThan(100);
 await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload();await unlock(page,'Senha errada de teste');await expect(page.getByRole('alert')).toContainText('Senha incorreta');
 await unlock(page);await expect(page.getByRole('textbox',{name:'Queixa principal',exact:true})).toHaveValue('MARCADOR_FICTICIO_PRIVADO_7391');
 await context.setOffline(true);await page.reload();await unlock(page);await expect(page.getByRole('textbox',{name:'Queixa principal',exact:true})).toHaveValue('MARCADOR_FICTICIO_PRIVADO_7391');
 await page.getByRole('textbox',{name:'Queixa principal',exact:true}).fill('ALTERACAO_FICTICIA_OFFLINE');await save(page);await page.reload();await unlock(page);await expect(page.getByRole('textbox',{name:'Queixa principal',exact:true})).toHaveValue('ALTERACAO_FICTICIA_OFFLINE');
 expect(apiRequests).toEqual([]);
});
test('PWA: edições concorrentes não sobrescrevem a outra aba',async({page,context})=>{
 await createVault(page);const second=await context.newPage();await second.goto('/mobile/');await unlock(second);await expect(second.getByText('Foco na consulta')).toBeVisible();
 await page.getByRole('textbox',{name:'Queixa principal',exact:true}).fill('Primeira versão fictícia');await save(page);
 await second.getByRole('textbox',{name:'Queixa principal',exact:true}).fill('Segunda versão fictícia');await expect(second.getByRole('alert')).toContainText('Outra operação alterou o cofre');
 await expect(second.getByRole('textbox',{name:'Queixa principal',exact:true})).toHaveValue('Segunda versão fictícia');
 const third=await context.newPage();await third.goto('/mobile/');await unlock(third);await expect(third.getByRole('textbox',{name:'Queixa principal',exact:true})).toHaveValue('Primeira versão fictícia');
});
test('PWA: senha curta não cria cofre e demonstração não persiste',async({page})=>{
 await page.goto('/mobile/');await page.getByLabel('Senha do cofre',{exact:true}).fill('curta');await page.getByLabel('Confirmar senha',{exact:true}).fill('curta');await page.getByRole('button',{name:'Criar cofre de teste',exact:true}).click();await expect(page.getByRole('alert')).toContainText('12 caracteres');
 await page.getByRole('button',{name:'Usar demonstração temporária',exact:true}).click();await page.getByRole('textbox',{name:'Queixa principal',exact:true}).fill('Rascunho somente em memória');await page.reload();await expect(page.getByRole('button',{name:'Criar cofre de teste',exact:true})).toBeVisible();await page.getByRole('button',{name:'Usar demonstração temporária',exact:true}).click();await expect(page.getByRole('textbox',{name:'Queixa principal',exact:true})).toHaveValue('');
});
test('PWA: interrupção bloqueia a tela e desbloqueio preserva o atendimento',async({page})=>{
 await createVault(page);await page.getByRole('textbox',{name:'Queixa principal',exact:true}).fill('Rascunho fictício antes do bloqueio');await save(page);
 await page.evaluate(()=>{Object.defineProperty(document,'visibilityState',{configurable:true,get:()=> 'hidden'});document.dispatchEvent(new Event('visibilitychange'));});
 await expect(page.getByRole('button',{name:'Desbloquear atendimento',exact:true})).toBeVisible();
 await page.evaluate(()=>{Object.defineProperty(document,'visibilityState',{configurable:true,get:()=> 'visible'});document.dispatchEvent(new Event('visibilitychange'));});
 await page.getByRole('button',{name:'Desbloquear atendimento',exact:true}).click();await unlock(page,'Senha incorreta teste');
 await expect(page.getByRole('alert')).toContainText('Desbloqueio não concluído');await page.getByRole('button',{name:'Desbloquear atendimento',exact:true}).click();await unlock(page);
 await expect(page.getByRole('textbox',{name:'Queixa principal',exact:true})).toHaveValue('Rascunho fictício antes do bloqueio');
});