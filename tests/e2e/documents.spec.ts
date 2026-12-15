import {expect,test,type Page} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {PDFDocument} from '../../apps/ios/node_modules/pdf-lib/cjs/index.js';

const action=(page:Page,name:string)=>page.getByRole('button',{name,exact:true});
async function start(page:Page){
  await page.goto('/mobile/');
  await action(page,'Usar demonstração temporária').click();
  await action(page,'Documentos').click();
  await expect(page.locator('.canvas svg')).toHaveCount(1);
}
async function download(page:Page,pages:number){
  const pending=page.waitForEvent('download');
  await action(page,'Baixar PDF').click();
  const file=await pending;
  const pdf=await PDFDocument.load(await readFile(await file.path()));
  expect(pdf.getPageCount()).toBe(pages);
  expect(pdf.getTitle()).toContain('SEM VALIDADE');
  expect(file.suggestedFilename()).not.toContain('Maria');
}
test('quatro modelos, prévia, emissão bloqueada e PDF local',async({page})=>{
  test.setTimeout(120000);
  await start(page);
  const requests:string[]=[];
  page.on('request',r=>{if(r.url().startsWith('http'))requests.push(r.method()+' '+new URL(r.url()).pathname);});
  await expect(action(page,'Baixar PDF')).toBeDisabled();
  await page.getByLabel('Cadastro neste aparelho').selectOption('p-maria');
  await expect(page.getByLabel('Nome completo',{exact:true})).toHaveValue('Maria Clara Oliveira');
  await page.getByLabel('Endereço completo',{exact:true}).fill('Rua fictícia, 100');
  await page.getByLabel('CPF, se houver').fill('000.000.000-00');
  await page.getByLabel('Medicamento, concentração e forma').fill('Item fictício');
  await page.getByLabel('Quantidade em número e por extenso').fill('01 (uma) unidade');
  await page.getByLabel('Posologia, via e duração').fill('Texto ilustrativo');
  await expect(page.locator('.canvas')).toContainText('Item fictício');
  await page.locator('summary').click();
  const facility=page.getByLabel('Estabelecimento',{exact:true});
  await expect(facility).toHaveValue('-1');
  await expect(page.locator('.canvas image')).toHaveCount(0);
  await facility.selectOption('0');
  await expect(page.locator('.canvas image')).toHaveCount(1);
  await facility.selectOption('-1');
  await expect(page.locator('.canvas image')).toHaveCount(0);
  await expect(page.locator('.canvas line')).toHaveCount(1);
  await download(page,1);
  await action(page,'Controle especial').click();
  await expect(page.locator('.canvas svg')).toHaveCount(2);
  await expect(page.locator('.canvas line')).toHaveCount(2);
  const gap=await page.locator('.canvas svg').evaluateAll(([a,b])=>b.getBoundingClientRect().top-a.getBoundingClientRect().bottom);
  expect(gap).toBeGreaterThan(0);
  await download(page,2);
  await page.evaluate(()=>{window.print=()=>document.body.setAttribute('data-print',String(document.querySelectorAll('.de-print svg').length));});
  await action(page,'Imprimir').click();
  await expect(page.locator('body')).toHaveAttribute('data-print','2');
  await action(page,'Atestado médico').click();
  await page.getByLabel('Dias de afastamento').fill('3');
  await page.getByRole('checkbox',{name:/Simular autorização/}).check();
  await page.getByLabel('CID (opcional)').fill('TESTE');
  await expect(page.locator('.canvas')).toContainText('TESTE');
  await page.getByRole('checkbox',{name:/Simular autorização/}).uncheck();
  await expect(page.locator('.canvas')).not.toContainText('TESTE');
  await download(page,1);
  await action(page,'Relatório médico').click();
  await page.getByLabel('Texto do relatório').fill('Texto fictício para teste');
  await download(page,1);
  expect(requests.filter(v=>v!=='GET /mobile/icons/missao-velha.png')).toEqual([]);
  await action(page,'Voltar').click();
  await expect(page.getByText('Foco na consulta')).toBeVisible();
});
for(const width of [390,820]){
  test('documentos responsivos, paciente manual e troca segura em '+width,async({page})=>{
    await page.setViewportSize({width,height:844});await start(page);
    await page.getByLabel('Nome completo',{exact:true}).fill('Pessoa fictícia');
    await action(page,'Atestado médico').click();
    await page.getByLabel('Dias de afastamento').fill('7');
    await action(page,'Ver prévia').click();
    await expect(page.locator('.canvas')).toContainText('7 (sete)');
    expect(await page.locator('.de-doc').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
    await action(page,'Editar').click();
    page.once('dialog',d=>d.accept());
    await page.getByLabel('Cadastro neste aparelho').selectOption('p-rafael');
    await expect(page.getByLabel('Dias de afastamento')).toHaveValue('');
    await expect(page.locator('.canvas')).not.toContainText('Pessoa fictícia');
    await action(page,'Voltar').click();
    await action(page,'Documentos').click();
    await expect(page.getByLabel('Nome completo',{exact:true})).toHaveValue('Rafael Almeida Santos');
  });
}
test('perfis de teste só são aceitos com autorização e ficam no cofre',async({page})=>{
  test.setTimeout(90000);
  await page.goto('/mobile/');
  const pass='Somente-para-teste-0123';
  await page.getByLabel('Senha do cofre',{exact:true}).fill(pass);
  await page.getByLabel('Confirmar senha',{exact:true}).fill(pass);
  await action(page,'Criar cofre de teste').click();
  await action(page,'Documentos').click();
  await page.locator('summary').click();
  for(const [type,values] of [
    ['profissional',['Profissional Fictício','000','CE','','demo@example.invalid','Endereço de teste']],
    ['estabelecimento',['Unidade fictícia','CNES teste','Rua Teste','Cidade','CE','00000-000','']]
  ] as const){
    await action(page,'+ Cadastrar '+type).click();
    const inputs=page.locator('details input:not([type=checkbox])');
    for(const [i,v] of values.entries())await inputs.nth(i).fill(v);
    await action(page,'Salvar e selecionar').click();
    await expect(page.getByRole('alert')).toContainText('autorização');
    await page.locator('details input[type=checkbox]').check();
    await action(page,'Salvar e selecionar').click();
    await expect(page.locator('.canvas')).toContainText(values[0]);
  }
  await expect(page.locator('.canvas image')).toHaveCount(0);
  await action(page,'Voltar').click();
  await expect(page.getByText('Salvo no cofre local',{exact:true})).toBeVisible();
  await page.reload();await page.getByLabel('Senha do cofre',{exact:true}).fill(pass);
  await action(page,'Desbloquear cofre').click();await action(page,'Documentos').click();
  await page.locator('summary').click();
  await expect(page.locator('details select').first()).toContainText('Profissional Fictício');
  await expect(page.locator('details select').last()).toContainText('Unidade fictícia');
});
