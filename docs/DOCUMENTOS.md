# Documentos médicos na PWA

**Guia anterior da demonstração local.** Para o portal publicado e os cinco modelos atuais consulte [Portal de documentos](PORTAL.md). A demonstração é acessível pelo menu Ajustes.

Acesse [DocEasy](https://doceasy-pwa-teste-hesme.hesmeraldopgpt.chatgpt.site/mobile/) pelo computador, iPhone ou iPad. Use apenas exemplos fictícios. Se a PWA anterior estiver instalada, feche todas as abas e o aplicativo após a atualização e reabra conectado. Não limpe os dados do site, pois isso apaga o cofre.

1. Entre pela demonstração temporária ou use o cofre com senha. Escolha **Documentos**. A criação de documentos não cria consultas e não altera a consulta atual.
2. Selecione receituário simples, controle especial branco, atestado ou relatório. Escolha um paciente da PWA ou preencha manualmente. Ao trocar de cadastro, confirme o descarte do texto anterior. Alterações do formulário não atualizam a ficha.
3. Abra **Profissional e estabelecimento** para cadastrar ou selecionar perfis fictícios. A autorização declarada é uma simulação. Os perfis seguem a sessão em memória ou o cofre cifrado do navegador. O logotipo fornecido é aplicado ao modelo do Hospital Geral de Missão Velha. Não há assinatura de médico pré-carregada.
4. Preencha o conteúdo, confira todas as páginas e selecione **Baixar PDF** ou **Imprimir**. Em telas pequenas, use **Ver prévia**. Se o Safari abrir o PDF, use o menu de compartilhamento para salvá-lo. Para o modelo branco, confira as duas vias em folhas A4 separadas, sem impressão frente e verso.
5. O rascunho em memória sobrevive à navegação interna e é perdido na recarga. O arquivo exportado, as cópias compartilhadas e a fila de impressão ficam fora do cofre. Não use dados reais.

## Implementação

O cliente Expo Web em apps/ios/src/Documents.web.tsx usa pacientes do cofre aberto. Os perfis opcionais em packages/clinical-core/documentProfiles.ts são validados por Zod. O cliente nativo e o desktop Fastify mantêm seus fluxos anteriores. O cadastro do SQLite do servidor não é sincronizado com a PWA. O acesso público distribui os arquivos estáticos. A senha protege o cofre local e não representa login profissional.

O desenho A4 em pontos de documents/layout.ts alimenta a prévia e a impressão em SVG e a geração local por pdf-lib. O service worker guarda o código e a logomarca, sem guardar os PDFs ou o preenchimento. Foram usados os tamanhos e recuos do Word e as coordenadas do PDF de controle especial, com Helvetica padrão no lugar do Arial dos DOCX. O relatório usa o cabeçalho e o padrão visual do receituário simples. A marca de rascunho, os campos adicionais e a identificação individual das vias distinguem esta demonstração. A impressão depende do navegador e da impressora.

Para reproduzir, instale os dois conjuntos de dependências conforme o README. Execute npm run mobile:typecheck, npm run mobile:export:web, npm run build, npm test e npm run test:e2e. Para a versão estática HTTPS, rode node scripts/package-pwa.mjs e publique apenas o dist gerado em Entregas/doceasy-pwa-site. Não exponha a API local.

## Conferência de campos e limites regulatórios

A referência da [Anvisa para receituário físico](https://www.gov.br/anvisa/pt-br/assuntos/medicamentos/controlados/sncr/receituario-fisico) indica a versão 2 para impressões desde 18/05/2026. Comparação feita com a [receita de controle especial do catálogo vigente](https://www.gov.br/anvisa/pt-br/assuntos/medicamentos/controlados/sncr/receituario-fisico/modelos-vigentes). A versão simplificada solicitada mantém duas vias, a instituição no cabeçalho, nome do profissional, CRM/UF, endereço da unidade, identificação do paciente, prescrição, data, área ampliada de assinatura e campos do comprador. Diverge do modelo publicado ao restringir a identificação a CPF, retirar a alternativa institucional com CNPJ/CNES, o endereço próprio do profissional, a nota da farmácia e a data de impressão recomendada. Não use para dispensação. O limite de três itens é uma restrição deste protótipo. Não há validação de substância, lista, dose, prazo, quantidade por extenso ou adequação do tipo de receita.

A [Resolução CFM nº 2.381/2024](https://sistemas.cfm.org.br/normas/visualizar/resolucoes/BR/2024/2381) orientou os campos de identificação, CRM/UF, RQE quando houver, contato, endereço, data, paciente e afastamento. O campo CID do atestado depende de autorização simulada. Texto livre exige revisão humana. A conferência visual e os testes não certificam conformidade.

Antes de qualquer liberação clínica, verificar regras atuais do CFM, da vigilância sanitária local e do [SNCR](https://www.gov.br/anvisa/pt-br/assuntos/medicamentos/controlados/sncr), autorização de uso institucional, identidade e habilitação profissional, identificação do paciente e representante, consentimento, assinatura apropriada à modalidade, autenticidade e requisitos de cada documento. Validar controles de acesso por função, auditoria, gestão de chaves, armazenamento, exclusão, retenção, recuperação e privacidade. A PWA não assina, registra ou emite documentos válidos. Não há integração eletrônica ao SNCR.
