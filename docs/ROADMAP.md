# Checkpoints do DocEasy

## Próximas entregas após 0.5.0

1. Verificar a sessão real autorizada, o salvamento entre dispositivos e a recuperação de acesso. Ensaiar AirPrint e a atualização de instalações existentes sem perda de dados.
2. Antes de dados reais, validar contratos e tratamento de dados, custódia e rotação de chaves, cópias independentes com restauração ensaiada, homologação de formulários, perfis e marcas. Testar falhas de rede e recuperação de arquivos órfãos.
3. Ampliar autenticação, gestão de usuários, diretório de pacientes, filtros, paginação e trilha de auditoria. Medir limites e custos antes de ampliar o público.
4. Planejar integração segura com o ChatGPT convencional para receber transcrições e organizar anamnese, exame físico, SOAP, receitas, encaminhamentos e solicitações de exames com revisão médica. Nenhuma transferência desta integração foi implementada.

## Primeira entrega

- Preparação e diagnóstico: executados; pasta original bloqueada pelo Windows. Pasta alternativa autorizada usada.
- Base visual: foco clínico, dois painéis 45/55, divisor, expansão, abas mobile, temas, texto ampliado, dashboard e navegação.
- Núcleo demonstrativo: simulação incremental, edição manual protegida, negação literal, correção explícita, incerteza e propostas de divergência.
- Fluxo clínico mínimo: seleção de paciente fictício, múltiplos atendimentos, sinais vitais com validação, registro manual, revisão e finalização imutável.
- Persistência: SQLite local, conteúdo criptografado, versões, concorrência otimista e auditoria HMAC de demonstração.
- Captação: teste de microfone sem armazenamento; transcrição real pendente.

Este checkpoint não representa a conclusão integral das fases 0 a 3. Consulte o README para os limites de segurança, retenção e offline.

## Plano após a primeira entrega (histórico; itens 1 e 2 implementados no checkpoint 2)

1. Cadastro de pacientes com validação, pesquisa, prevenção de duplicidade e acesso auditado.
2. Histórico longitudinal com antecedentes, alergias e medicamentos vinculados a registros revisados; retificação de finalizados.
3. Recuperação durável e protegida de rascunhos e conflitos antes de implementar sincronização.
4. Adaptador de transcrição real, inicialmente local ou gratuito, sem persistência de áudio e com testes em português brasileiro.
5. Agenda e documentos com validação e exportação; testes de restauração antes de declarar backup funcional.
6. Avaliar migração PostgreSQL e cliente Expo conforme necessidades reais de uso e sincronização.
7. Ensaios em dispositivos Apple reais, acessibilidade e segurança; revisão profissional/legal antes do uso clínico real.
## Checkpoint 2 · cadastro e continuidade

Implementados: cadastro completo e rápido, edição versionada, busca local autenticada, validação e duplicidades; histórico por paciente com fontes conferidas; retificações imutáveis; evolução de aferições; arquivo criptografado de conflitos e conciliação explícita por campo. A migração preserva o banco e a chave existentes. Guia: `FASE-2.md`; resultados: `VALIDACAO-FASE-2.md`.

A recuperação durável cobre rascunhos salvos e conflitos recebidos pelo servidor local. Edições ainda não recebidas, quando o servidor está indisponível, continuam em memória na aba. As fases completas de offline/sincronização, dispositivos Apple e preparação para uso real permanecem pendentes.
## Prioridade revista: iPhone e iPad

A pedido do usuário, o foco passa a ser o aplicativo nativo Apple e a transcrição. Cliente Expo, interface React Native, controlador de fala e módulo Swift Apple Speech foram implementados no código. O Windows permanece como ambiente de desenvolvimento; o usuário informou não ter Mac nem Apple Developer paga.

1. Verificação do código, exportações JavaScript e testes móveis em navegador; demonstração de interface pelo Expo Go.
2. Obter acesso a Mac/Xcode para compilar e corrigir a build nativa, validar microfone real, pt-BR local e cofre SQLCipher/Keychain. Não contratar serviços sem autorização.
3. Avaliar a qualidade da fala e o serviço com rede usando apenas conversas fictícias; não prometer suporte local para todos os aparelhos/idiomas.
4. Completar continuidade clínica nativa: aferições, retificações, recuperação protegida e sincronização explícita com o cliente Windows.
5. Somente depois, agenda, documentos e preparação independente de segurança/uso clínico.

Guia e limites atuais: `IPHONE-IPAD.md`. O desenvolvimento nativo está iniciado; a aplicação ainda não foi instalada ou comprovada em hardware Apple.

## Continuidade móvel · 05/11/2026

Aferições manuais validadas e retificações imutáveis vinculadas implementadas. Interface de revisão e histórico mostram os novos dados; cofres anteriores recebem lista vazia de complementos na leitura. Guia: CONTINUIDADE-MOVEL.md. Recuperação protegida, conciliação e sincronização continuam como próximas entregas; validação física Apple permanece pendente.


## Preparação do teste físico · 05/11/2026

Corrigidas condições de corrida na abertura/parada do ditado, liberação após falha, mensagens de ausência de fala/entrada e confirmação de parciais. Resultados repetidos reutilizam o estado visual. Pacote-fonte e script de compilação local em Mac preparados; compilação Swift, assinatura e teste físico permanecem pendentes. Consulte PREPARAR-IPHONE.md e TRANSCRICAO-TESTES.md. A conclusão dos testes Windows não representa conclusão de todas as funcionalidades do produto.


## Checkpoint PWA — 06/11/2026
PWA pública instalável pelo Safari, interface offline, cofre web criptografado por senha e regressões de transcrição. Ver docs/PWA-VALIDACAO.md e INSTALAR-PWA.md. A validação física no iPhone/iPad e os requisitos de produção continuam pendentes.

## Próximas fases propostas

1. **Central web e edição clínica.** Construir uma central de consultas com atualização em tempo real no navegador do ambulatório, edição de cada seção e cópia integral ou seletiva com revisão humana. Definir um formato de dados versionado e procedência para cada informação.
2. **Importação do ChatGPT convencional e SOAP.** Definir uma importação explícita de texto ou dados estruturados produzidos em conversa. Validar campos e autoria, apresentar prévia e organizar em Subjetivo, Objetivo, Avaliação e Plano. Não depender de uma integração com modo Work ou Codex durante o atendimento. Validar o contrato e as condições de tratamento dos dados antes de integrar pacientes reais.
3. **Identidade, armazenamento e interoperabilidade.** Avaliar contas, papéis, autenticação segura, trilha de alterações, backups e testes de recuperação. Usar banco protegido e gestão de chaves separados do GitHub. Sincronizar iPhone, iPad e computador com versão esperada, conciliação e autorização por usuário.
4. **Transcrição e assistência adaptativa.** Validar pt-BR, latência, negações, correções e interrupções em aparelhos reais. Estudar transcrição em tempo real e perguntas adaptativas de anamnese com indicação de incerteza, supervisão humana e controle explícito de qualquer processamento externo.
5. **Prontidão para piloto.** Validar acessibilidade, segurança, fluxo clínico e continuidade operacional, assim como agenda, documentos e exportação, antes de considerar uso real.
