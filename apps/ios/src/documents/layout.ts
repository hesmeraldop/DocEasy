import {PDFDocument, StandardFonts, degrees, rgb} from 'pdf-lib';
import type {Profiles} from '../../../../packages/clinical-core/documentProfiles';

export const types = ['Receituário simples','Controle especial','Atestado médico','Relatório médico','Antimicrobianos'] as const;
export type Kind = typeof types[number];
export function today(now=new Date()){
  return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
}
export const emptyDrug = () => ({name:'',amount:'',instructions:'',strength:'',form:'',route:'',duration:''});
export const newDraft = () => ({
  kind:types[0] as Kind, date:today(), patient:'', address:'', identifier:'',
  age:'',sex:'',passport:false,free:false,body:'',half:false,drugs:[emptyDrug()], days:'', start:today(), consent:false, cid:'', report:''
});
export type Draft = ReturnType<typeof newDraft>;
export type Input = Omit<Draft,'drugs'> & {
  drugs:(Pick<Draft['drugs'][number],'name'|'amount'|'instructions'> & Partial<Draft['drugs'][number]>)[];
  doctor:Profiles['professionals'][number] & {specialty?:string};
  facility?:Profiles['facilities'][number] & {logo?:string;cnpj?:string;cnes?:string};
  portal?:boolean
};
export const W=595.276, H=841.89;
export const logoPath='/mobile/icons/missao-velha.png';
const faces={regular:StandardFonts.Helvetica,bold:StandardFonts.HelveticaBold,italic:StandardFonts.HelveticaOblique};
type Face = keyof typeof faces;
type Item =
  | {type:'text';x:number;y:number;size:number;face:Face;text:string;width:number;stamp:boolean}
  | {type:'line';x:number;y:number;width:number}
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
  if(!d.doctor.authorized || (d.facility && !d.facility.authorized))return 'Selecione cadastros autorizados para simulação.';
  if(!d.patient.trim()||!d.date)return 'Informe o nome do paciente e a data do documento.';
  if(d.kind===types[2])return !/^[1-9]\d{0,2}$/.test(d.days)||!d.start?'Informe o início e a duração de 1 a 999 dias.':'';
  if(d.kind===types[3])return d.report.trim()?'':'Escreva o relatório.';
  if(!d.address.trim())return 'Informe o endereço completo do paciente.';
  if(d.kind===types[1]&&(!d.identifier.trim()||d.drugs.length>3))return 'Informe o documento de identificação e use até três itens no modelo especial.';
  if(d.kind===types[4]&&(!d.age.trim()||!d.sex))return 'Informe a idade e o sexo do paciente.';
  if(d.free&&d.kind===types[0])return d.body.trim()?'':'Escreva a prescrição.';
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
  return function layout(d:Input,printId?:string):Sheet[]{
    const {doctor:p,facility:f}=d;
    const anti=d.kind===types[4], half=d.half&&d.kind===types[0];
    const idLabel=d.passport?'Passaporte: ':'CPF: ';
    const part=half?H/2:H;
    const crm='CRM/'+p.uf+': '+p.crm+(p.rqe?' • RQE '+p.rqe:'');
    const location=f?f.city+' - '+f.uf:'';
    const date=(location?location+', ':'')+(d.date?new Date(d.date+'T12:00:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'long',year:'numeric'}):'___ de __________ de ______')+'.';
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
    const special=d.kind===types[1];
    const left=special?30:51, right=special?W-30:544;
    const prescriptionWidth=right-left;
    const fontSize=11, lineHeight=15, gap=6, minRule=18;
    function drugLines(){
      return d.drugs.map((drug,index)=>{
        const quantities=wrap(drug.amount.trim()||'Quantidade',prescriptionWidth*.42,fontSize,'bold');
        const quantityWidth=Math.max(...quantities.map(value=>measure(value,fontSize,'bold')));
        const names=wrap((index+1)+'. '+[drug.name.trim()||'Medicamento',drug.strength,drug.form].filter(Boolean).join(' • '),
          prescriptionWidth-quantityWidth-2*gap-minRule,fontSize,'bold');
        const instructions=wrap([drug.instructions||'Posologia',drug.route,drug.duration].filter(Boolean).join(' • '),prescriptionWidth-10,fontSize,'regular');
        return {names,quantities,instructions,lineCount:names.length+quantities.length-1+instructions.length};
      });
    }
    function drawDrug(drug:ReturnType<typeof drugLines>[number],y:number){
      drug.names.forEach((name,index)=>text(name,left,y+index*lineHeight,fontSize,'bold',prescriptionWidth));
      const ruleY=y+(drug.names.length-1)*lineHeight;
      const start=left+measure(drug.names[drug.names.length-1],fontSize,'bold')+gap;
      const end=right-measure(drug.quantities[0],fontSize,'bold')-gap;
      page.push({type:'line',x:start,y:ruleY-3.5,width:end-start});
      drug.quantities.forEach((quantity,index)=>text(quantity,right,ruleY+index*lineHeight,fontSize,'bold',prescriptionWidth,'right'));
      drug.instructions.forEach((instruction,index)=>
        text(instruction,left+10,ruleY+(drug.quantities.length+index)*lineHeight,fontSize,'regular',prescriptionWidth-10));
      return y+drug.lineCount*lineHeight+9;
    }
    function begin(){
      page=[]; pages.push(page);
    }
    function logo(x:number,y:number,width:number){
      if(d.portal?f?.logo:f?.name==='Hospital Geral de Missão Velha'&&f.city==='Missão Velha'&&f.uf==='CE')
        page.push({type:'logo',x,y,width,height:width*1044/1453});
    }
    if(d.kind===types[1]){
      for(const via of ['1ª via – Retenção pela Farmácia','2ª via – Paciente']){
        begin();logo(30,15,77);
        center('RECEITA DE CONTROLE ESPECIAL',34,15.5,'bold',323,412);
        if(f)center(f.name,51,11,'bold',323,408);
        center(via+(printId?'':' • RASCUNHO'),64,9,'bold',323);
        function section(s:string,y:number){box(y,17);center(s,y+12,10.5,'bold');}
        function field(s:string,y:number,x=30,max=535){text(s,x,y,9.8,'regular',max);}
        section('IDENTIFICAÇÃO DO EMITENTE',76);
        field('Nome do profissional: '+p.name,111);
        field('CRM/UF: '+p.crm+'/'+p.uf+(p.rqe?' • RQE '+p.rqe:''),133);
        if(d.portal){
          field('Endereço profissional: '+p.address,153);
          field('Telefone: '+p.contact+(f?' • '+location+(f.cnes?' • CNES '+f.cnes:f.cnpj?' • CNPJ '+f.cnpj:''):''),174);
        }else if(f){
          field('Endereço completo: '+f.address+' • CEP '+f.zip,155);
          field('Cidade: '+f.city,177,30,340);field('UF: '+f.uf,177,380);
        }else{
          field('Endereço profissional: '+p.address,155);
        }
        section('IDENTIFICAÇÃO DO PACIENTE',190);
        field('NOME COMPLETO: '+d.patient,226);field('ENDEREÇO COMPLETO: '+d.address,249);
        field(idLabel+d.identifier,272);
        section('PRESCRIÇÃO',287);
        let y=329;
        for(const lines of drugLines()){
          if(y+lineHeight*(lines.lineCount-1)>546)throw new Error('A prescrição excede o espaço das duas vias. Revise os itens antes de gerar o PDF.');
          y=drawDrug(lines,y);
        }
        box(557,116);
        text('DATA: '+shortDate(d.date),37,574,10,'bold');
        text('IDENTIFICAÇÃO E ASSINATURA DO PRESCRITOR:',37,595,10,'bold');
        section('IDENTIFICAÇÃO DO COMPRADOR',682);
        field('NOME COMPLETO:',715);field(d.portal?'CPF ou passaporte (estrangeiro):':'CPF:',734);
        field('ENDEREÇO COMPLETO:',753);field('CIDADE:',772);field('UF:',772,230);field('TELEFONE:',791);
        text('1ª via – Retenção pela Farmácia / 2ª via – Paciente',565,809,9,'bold',535,'right');
      }
    }else{
      const certificate=d.kind===types[2],report=d.kind===types[3];
      let via='';
      function standard(){
        begin();logo(51,half?8:19,half?72:97.8);
        if(f){
          const x=page.length?174:51;
          text(f.name,x,half?22:42,14,'bold',544-x);text(f.address,x,half?36:59,10.5,'regular',544-x);
          text(location+' - CEP '+f.zip,x,half?49:74,10.5,'regular',544-x);
        }
        center(certificate?'ATESTADO MÉDICO':report?'RELATÓRIO MÉDICO':anti?'RECEITUÁRIO DE ANTIMICROBIANOS':'RECEITUÁRIO MÉDICO',half?72:124,15,'bold');
        if(anti)center(via,139,9,'bold');
        const label=certificate?'NOME DO(A) PACIENTE:':'PACIENTE:';
        const offset=51+measure(label,11,'bold')+6;
        text(label,51,half?93:157,11,'bold');
        text((d.patient||'________________________________________')+(d.identifier?' • '+idLabel+d.identifier:''),offset,half?93:157,11,'regular',544-offset);
        if(!certificate){
          text('ENDEREÇO:',51,half?109:180,11,'bold');text(d.address||'________________________________________',125,half?109:180,11,'regular',419);
          if(anti)text('IDADE: '+d.age+'     SEXO: '+d.sex,51,201);
          if(!report)text('PRESCRIÇÃO:',51,half?130:anti?223:208,11,'bold');
        }
        const y=half?284:certificate?371:report?648:594;
        text(date,544,y,11,'regular',493,'right');
        center('_______________________________________________',y+60);
        center(p.name,y+77,11,'bold');center(crm,y+93);
        center(p.address+' • '+p.contact,y+110,9);if(p.specialty)center(p.specialty,y+122,9);
      }
      for(const copy of (anti?['1ª via – Paciente','2ª via – Retenção pela Farmácia']:[''])){
      via=copy;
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
        const top=half?150:anti?247:235, bottom=half?263:557;
        let y=top;
        if(d.free&&d.kind===types[0]){
          for(const line of wrap(d.body,490,11,'regular')){
            if(y>bottom){standard();y=top;}
            text(line,51,y);y+=16;
          }
        }else for(const lines of drugLines()){
          const height=lineHeight*(lines.lineCount-1);
          if(height>bottom-top)throw new Error('Um item excede a área de prescrição. Use A4 completo ou revise o texto.');
          if(y+height>bottom){standard();y=top;}
          y=drawDrug(lines,y);
        }
      }
      }
    }
    pages.forEach((sheet,i)=>{
      page=sheet;
      if(!printId)text('RASCUNHO',half?163:105,half?307:545,half?46:64,'bold',435,'left',true);
      const footer=printId?'Via para assinatura manuscrita • Sem assinatura eletrônica • '+printId:warning+' • DocEasy';
      center(footer+' • '+(i+1)+'/'+pages.length,part-(half?6:16),half?8:9,'bold');
    });
    return pages;
  };
}

export async function exportPDF(sheets:Sheet[],logo:Uint8Array){
  const pdf=await PDFDocument.create();
  pdf.setTitle('DocEasy • '+(sheets.some(sheet=>sheet.some(i=>i.type==='text'&&i.stamp))?warning:'Impressão para assinatura manuscrita'));
  const fonts={regular:pdf.embedStandardFont(faces.regular),bold:pdf.embedStandardFont(faces.bold),italic:pdf.embedStandardFont(faces.italic)};
  const image=sheets.some(s=>s.some(i=>i.type==='logo'))?await pdf.embedPng(logo):null;
  for(const sheet of sheets){
    const out=pdf.addPage([W,H]);
    for(const item of sheet){
      const {x,y,width}=item;
      if(item.type==='text'){
        out.drawText(item.text,{x,y:H-y,font:fonts[item.face],size:item.size,...(item.stamp?{color:rgb(.6,.23,.16),opacity:.15,rotate:degrees(33)}:{})});
      }else if(item.type==='line'){
        out.drawLine({start:{x,y:H-y},end:{x:x+width,y:H-y},thickness:.65,color:rgb(0,0,0)});
      }else{
        const pos={x,y:H-y-item.height,width,height:item.height};
        if(item.type==='logo'&&image)out.drawImage(image,pos);
        if(item.type==='box')out.drawRectangle({...pos,borderWidth:.65,borderColor:rgb(0,0,0)});
      }
    }
  }
  return pdf.save();
}
