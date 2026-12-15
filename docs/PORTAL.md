# Portal de documentos · 0.5.0

[Abrir a área restrita](https://doceasy-pwa-teste-hesme.hesmeraldopgpt.chatgpt.site/mobile/). No piloto, use exclusivamente informações fictícias. A aprovação de um cadastro não certifica o sistema. A impressão clínica depende de conferência independente, liberação institucional e assinatura manual.

## Primeira utilização

1. Entre com a conta autorizada da hospedagem. A pessoa proprietária gerencia os convites de visualização no Sites. Conceda somente acesso de visualizador às pessoas autorizadas, inclusive revisores. A recuperação e os fatores de login são os da conta ChatGPT. A PWA não coleta senhas dessa conta.
2. Abra **Meu perfil**. Cadastre o nome, CRM, UF, endereço completo, telefone e, quando aplicáveis, especialidade e RQE. Para cada unidade confira nome, endereço, CEP, UF, telefone, CNES e CNPJ. A inclusão do modelo de Missão Velha e de sua marca exige confirmação dos dados e autorização. A opção inicial é **Sem estabelecimento**. Uma atualização cadastral suspende a emissão até nova análise.
3. Com a primeira entrada, a conta aparece na **Administração**. O proprietário pode revogar ou reativar o acesso interno e designar outro revisor. Remova também o acesso no Sites ao desligar alguém. O responsável pela análise deve identificar o titular por canal independente, conferir o registro ativo na [busca do CFM](https://portal.cfm.org.br/busca-medicos/), RQE, documentação e autorizações de marca e vínculo. A decisão registrada vale por até 90 dias. Não há validação automática de conselho. Ninguém aprova a própria conta. O primeiro administrador precisa de uma segunda pessoa habilitada a fazer a conferência.
4. Mantenha **Uso clínico** suspenso enquanto houver pendências de privacidade, backup, segurança ou validação local dos impressos. Somente o administrador pode registrar a liberação depois das verificações. O registro interno não substitui análise jurídica ou regulatória. O médico só pode confirmar documentos da própria conta, na data corrente de Fortaleza.
5. Em **Documentos**, use **Novo documento** sem abrir consulta. Selecione um paciente do histórico privado ou preencha manualmente. Alterações no formulário valem para esse documento. Ao trocar o paciente, o conteúdo do rascunho é reiniciado. O editor estruturado permite remover e subir itens. O texto livre e a opção de usar a metade superior de um A4 ficam no receituário simples.
6. Confira o indicador **Salvo na nuvem** antes de sair. Em outro aparelho, use **Atualizar** para buscar a versão mais recente. Se houver conflito, mantenha a aba aberta, confira a versão remota em outra aba e concilie manualmente. Alterações ainda pendentes podem ser perdidas ao fechar ou recarregar. Não existe fila clínica offline.
7. Confira a identidade do paciente, a indicação do modelo, todos os campos e todas as páginas. Após a confirmação, a via final aparece no histórico. Abra **Ver e imprimir** ou **Baixar PDF**. No iOS use Compartilhar e Imprimir. Use A4 a 100%, sem frente e verso para receitas com duas vias. Assine cada via no papel. Nenhum PDF contém assinatura eletrônica ou imagem de assinatura. Controle a fila de impressão, os downloads e as cópias locais.
8. O histórico lista os últimos 300 documentos da conta, com filtros por paciente, data e tipo. É possível restaurar revisões de rascunhos, duplicar para nova emissão e registrar cancelamento. Cancelar bloqueia o acesso comum ao PDF e preserva a versão no servidor. Não invalida por si só as cópias já entregues. A auditoria exibe até 80 eventos recentes.
9. **Ajustes** informa a versão, data do pacote e revisão de código. O navegador busca atualizações na abertura e ao voltar à janela. Salve o trabalho e feche as janelas para ativar a atualização. Nunca apague os dados do navegador para atualizar. O cofre e as consultas de demonstração anteriores ficam separados em **Ajustes**. Não são importados automaticamente.

## Impressos e limites

O gerador compartilha coordenadas, fontes, quebras de linha e margens entre prévia e PDF. A marca de rascunho permanece nos arquivos do editor. A geração definitiva usa o conteúdo salvo, vinculado ao titular verificado pelo servidor. O modelo especial conserva espaço para carimbo e assinatura e bloqueia excesso de conteúdo. A primeira via é da farmácia e a segunda do paciente. No antimicrobiano, a primeira é do paciente e a segunda fica na farmácia. O atestado só inclui CID com confirmação. O relatório usa texto do profissional.

Referências para conferência pelos responsáveis, consultadas em 15/12/2026.

- [Anvisa, modelos físicos, versão 2](https://www.gov.br/anvisa/pt-br/assuntos/medicamentos/controlados/sncr/modelos-de-receituarios) e [atualização do SNCR](https://www.gov.br/anvisa/pt-br/assuntos/noticias-anvisa/2026/inicio-de-nova-etapa-do-sncr-o-que-muda-a-partir-de-30-de-setembro). Não há notificação A/B, numeração ou emissão eletrônica integrada.
- [RDC 471/2021](https://bvsms.saude.gov.br/bvs/saudelegis/anvisa/2020/rdc0471_23_02_2021.pdf) e alterações aplicáveis. Não existe catálogo para verificar automaticamente DCB, listas, enquadramento da substância, limites de dose e duração ou prazos. O sistema não substitui a revisão do prescritor.
- [Resolução CFM 2.381/2024](https://sistemas.cfm.org.br/normas/arquivos/resolucoes/BR/2024/2381_2024.pdf). O piloto exige CPF válido ou passaporte para finalizar. Situações especiais de identificação, uso de CID, modelos e meia folha devem ser avaliadas antes da liberação.
- [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm). Antes de usar dados reais, definir controlador e operadores, base legal, retenção, atendimento ao titular, incidentes, transferências, contrato, auditoria externa e governança de acesso.

## Operação técnica

Node 24+. Instale com `npm ci` na raiz, em `apps/ios` e em `apps/portal`. O terceiro pacote isola as ferramentas de migração. Na raiz, rode `npm test`, `npm run build`, `npm run mobile:typecheck` e `npm run mobile:export:web`. Para o pacote completo, em PowerShell:

```powershell
$env:DOCEASY_PORTAL='1'
$env:DOCEASY_COMMIT=git rev-parse --short=12 HEAD
node scripts/prepare-pwa.mjs
node scripts/build-portal.mjs
node --import tsx tests/portal-browser.mjs
node --import tsx tests/portal-browser.mjs --webkit
$env:DOCEASY_PORTAL='0'
node scripts/prepare-pwa.mjs
```

O teste usa Chrome e WebKit do Playwright, servidor em loopback, identidade sintética, banco em memória e armazenamento simulado. Não publique o servidor de testes. Sem o sinalizador de portal o cliente exporta a demonstração local. O teste do portal usa a porta 3056.

Para publicar, repita a preparação com o sinalizador ativo e forneça como argumento de `scripts/build-portal.mjs` o checkout autenticado do Sites deste projeto. O script preserva o identificador e prepara Worker, manifesto e migrações. Use o fluxo de publicação privada do Sites com verificação do público. D1 usa o vínculo DB e R2 usa BUCKET. Em alterações de schema rode `npm run db:generate` em apps/portal e revise o SQL incremental. Não reaplique migrações já instaladas.

**Segredos de produção** ficam exclusivamente no ambiente do servidor. ADMIN_EMAIL é o endereço verificado do proprietário. DOCUMENT_KEY tem 32 bytes aleatórios em hexadecimal. Perder a chave impede a leitura dos dados. Não a substitua sem migração. O portal confia nos cabeçalhos de identidade somente dentro do proxy autenticado do Sites. Fora dele é necessário outro provedor confiável que remova os cabeçalhos enviados pelo visitante e injete identidade validada. Nunca exponha diretamente a API.

## Persistência, custos e pendências

O servidor usa AES-GCM com vetor aleatório e contexto por titular e objeto para perfil, e-mail, rascunho e PDF. O banco contém identificadores derivados, versões e eventos operacionais. O vínculo do PDF é gravado após a escrita do arquivo cifrado. Uma falha entre essas etapas pode deixar objeto órfão. A restauração do rascunho gera nova revisão. O histórico no mesmo banco não constitui backup independente.

O piloto reutiliza a hospedagem existente, sem contratação adicional. Quotas, retenção, custos excedentes, disponibilidade, localização dos dados, garantias contratuais e suporte a dados de saúde não foram confirmados. Não há promessa de custo zero permanente. D1 e R2 evitam provisionar outro fornecedor neste piloto. A portabilidade requer exportação protegida do banco, objetos e chaves, e adaptação da identidade. Para escala maior, avaliar banco gerenciado com restauração pontual, armazenamento com versionamento, chaves sob custódia institucional e contrato específico antes de contratar.

Pendências críticas incluem guarda recuperável de chaves, cópia cifrada independente com recuperação ensaiada, política de retenção, auditoria resistente a adulteração, monitoramento de revogações e sessões, verificação institucional dos impressos e teste de impressão em dispositivos físicos. Pendências complementares incluem paginação do histórico além da janela de 300, cadastro de pacientes independente do histórico, conciliação assistida, login adicional, suporte ampliado a perfis e recuperação da conta sob gestão da instituição. Não use dados clínicos no GitHub nem nos testes.
