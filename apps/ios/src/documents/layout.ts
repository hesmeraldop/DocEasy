import {PDFDocument, StandardFonts, degrees, rgb} from 'pdf-lib';
import type {Profiles} from '../../../../packages/clinical-core/documentProfiles';

export const types = ['Receituário simples','Controle especial','Atestado médico','Relatório médico'] as const;
export type Kind = typeof types[number];
export function today(now=new Date()){
  return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
}
export const emptyDrug = () => ({name:'',amount:'',instructions:''});
export const newDraft = () => ({
  kind:types[0] as Kind, date:today(), patient:'', address:'', identifier:'',
  drugs:[emptyDrug()], days:'', start:today(), consent:false, cid:'', report:''
});
export type Draft = ReturnType<typeof newDraft>;
export type Input = Draft & {doctor:Profiles['professionals'][number]; facility:Profiles['facilities'][number]};
export const W=595.276, H=841.89;
export const logoPath='/mobile/icons/missao-velha.png';
const faces={regular:StandardFonts.Helvetica,bold:StandardFonts.HelveticaBold,italic:StandardFonts.HelveticaOblique};
type Face = keyof typeof faces;
type Item =
  | {type:'text';x:number;y:number;size:number;face:Face;text:string;width:number;stamp:boolean}
  | {type:'box'|'logo';x:number;y:number;width:number;height:number};
export type Sheet = Item[];
export const warning='RASCUNHO • SEM VALIDADE CLÍNICA';
const shortDate=(value:string)=>value?value.split('-').reverse().join('/'):'___/___/______';
function inWords(n:number):string{
  const units='zero um dois três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove'.split(' ');
  if(n<20)return units[n];
  if(n===100)return 'cem';
  const base=n<100?10:100;
  const names=n<100?'  vinte trinta quarenta cinquenta sessenta setenta oitenta noventa':' cento duzentos trezentos quatrocentos quinhentos seiscentos setecentos oitocentos novecentos';
  return names.split(' ')[Math.floor(n/base)]+(n%base?' e '+inWords(n%base):'');
}

export function issue(d:Input){
  if(!d.doctor.authorized || !d.facility.authorized)return 'Selecione cadastros autorizados para simulação.';
  if(!d.patient.trim()||!d.date)return 'Informe o nome do paciente e a data do documento.';
  if(d.kind===types[2])return !/^[1-9]\d{0,2}$/.test(d.days)||!d.start?'Informe o início e a duração de 1 a 999 dias.':'';
  if(d.kind===types[3])return d.report.trim()?'':'Escreva o relatório.';
  if(!d.address.trim())return 'Informe o endereço completo do paciente.';
  if(d.kind===types[1]&&(!d.identifier.trim()||d.drugs.length>3))return 'Informe CPF fictício e use até três itens no modelo especial.';
  if(!d.drugs.length||d.drugs.some(m=>!m.name.trim()||!m.amount.trim()||!m.instructions.trim()))return 'Complete o medicamento, a quantidade e a posologia de cada item.';
  return '';
}

export async function createLayout(){
  const metrics=await PDFDocument.create();
  const fonts={regular:metrics.embedStandardFont(faces.regular),bold:metrics.embedStandardFont(faces.bold),italic:metrics.embedStandardFont(faces.italic)};
  function measure(s:string,size:number,face:Face='regular'){
    try{return fonts[face].widthOfTextAtSize(s,size);}
    catch{throw new Error('Há um caractere incompatível com o PDF. Remova emojis ou símbolos especiais.');}
  }
  function wrap(value:string,max:number,size:number,face:Face){
    const lines:string[]=[];
    for(const paragraph of value.normalize().split(/\r?\n/)){
      let line='';
      for(const word of paragraph.trim().split(/\s+/)){
        const next=line?line+' '+word:word;
        if(measure(next,size,face)<=max){line=next;continue;}
        if(line)lines.push(line);
        line='';
        for(const ch of word){
          if(measure(line+ch,size,face)>max){lines.push(line);line='';}
          line+=ch;
        }
      }
      lines.push(line);
    }
    return lines;
  }
  return function layout(d:Input):Sheet[]{
    const {doctor:p,facility:f}=d;
    const crm='CRM/'+p.uf+': '+p.crm+(p.rqe?' • RQE '+p.rqe:'');
    const location=f.city+' - '+f.uf;
    const date=location+', '+(d.date?new Date(d.date+'T12:00:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'long',year:'numeric'}):'___ de __________ de ______')+'.';
    const pages:Sheet[]=[];
    let page:Sheet=[];
    function text(value:string,x:number,y:number,size=11,face:Face='regular',max=W-x-28,align:'left'|'center'|'right'='left',stamp=false){
      const s=value.trim().normalize();
      if(!s)return;
      const natural=measure(s,size,face);
      if(natural>max)size=size*max/natural;
      if(size<7.5)throw new Error('Um campo de identificação excede a largura do modelo. Abrevie o texto sem omitir dados necessários.');
      const width=measure(s,size,face);
      page.push({type:'text',text:s,x:x-(align==='center'?width/2:align==='right'?width:0),y,size,width,face,stamp});
    }
    function center(s:string,y:number,size=11,face:Face='regular',x=W/2,max=493){text(s,x,y,size,face,max,'center');}
    function box(y:number,height:number){page.push({type:'box',x:30,y,width:W-60,height});}
    function drugLines(){
      return d.drugs.map((m,i)=>[
        ...wrap((i+1)+'. '+(m.name||'Medicamento')+'  —  '+(m.amount||'Quantidade'),478,11,'bold').map(s=>({s,face:'bold' as Face})),
        ...wrap(m.instructions||'Posologia',468,11,'regular').map(s=>({s,face:'regular' as Face}))
      ]);
    }
    function drawDrug(lines:ReturnType<typeof drugLines>[number],y:number){
      for(const {s,face} of lines){text(s,face==='bold'?55:65,y,11,face);y+=15;}
      return y+9;
    }
    function begin(){
      page=[]; pages.push(page);
    }
    function logo(x:number,y:number,width:number){
      if(f.name==='Hospital Geral de Missão Velha'&&f.city==='Missão Velha'&&f.uf==='CE')
        page.push({type:'logo',x,y,width,height:width*1044/1453});
    }
    if(d.kind===types[1]){
      for(const via of ['1ª via – Retenção pela Farmácia','2ª via – Paciente']){
        begin();logo(30,15,77);
        center('RECEITA DE CONTROLE ESPECIAL',34,15.5,'bold',323,412);
        center(f.name,51,11,'bold',323,408);
        center(via+' • RASCUNHO',64,9,'bold',323);
        function section(s:string,y:number){box(y,17);center(s,y+12,10.5,'bold');}
        function field(s:string,y:number,x=30,max=535){text(s,x,y,9.8,'regular',max);}
        section('IDENTIFICAÇÃO DO EMITENTE',76);
        field('Nome do profissional: '+p.name,111);
        field('CRM/UF: '+p.crm+'/'+p.uf+(p.rqe?' • RQE '+p.rqe:''),133);
        field('Endereço completo: '+f.address+' • CEP '+f.zip,155);
        field('Cidade: '+f.city,177,30,340);field('UF: '+f.uf,177,380);
        section('IDENTIFICAÇÃO DO PACIENTE',190);
        field('NOME COMPLETO: '+d.patient,226);field('ENDEREÇO COMPLETO: '+d.address,249);
        field('CPF: '+d.identifier,272);
        section('PRESCRIÇÃO',287);
        let y=329;
        for(const lines of drugLines()){
          if(y+15*(lines.length-1)>546)throw new Error('A prescrição excede o espaço das duas vias. Revise os itens antes de gerar o PDF.');
          y=drawDrug(lines,y);
        }
        box(557,116);
        text('DATA: '+shortDate(d.date),37,574,10,'bold');
        text('IDENTIFICAÇÃO E ASSINATURA DO PRESCRITOR:',37,595,10,'bold');
        section('IDENTIFICAÇÃO DO COMPRADOR',682);
        field('NOME COMPLETO:',715);field('CPF:',734);
        field('ENDEREÇO COMPLETO:',753);field('CIDADE:',772);field('UF:',772,230);field('TELEFONE:',791);
        text('1ª via – Retenção pela Farmácia / 2ª via – Paciente',565,809,9,'bold',535,'right');
      }
    }else{
      const certificate=d.kind===types[2],report=d.kind===types[3];
      function standard(){
        begin();logo(51,19,97.8);
        const x=page.length?174:51;
        text(f.name,x,42,14,'bold',544-x);text(f.address,x,59,10.5,'regular',544-x);
        text(location+' - CEP '+f.zip,x,74,10.5,'regular',544-x);
        center(certificate?'ATESTADO MÉDICO':report?'RELATÓRIO MÉDICO':'RECEITUÁRIO MÉDICO',124,15,'bold');
        const label=certificate?'NOME DO(A) PACIENTE:':'PACIENTE:';
        const offset=51+measure(label,11,'bold')+6;
        text(label,51,157,11,'bold');
        text((d.patient||'________________________________________')+(d.identifier?' • CPF: '+d.identifier:''),offset,157,11,'regular',544-offset);
        if(!certificate){
          text('ENDEREÇO:',51,180,11,'bold');text(d.address||'________________________________________',125,180,11,'regular',419);
          if(!report)text('PRESCRIÇÃO:',51,208,11,'bold');
        }
        const y=certificate?371:report?648:594;
        text(date,544,y,11,'regular',493,'right');
        center('_______________________________________________',y+60);
        center(p.name,y+77,11,'bold');center(crm,y+93);
        center(p.address+' • '+p.contact,y+110,9);
      }
      standard();
      if(certificate){
        text('Atesto, para os devidos fins, que o(a) paciente acima identificado(a) foi submetido(a) a',71,195);
        text('atendimento médico e necessita de afastamento de suas atividades habituais por motivo de',51,212);
        text('saúde, pelo período de',51,229);
        const days=/^[1-9]\d{0,2}$/.test(d.days)?d.days:'';
        text(days?days+' ('+inWords(Number(days))+') dia(s),':'_______ (____________________) dia(s),',51,251);
        text('a contar de '+shortDate(d.start)+'.',51,269);
        text('CID (OPCIONAL):',51,301,11,'bold');text(d.consent&&d.cid?d.cid:'________________________',155,301);
        text('Preenchimento mediante autorização do paciente ou de seu representante legal, ressalvadas as hipóteses legais.',51,319,9,'italic',493);
      }else if(report){
        let y=216;
        for(const line of wrap(d.report,490,11,'regular')){
          if(y>610){standard();y=216;}
          text(line,51,y);y+=16;
        }
      }else{
        let y=235;
        for(const lines of drugLines()){
          if(lines.length>22)throw new Error('Um item excede a área de prescrição. Revise o texto.');
          if(y+15*(lines.length-1)>557){standard();y=235;}
          y=drawDrug(lines,y);
        }
      }
    }
    pages.forEach((sheet,i)=>{
      page=sheet;
      text('RASCUNHO',105,545,64,'bold',435,'left',true);
      center(warning+' • DocEasy • '+(i+1)+'/'+pages.length,825,9,'bold');
    });
    return pages;
  };
}

export async function exportPDF(sheets:Sheet[],logo:Uint8Array){
  const pdf=await PDFDocument.create();
  pdf.setTitle('DocEasy • '+warning);
  const fonts={regular:pdf.embedStandardFont(faces.regular),bold:pdf.embedStandardFont(faces.bold),italic:pdf.embedStandardFont(faces.italic)};
  const image=sheets.some(s=>s.some(i=>i.type==='logo'))?await pdf.embedPng(logo):null;
  for(const sheet of sheets){
    const out=pdf.addPage([W,H]);
    for(const item of sheet){
      const {x,y,width}=item;
      if(item.type==='text'){
        out.drawText(item.text,{x,y:H-y,font:fonts[item.face],size:item.size,...(item.stamp?{color:rgb(.6,.23,.16),opacity:.15,rotate:degrees(33)}:{})});
      }else{
        const pos={x,y:H-y-item.height,width,height:item.height};
        if(item.type==='logo'&&image)out.drawImage(image,pos);
        if(item.type==='box')out.drawRectangle({...pos,borderWidth:.65,borderColor:rgb(0,0,0)});
      }
    }
  }
  return pdf.save();
}
