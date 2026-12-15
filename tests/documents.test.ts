import {describe,it,expect,beforeAll} from 'vitest';
import {readFileSync} from 'node:fs';
import {createLayout,newDraft,issue,exportPDF,warning,types,W,H} from '../apps/ios/src/documents/layout';
import {demoMobileVault,mobileVaultSchema} from '../packages/clinical-core/mobile';
import {sampleProfiles} from '../packages/clinical-core/documentProfiles';
import {PDFDocument} from '../apps/ios/node_modules/pdf-lib/cjs/index.js';

const example={...newDraft(),doctor:sampleProfiles.professionals[0],facility:sampleProfiles.facilities[0],
  age:'32 anos',sex:'Feminino',patient:'Exemplo fictício',identifier:'000.000.000-00',address:'Rua de Exemplo, 1',days:'23',report:'Exemplo de relatório',
  drugs:[{name:'Produto fictício',amount:'01 (uma) unidade',instructions:'Exemplo de posologia.'}]};
let draw:Awaited<ReturnType<typeof createLayout>>;
beforeAll(async()=>{draw=await createLayout();});
describe('Documentos de demonstração',()=>{
  it.each(types)('valida o A4 e a marca de rascunho em %s',async kind=>{
    const data={...example,kind};
    expect(issue(data)).toBe('');
    const sheets=draw(data);
    expect(sheets).toHaveLength(kind===types[1]||kind===types[4]?2:1);
    const logo=readFileSync('apps/ios/src/documents/missao-velha.png');
    const pdf=await PDFDocument.load(await exportPDF(sheets,logo));
    expect(pdf.getPageCount()).toBe(sheets.length);
    for(const [i,sheet] of sheets.entries()){
      expect(pdf.getPage(i).getSize()).toEqual({width:W,height:H});
      expect(sheet.some(v=>v.type==='text'&&v.stamp)).toBe(true);
      expect(JSON.stringify(sheet)).toContain(warning);
      expect(sheet.some(v=>v.type==='logo')).toBe(true);
      if(kind===types[1])expect(JSON.stringify(sheet)).toContain((i+1)+'ª via – '+(i?'Paciente':'Retenção'));
      for(const v of sheet){expect(v.x).toBeGreaterThan(0);expect(v.x+v.width).toBeLessThan(W);expect(v.y).toBeLessThan(H);}
    }
  },20000);
  it.each(types)('permite %s sem estabelecimento',async kind=>{
    const data={...example,kind,facility:undefined};
    expect(issue(data)).toBe('');
    const sheets=draw(data);
    for(const sheet of sheets){
      expect(sheet.some(item=>item.type==='logo')).toBe(false);
      expect(JSON.stringify(sheet)).not.toContain(example.facility.name);
      expect(JSON.stringify(sheet)).not.toContain(example.facility.address);
    }
    const pdf=await PDFDocument.load(await exportPDF(sheets,new Uint8Array()));
    expect(pdf.getPageCount()).toBe(sheets.length);
  });
  it.each([types[0],types[1]])('alinha a quantidade à margem e preenche o intervalo em %s',kind=>{
    const name='Medicamento com um nome comprido '.repeat(4).trim();
    const amount='Quantidade extensa para testar quebra de linha '.repeat(2).trim();
    for(const sheet of draw({...example,kind,drugs:[{name,amount,instructions:'Posologia de teste'}]})){
      const line=sheet.find(item=>item.type==='line')!;
      const quantity=sheet.find(item=>item.type==='text'&&item.text.startsWith('Quantidade extensa'))!;
      expect(line.width).toBeGreaterThanOrEqual(17.99);
      expect(line.x+line.width).toBeCloseTo(quantity.x-6);
      expect(quantity.x+quantity.width).toBeCloseTo(kind===types[1]?W-30:544);
    }
  });
  it('respeita os campos reduzidos e o espaço de carimbo nas duas vias',()=>{
    for(const page of draw({...example,kind:types[1]})){
      const text=page.flatMap(i=>i.type==='text'?[i.text]:[]);
      expect(text.filter(v=>v.startsWith('CPF:'))).toHaveLength(2);
      expect(text).toContain('Nome do profissional: '+example.doctor.name);
      expect(text).toContain('CRM/UF: 00000/CE');
      expect(text.join(' ')).not.toMatch(/PASSAPORTE|CNPJ|CNES|opcional|DATA DE IMPRESSÃO|Formulário em branco|Nome da instituição|\bOU\b/i);
      expect(page.some(i=>i.type==='box'&&i.height>=116)).toBe(true);
    }
  });
  it('inclui CID apenas com autorização e escreve os dias',()=>{
    const draft={...example,kind:types[2],cid:'TESTE-CID'};
    expect(JSON.stringify(draw(draft))).not.toContain(draft.cid);
    const text=JSON.stringify(draw({...draft,consent:true}));
    expect(text).toContain(draft.cid);expect(text).toContain('vinte e três');
    expect(issue({...draft,days:'0'})).toBeTruthy();
  });
  it('separa páginas sem truncar e impede estouro de via especial',()=>{
    const report=draw({...example,kind:types[3],report:'linha\n'.repeat(70)+'FIM'});
    expect(report.length).toBeGreaterThan(1);expect(JSON.stringify(report.at(-1))).toContain('FIM');
    const drugs=Array(3).fill({...example.drugs[0],instructions:'Linha fictícia.\n'.repeat(9)});
    expect(draw({...example,drugs}).length).toBeGreaterThan(1);
    expect(()=>draw({...example,drugs,kind:types[1]})).toThrow(/espaço/);
    expect(issue({...example,identifier:'',kind:types[1]})).toBeTruthy();
    expect(()=>draw({...example,patient:'😊'})).toThrow(/caractere/);
  });
  it('aceita cofre anterior e rejeita perfis sem autorização simulada',()=>{
    const old=demoMobileVault();
    expect(mobileVaultSchema.parse(old)).toEqual(old);
    expect(mobileVaultSchema.parse({...old,profiles:sampleProfiles}).profiles).toEqual(sampleProfiles);
    const profiles={...sampleProfiles,professionals:[{...example.doctor,authorized:false}]};
    expect(mobileVaultSchema.safeParse({...old,profiles}).success).toBe(false);
  });
});
