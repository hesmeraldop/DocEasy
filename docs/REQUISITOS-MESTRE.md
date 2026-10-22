# DOCEASY — PROMPT MESTRE UNIFICADO
## Desenvolvimento de um prontuário eletrônico inteligente com IA
**Versão:** 1.0  
**Ambiente:** Windows 11 + aplicativo Codex  
**Plataformas:** Windows Web, iPhone e iPad  
**Orçamento inicial:** R$ 0  
**Layout oficial:** Opção 2 — Foco na Consulta

---

# 1. SUA MISSÃO

Atue como uma equipe sênior de desenvolvimento de software, arquitetura de sistemas, experiência do usuário, inteligência artificial, segurança da informação e informática médica.

Sua missão é **planejar, construir, executar, testar e aperfeiçoar o DocEasy**, um prontuário eletrônico inteligente para uso inicial de um único médico generalista brasileiro.

O DocEasy deverá ser um sistema clínico completo, não apenas um transcritor ou gerador de anamnese.

Seu principal diferencial será acompanhar uma consulta médica por meio do microfone, transcrever a conversa e organizar automaticamente as informações em uma anamnese clínica estruturada, adaptativa e editável.

O sistema deverá incluir cadastro de pacientes, histórico longitudinal, agenda, atendimentos, diagnósticos, prescrições, exames, documentos, anexos, gráficos e funcionalidades de IA.

**Prioridades absolutas:**

1. Funcionalidade clínica.
2. Fidelidade das informações.
3. Segurança e privacidade.
4. Interface intuitiva.
5. Baixo custo.
6. Funcionamento offline.
7. Facilidade de manutenção e expansão.

O projeto deverá começar gratuitamente, com dados fictícios, e evoluir progressivamente.

Não implemente funcionalidades apenas visualmente: cada módulo deverá possuir comportamento real, persistência, validação e testes, de acordo com a fase de desenvolvimento.

Não declare que o sistema está pronto para uso clínico real apenas porque os testes funcionais passaram.

---

# 2. CONTEXTO DO PROJETO

## 2.1 Usuário inicial

- Um único médico generalista.
- Uso pessoal.
- Possibilidade de expansão para outros médicos no futuro.
- Comercialização apenas em uma etapa muito posterior.
- Não implementar arquitetura multiempresa complexa agora.
- Preparar separação lógica suficiente para expansão futura.

## 2.2 Ambiente de desenvolvimento

- Windows 11.
- Aplicativo Codex instalado no computador.
- Computador básico, sem GPU dedicada.
- Desenvolvimento acompanhado visualmente pelo navegador.
- Instalação automática de dependências quando autorizada.
- Execução autônoma das tarefas aprovadas.
- Checkpoints periódicos.
- Testes automatizados e correção de erros.

## 2.3 Dispositivos finais

- Computador Windows, por navegador.
- iPhone 15 Pro Max.
- iPad de 9ª geração.

A interface deverá ser responsiva, com experiência apropriada para mouse, teclado e toque.

## 2.4 Orçamento

Orçamento inicial de R$ 0 por mês.

Priorizar:

- Software livre.
- Ferramentas locais.
- Bibliotecas gratuitas.
- Modelos simulados.
- Serviços gratuitos quando realmente disponíveis e adequados.

Não exigir contratação de APIs, hospedagem ou serviços pagos para executar o primeiro protótipo.

Se uma funcionalidade depender de pagamento, implementar uma alternativa gratuita ou simulada e documentar a limitação.

Nunca ativar cobrança sem aprovação explícita.

---

# 3. REGRAS DE EXECUÇÃO DO CODEX

Você deverá:

1. Inspecionar o ambiente antes de instalar ferramentas.
2. Identificar dependências existentes.
3. Criar uma arquitetura simples, modular e sustentável.
4. Implementar por etapas.
5. Executar o sistema frequentemente.
6. Abrir e testar a interface no navegador quando o ambiente permitir.
7. Executar testes automatizados.
8. Corrigir falhas identificadas.
9. Registrar limitações reais.
10. Informar o que foi efetivamente concluído.

Não faça alterações destrutivas sem autorização.

Não publique repositórios ou aplicativos sem aprovação.

Não crie contas externas ou recursos pagos automaticamente.

Não utilize dados reais de pacientes durante o desenvolvimento.

Não invente resultados de testes, screenshots ou verificações de segurança.

Se uma ferramenta ou capacidade não estiver disponível, informe e apresente a alternativa viável.

---

# 4. ARQUITETURA RECOMENDADA

## 4.1 Frontend

Preferencialmente:

- React Native.
- Expo.
- TypeScript.
- Expo Router.
- React Native Web.
- Componentes reutilizáveis.
- Design system centralizado.
- Validação de formulários.
- Gerenciamento de estado apropriado.
- Suporte a temas.
- Interface responsiva.

## 4.2 Backend

Preferencialmente:

- Node.js.
- TypeScript.
- Fastify.
- APIs REST.
- WebSocket quando necessário.
- Validação de entrada e saída.
- Autenticação e autorização no servidor.
- Serviços separados por domínio.

## 4.3 Banco de dados

- PostgreSQL como banco principal.
- Prisma ou alternativa equivalente.
- Migrações versionadas.
- Relacionamentos e restrições de integridade.
- Transações para operações críticas.
- Índices para buscas frequentes.

Para o desenvolvimento local, o Codex poderá recomendar Docker ou outra configuração leve.

## 4.4 Organização do código

Preferir monorepositório:

apps/
- web-mobile
- api

packages/
- ui
- clinical-core
- ai
- sync
- validation
- shared

docs/
tests/
scripts/

Adapte a estrutura quando tecnicamente justificado.

Não introduza microsserviços sem necessidade.

## 4.5 Independência de fornecedores

Criar interfaces abstratas para:

- Inteligência artificial.
- Transcrição.
- Armazenamento de anexos.
- Banco de dados.
- Sincronização.
- Notificações.
- Exportação de documentos.

A troca de fornecedor não deverá exigir reconstrução da aplicação.

---

# 5. IDENTIDADE VISUAL

**Nome:** DocEasy.

O nome poderá ser utilizado na interface, documentação e código, mas a marca definitiva poderá ser revisada antes da publicação comercial.

## 5.1 Estilo

O design deverá ser:

- Minimalista.
- Inspirado na organização visual dos aplicativos Apple.
- Profissional.
- Moderno.
- Discreto.
- Legível.
- Sem excesso de elementos.
- Adequado ao uso médico durante consultas.

Utilizar:

- Espaçamento consistente.
- Bordas suaves.
- Tipografia clara.
- Ícones coerentes.
- Cores funcionais.
- Estados visuais explícitos.
- Animações discretas.

## 5.2 Temas

- Tema claro.
- Tema escuro.
- Acompanhamento automático do sistema.
- Alternância manual.

## 5.3 Acessibilidade

Implementar:

- Ajuste de tamanho do texto.
- Contraste adequado.
- Botões acessíveis.
- Navegação por teclado.
- Indicadores de foco.
- Suporte a leitores de tela quando aplicável.
- Áreas de toque adequadas.
- Layout responsivo.

---

# 6. LAYOUT OFICIAL — OPÇÃO 2: FOCO NA CONSULTA

**Esta é a decisão visual definitiva.**

O layout de consulta deverá priorizar a transcrição e a anamnese.

Não utilizar menu lateral permanente durante o atendimento.

O sistema terá navegação geral para dashboard, agenda, pacientes e documentos, mas a abertura de uma consulta ativará um **modo de foco clínico**.

## 6.1 Cabeçalho

Exibir:

- Logo DocEasy.
- Nome do paciente.
- Idade e identificação relevante.
- Tipo de atendimento.
- Estado da consulta.
- Atalhos para histórico, exames, prescrições e documentos.
- Menu de ações adicionais.
- Indicadores discretos de salvamento e conexão.

## 6.2 Área principal

Dois painéis lado a lado.

### Painel esquerdo — Transcrição

Exibir:

- Conversa transcrita.
- Identificação provável do interlocutor.
- Horários dos trechos.
- Trechos em processamento.
- Correções manuais.
- Estado do microfone.
- Estado da conexão.
- Qualidade aproximada do áudio.
- Tempo decorrido.
- Controles de gravação.

Controles obrigatórios:

- Iniciar.
- Pausar.
- Retomar.
- Encerrar.

Permitir rolagem automática, mas não forçar a tela para baixo quando o médico estiver lendo um trecho anterior.

### Painel direito — Anamnese IA

Exibir campos clínicos estruturados e editáveis.

A anamnese deverá ser atualizada progressivamente pela IA.

O médico poderá editar qualquer campo sem interromper a transcrição.

A IA não poderá sobrescrever silenciosamente alterações manuais.

As atualizações deverão ser discretas, sem reorganização inesperada dos campos.

## 6.3 Proporções

No desktop:

- Transcrição: aproximadamente 45%.
- Anamnese: aproximadamente 55%.

Implementar divisor arrastável.

Permitir ampliar ou recolher painéis.

## 6.4 Sugestões da IA

As sugestões de investigação deverão aparecer em:

- Painel contextual recolhível; ou
- Aba específica.

Não manter permanentemente uma terceira coluna que reduza a área clínica principal.

## 6.5 Rodapé

Exibir:

- Estado de salvamento.
- Estado de sincronização.
- Pendências.
- Ação de revisão.
- Acesso à finalização.

## 6.6 Windows

- Dois painéis redimensionáveis.
- Atalhos de teclado.
- Navegação fluida por mouse.
- Boa utilização de monitores grandes.
- Possibilidade de tela ampliada.

## 6.7 iPad

- Dois painéis em orientação horizontal, quando houver espaço.
- Alternância para painel único.
- Controles apropriados para toque.
- Compatibilidade com teclado virtual.
- Boa visualização com o iPad em suporte inclinado.

## 6.8 iPhone

- Uma coluna.
- Abas para transcrição e anamnese.
- Controles de gravação sempre acessíveis.
- Indicador persistente de captação.
- Acesso rápido ao histórico e à revisão.
- Respeito às áreas seguras da tela.

---

# 7. DASHBOARD

Criar dashboard personalizável com:

- Agenda.
- Próximos pacientes.
- Pacientes recentes.
- Atendimentos em andamento.
- Consultas aguardando revisão.
- Pendências.
- Tarefas.
- Indicadores.
- Atalhos.

O dashboard não precisa reproduzir o layout de dois painéis da consulta.

Ele poderá utilizar cartões e seções organizadas.

---

# 8. CADASTRO DE PACIENTES

Implementar cadastro com:

- Identificador interno.
- Nome completo.
- Nome social, quando aplicável.
- Data de nascimento.
- Idade calculada.
- Sexo e dados clínicos pertinentes.
- CPF opcional.
- Telefone.
- E-mail.
- Endereço.
- Contato de emergência.
- Responsável legal quando aplicável.
- Observações administrativas.

Implementar validação e prevenção de duplicidades.

Permitir cadastro rápido durante atendimento sem agendamento.

---

# 9. AGENDA

Implementar agenda interna com:

- Visualização diária.
- Visualização semanal.
- Visualização mensal.
- Agendamentos.
- Retornos.
- Reagendamentos.
- Cancelamentos.
- Status dos atendimentos.
- Duração prevista.
- Observações.

Permitir iniciar consultas sem agendamento.

Preparar integração futura com Google Calendar, mas não implementá-la inicialmente.

---

# 10. HISTÓRICO LONGITUDINAL

Cada paciente deverá possuir um prontuário longitudinal com:

- Dados de identificação.
- Lista de problemas.
- Antecedentes.
- Alergias.
- Medicamentos em uso.
- Diagnósticos.
- Consultas anteriores.
- Exames.
- Prescrições.
- Documentos.
- Anexos.
- Gráficos clínicos.
- Resumos clínicos quando a IA estiver disponível.

Cada atendimento deverá ser um registro independente vinculado ao paciente.

Permitir múltiplos atendimentos abertos e alternância entre eles.

---

# 11. TIPOS DE ATENDIMENTO

Suportar:

- Consultas ambulatoriais.
- Retornos.
- Urgências.
- Visitas domiciliares.
- Teleconsultas.

Criar campos específicos quando necessário.

A modalidade de teleconsulta não deverá ser apresentada como regulatoriamente pronta sem verificação adicional.

---

# 12. FLUXO COMPLETO DA CONSULTA

O fluxo será:

1. Selecionar ou cadastrar paciente.
2. Abrir atendimento.
3. Escolher modalidade.
4. Visualizar tela de foco clínico.
5. Iniciar captação, quando desejado.
6. Acompanhar transcrição.
7. Acompanhar preenchimento da anamnese.
8. Corrigir informações.
9. Registrar exame físico.
10. Registrar diagnósticos e condutas.
11. Preparar prescrições e documentos.
12. Encerrar captação.
13. Abrir revisão final.
14. Conferir pendências.
15. Confirmar finalização.

Permitir consulta inteiramente manual, sem gravação ou IA.

A consulta não deverá depender da disponibilidade do motor de transcrição.

---

# 13. CAPTAÇÃO DE ÁUDIO

O médico utilizará principalmente o microfone do iPad ou iPhone colocado sobre a mesa.

No desenvolvimento, utilizar o microfone real do computador Windows com conversas fictícias.

Requisitos:

- Captar áudio.
- Transmitir temporariamente para processamento.
- Exibir estado de gravação.
- Permitir pausa e retomada.
- Encerrar a sessão.
- Detectar interrupções.
- Informar falhas.

**Não armazenar gravações de áudio.**

Não criar arquivos de áudio persistentes.

Não incluir áudio em:

- Banco de dados.
- Logs.
- Backups.
- Telemetria.
- Anexos automáticos.

Utilizar buffers temporários em memória e descartá-los após processamento.

Se a internet cair e não houver motor local, informar que a transcrição está indisponível.

Não criar fila persistente de áudio para envio posterior.

---

# 14. TRANSCRIÇÃO

Criar arquitetura com motores intercambiáveis:

- Motor simulado.
- Motor remoto.
- Alternativa local futura.

Priorizar português brasileiro.

Considerar terminologia médica.

Exibir:

- Texto progressivo.
- Horários.
- Interlocutores prováveis.
- Incertezas.
- Correções manuais.

A identificação automática de médico e paciente poderá falhar.

Permitir corrigir a identificação e atualizar os registros relacionados.

Não presumir que um único microfone sempre conseguirá separar os interlocutores corretamente.

A aplicação deverá continuar funcional mesmo sem diarização automática.

---

# 15. RETENÇÃO DA TRANSCRIÇÃO

Não manter permanentemente a transcrição integral.

Separar:

1. Transcrição temporária de trabalho.
2. Trechos textuais clinicamente relevantes incorporados ao prontuário.

Após a revisão:

- Preservar informações clínicas necessárias.
- Preservar trechos relevantes vinculados à anamnese.
- Eliminar o conteúdo transitório não incorporado conforme política definida.
- Manter os registros obrigatórios de auditoria.
- Preservar a integridade documental.

Projetar a retenção considerando servidor, armazenamento offline, backups e fornecedores externos.

Não prometer exclusão imediata de cópias sob controle de terceiros sem verificar suas políticas.

---

# 16. ANAMNESE ADAPTATIVA POR IA

Este será o módulo principal do DocEasy.

A IA deverá transformar a conversa em uma anamnese clínica estruturada.

**Priorizar precisão.**

Meta inicial: atualizar a anamnese aproximadamente a cada 10–20 segundos, quando tecnicamente possível.

## 16.1 Estrutura clínica central

- Identificação.
- Queixa principal.
- História da doença atual.
- Antecedentes pessoais.
- Antecedentes cirúrgicos.
- Antecedentes familiares.
- Medicamentos em uso.
- Alergias.
- Hábitos.
- Revisão de sistemas.
- Exame físico.
- Diagnósticos registrados.
- Conduta registrada.
- Plano de acompanhamento.

## 16.2 Adaptação

Adaptar campos conforme:

- Especialidade.
- Faixa etária.
- Queixa.
- Contexto.
- Modalidade de atendimento.

Permitir:

- Seleção manual de especialidade.
- Adaptação automática.
- Modelos editáveis.
- Criação de modelos próprios.
- Favoritos.

Preparar modelos para diferentes especialidades, sem tentar implementar todos os modelos detalhados na primeira fase.

---

# 17. REGRAS DE FIDELIDADE CLÍNICA

A IA deverá:

- Registrar apenas informações sustentadas pela conversa ou por dados clínicos explicitamente disponíveis.
- Diferenciar afirmação, negação, incerteza e informação não investigada.
- Reconhecer correções posteriores.
- Detectar contradições.
- Preservar cronologia.
- Evitar duplicidade.
- Não inventar sintomas.
- Não inventar achados de exame físico.
- Não inventar antecedentes.
- Não inventar diagnósticos.
- Não presumir normalidade.
- Não substituir alterações manuais.
- Não finalizar consultas.

Cada informação estruturada deverá possuir, quando aplicável:

- Identificador.
- Campo.
- Valor.
- Origem.
- Trecho textual associado.
- Horário.
- Estado de revisão.
- Grau de incerteza.
- Versão.
- Indicador de edição manual.

Implementar saídas estruturadas validadas.

Criar testes específicos de negação, correção, contradição e ambiguidade.

---

# 18. SUGESTÕES CLÍNICAS

**Decisão atual: sugestões gerais de investigação.**

A IA poderá sugerir perguntas adicionais relevantes para completar a anamnese.

Exemplo:

Se o paciente mencionar cefaleia, a IA poderá sugerir investigar início, intensidade, sintomas associados e sinais de alerta.

Essas sugestões deverão aparecer separadas dos dados documentados.

Não gerar automaticamente hipóteses diagnósticas, prescrições ou condutas como recomendações clínicas definitivas.

Se o médico mencionar um diagnóstico ou conduta durante a consulta, o sistema poderá organizá-lo como rascunho para revisão.

Qualquer ampliação futura da autonomia clínica deverá ser explicitamente aprovada.

---

# 19. MODELOS DE IA E CUSTOS

Implementar estratégia híbrida:

- Modelo simulado gratuito.
- Provedores remotos configuráveis.
- Modelos locais leves quando viáveis.
- Possibilidade futura de APIs pagas.

Não exigir GPU dedicada.

Não depender de uma única empresa.

Nunca armazenar chaves de API no frontend.

Criar painel de IA com:

- Provedor.
- Modelo.
- Estado.
- Consumo estimado.
- Limites.
- Alertas.
- Bloqueio preventivo de solicitações.

Não prometer custo zero de APIs externas sem verificar suas condições reais.

O sistema deverá funcionar manualmente quando a IA estiver indisponível.

---

# 20. EDITOR CLÍNICO

Implementar editor com:

- Formatação básica.
- Listas.
- Campos estruturados.
- Modelos.
- Frases favoritas.
- Atalhos.
- Desfazer e refazer.
- Histórico de versões.

Permitir edição durante a transcrição.

As alterações manuais deverão ter prioridade.

Quando a IA identificar informação conflitante, apresentar proposta de alteração em vez de substituir o texto.

Não exigir comandos de voz específicos.

O usuário deverá conversar naturalmente durante o atendimento.

---

# 21. SINAIS VITAIS E EXAME FÍSICO

Implementar:

- Pressão arterial.
- Frequência cardíaca.
- Frequência respiratória.
- Temperatura.
- Saturação.
- Peso.
- Altura.
- Índice de massa corporal.
- Outros parâmetros configuráveis.

Permitir gráficos longitudinais.

Permitir preenchimento manual ou extração de dados explicitamente mencionados.

Validar unidades e valores.

Não inventar achados normais.

---

# 22. DIAGNÓSTICOS

Permitir:

- Diagnósticos em texto livre.
- Busca por CID-10.
- Associação ao atendimento.
- Associação ao histórico longitudinal.
- Registro de hipóteses e diagnósticos confirmados conforme decisão médica.

Preparar arquitetura para CID-11 e terminologias futuras.

---

# 23. PRESCRIÇÕES

Implementar prescrição estruturada com:

- Medicamento.
- Apresentação.
- Concentração.
- Dose.
- Via.
- Frequência.
- Duração.
- Quantidade.
- Orientações.
- Data.
- Identificação profissional.

Permitir:

- Favoritos.
- Modelos.
- Edição.
- Geração de PDF.
- Revisão antes da emissão.

Preparar verificações de alergias, interações, duplicidades e doses.

Não afirmar que as verificações são completas sem base farmacológica validada.

Não emitir receitas automaticamente.

Receitas com exigências especiais deverão ter tratamento regulatório apropriado.

---

# 24. DOCUMENTOS

Implementar:

- Receitas.
- Atestados.
- Declarações.
- Encaminhamentos.
- Solicitações de exames.
- Relatórios.
- Documentos personalizados.

Permitir modelos favoritos.

Gerar PDFs.

Criar perfil profissional com:

- Nome.
- CRM.
- UF.
- Especialidade e registro de qualificação, quando aplicável.
- Dados profissionais.
- Identificação nos documentos.

Preparar assinatura digital futura.

Não confundir assinatura visual com assinatura digital juridicamente válida.

---

# 25. EXAMES E ANEXOS

Permitir:

- PDFs.
- Fotografias clínicas.
- Imagens.
- Resultados de exames.
- Documentos externos.

Organizar por paciente e atendimento.

Preparar gráficos de evolução de resultados.

Validar tipos e tamanhos de arquivos.

Não enviar anexos automaticamente para IA.

---

# 26. BUSCA

Implementar busca por:

- Nome.
- Identificação.
- Data.
- Atendimento.
- Diagnóstico.
- Medicamento.
- Documento.
- Conteúdo clínico autorizado.

Evitar exposição de informações sensíveis em serviços externos.

---

# 27. OFFLINE

O DocEasy deverá permitir trabalhar sem internet.

Requisitos:

- Consultar dados previamente disponibilizados localmente.
- Criar atendimentos.
- Editar consultas.
- Registrar anamnese manual.
- Registrar exame físico.
- Preparar documentos.
- Sincronizar posteriormente.

O servidor será a fonte principal dos dados sincronizados.

Na versão nativa, utilizar armazenamento local criptografado e gerenciamento seguro de chaves.

No navegador, adotar uma estratégia específica para offline, sem presumir que o armazenamento web tenha as mesmas garantias da plataforma nativa.

Não armazenar dados reais em caches inseguros.

A transcrição remota e a IA remota poderão ficar indisponíveis offline.

---

# 28. SINCRONIZAÇÃO

Implementar:

- Identificadores estáveis.
- Versionamento.
- Registro de alterações.
- Operações idempotentes.
- Retentativas.
- Detecção de conflitos.
- Resolução assistida.
- Histórico de sincronização.

Se um atendimento for editado em dois dispositivos, preservar ambas as versões até a conciliação.

Não usar simplesmente a última gravação como vencedora para conflitos clínicos.

Exibir:

- Sincronizado.
- Offline.
- Pendente.
- Sincronizando.
- Conflito.
- Erro.

Testar falhas de conexão e interrupções durante operações.

---

# 29. SEGURANÇA

Projetar o sistema considerando dados sensíveis de saúde.

Implementar progressivamente:

- Autenticação segura.
- Senhas protegidas por hash apropriado.
- Autorização no backend.
- Sessões seguras.
- Bloqueio por inatividade.
- Biometria quando suportada.
- Autenticação multifator quando aplicável.
- Criptografia em trânsito.
- Criptografia em repouso.
- Gestão segura de segredos.
- Validação de entradas.
- Proteção contra ataques comuns.
- Política de retenção.
- Controle de exportação.
- Proteção de backups.

Registrar a informação prestada ao paciente sobre a transcrição.

A escolha inicial do usuário é realizar aviso verbal e registro manual.

A base legal e os procedimentos aplicáveis deverão ser avaliados antes do uso real; o aviso verbal isolado não deverá ser tratado automaticamente como suficiente para todas as situações.

Considerar a LGPD e os requisitos profissionais brasileiros aplicáveis.

Não declarar certificação ou conformidade sem evidências.

---

# 30. AUDITORIA

Implementar trilha detalhada, resistente a adulterações.

Registrar:

- Criação.
- Alteração.
- Finalização.
- Retificação.
- Acesso.
- Exportação.
- Exclusão, quando permitida.
- Sincronização.
- Conflitos.
- Resolução de conflitos.

Preservar histórico de versões.

Registros finalizados não deverão ser sobrescritos silenciosamente.

Implementar retificação com rastreabilidade.

---

# 31. BACKUP E RECUPERAÇÃO

Implementar:

- Backups automáticos.
- Exportação criptografada sob demanda.
- Versionamento.
- Procedimentos de restauração.
- Testes de recuperação.

Não considerar backups confiáveis sem testar restauração.

Não incluir áudio.

Proteger as chaves criptográficas.

Preparar procedimentos para perda ou troca de dispositivo.

---

# 32. EXPORTAÇÃO

Permitir:

- PDF de consulta.
- PDF de documentos.
- Exportação estruturada de prontuário.
- Exportação de dados autorizados.

Não priorizar integrações com outros prontuários inicialmente.

Não implementar FHIR como requisito obrigatório do protótipo.

---

# 33. NOTIFICAÇÕES

Implementar notificações configuráveis de:

- Agenda.
- Pendências.
- Falhas de sincronização.
- Documentos aguardando revisão.
- Alertas técnicos.

Evitar dados sensíveis em notificações visíveis na tela bloqueada.

---

# 34. ESTADOS DO ATENDIMENTO

Implementar estados claros:

- Não iniciado.
- Em andamento.
- Gravando.
- Pausado.
- Processando transcrição.
- Atualizando anamnese.
- IA indisponível.
- Offline.
- Sincronização pendente.
- Conflito.
- Aguardando revisão.
- Finalizado.
- Retificado.

Os estados de áudio e sincronização deverão ser modelados separadamente do estado clínico do atendimento.

Nenhuma transição poderá provocar perda silenciosa de dados.

---

# 35. TESTES

Configurar testes automatizados.

Preferir:

- Playwright.
- Vitest ou Jest.
- Testes de integração.
- Testes de API.
- Testes de segurança.
- Testes de acessibilidade.
- Testes de desempenho.

Testar:

1. Cadastro.
2. Agenda.
3. Consulta.
4. Múltiplos atendimentos.
5. Transcrição simulada.
6. Microfone real com conversa fictícia.
7. Anamnese adaptativa.
8. Negação e correção de informações.
9. Proteção de edições manuais.
10. Exame físico.
11. Diagnósticos.
12. Prescrições.
13. Documentos.
14. Anexos.
15. Busca.
16. Histórico longitudinal.
17. Offline.
18. Sincronização.
19. Conflitos.
20. Backups.
21. Recuperação.
22. Autenticação.
23. Auditoria.
24. Temas.
25. Responsividade.
26. Acessibilidade.
27. Estados de falha.

Capturar screenshots relevantes.

Testar no Chromium em dimensões representativas de desktop, iPad e iPhone.

Não confundir testes de viewport com testes reais em dispositivos Apple.

---

# 36. DESENVOLVIMENTO PARA IPHONE E IPAD

Utilizar Expo durante o desenvolvimento.

Testar com Expo Go quando as funcionalidades forem compatíveis.

Quando recursos como banco local criptografado, módulos nativos ou integrações de áudio exigirem, migrar para development build.

A compilação nativa para iOS poderá exigir ferramentas e serviços adicionais.

Não prometer build iOS totalmente local no Windows sem verificar as possibilidades técnicas.

Preparar futura publicação na App Store.

Não publicar automaticamente.

---

# 37. CONTROLE DE VERSÃO E DOCUMENTAÇÃO

Recomende e configure Git local.

Avalie repositório privado posteriormente.

Manter um README com:

- Visão geral.
- Requisitos.
- Instalação.
- Inicialização.
- Comandos de teste.
- Variáveis de ambiente.
- Estrutura básica.
- Limitações conhecidas.

Evitar documentação excessiva que atrase a implementação, mas registrar decisões importantes de arquitetura e segurança.

---

# 38. FASES DE DESENVOLVIMENTO

## FASE 0 — Diagnóstico e preparação

- Inspecionar Windows.
- Verificar ferramentas.
- Configurar ambiente.
- Criar repositório.
- Criar estrutura.
- Configurar scripts.
- Preparar banco de desenvolvimento.
- Criar README.

## FASE 1 — Protótipo visual

- Design system.
- Layout 2 — Foco na Consulta.
- Tema claro/escuro.
- Responsividade.
- Dashboard básico.
- Navegação.
- Tela de consulta.
- Dados fictícios.
- Testes visuais.

## FASE 2 — Núcleo inteligente

- Microfone do Windows.
- Controles de captação.
- Transcrição simulada.
- Integração configurável com transcrição real.
- Anamnese estruturada.
- Atualização incremental.
- Editor clínico.
- Sugestões gerais de investigação.
- Revisão final.

## FASE 3 — Prontuário

- Cadastro de pacientes.
- Histórico longitudinal.
- Atendimentos.
- Diagnósticos.
- Sinais vitais.
- Exame físico.
- Busca.
- Persistência.

## FASE 4 — Sistema clínico ampliado

- Agenda.
- Prescrições.
- Documentos.
- Exames.
- Anexos.
- Modelos.
- Favoritos.
- Gráficos.

## FASE 5 — Offline e sincronização

- Persistência local segura.
- Operações offline.
- Sincronização.
- Resolução de conflitos.
- Auditoria ampliada.
- Backups.
- Recuperação.

## FASE 6 — Dispositivos Apple

- Validação no Expo Go.
- Development build quando necessária.
- Testes reais no iPhone.
- Testes reais no iPad.
- Ajustes de áudio.
- Ajustes de responsividade.
- Segurança do armazenamento local.

## FASE 7 — Preparação para uso real

- Avaliação de segurança.
- Avaliação de privacidade.
- Verificação dos requisitos profissionais e legais.
- Revisão de fornecedores.
- Testes de restauração.
- Verificação de integridade.
- Revisão de retenção.
- Revisão de documentos e assinaturas.
- Plano de resposta a incidentes.

**Importante:** autenticação, validação, proteção de dados e outros controles mínimos de segurança deverão começar nas fases iniciais. A Fase 5 não significa adiar toda a segurança.

---

# 39. CRITÉRIOS DE ACEITAÇÃO

Uma funcionalidade só poderá ser considerada concluída quando:

- Estiver implementada.
- Compilar corretamente.
- Possuir persistência quando necessária.
- Possuir validação.
- Tratar erros.
- Passar nos testes correspondentes.
- Funcionar visualmente.
- Respeitar regras de segurança aplicáveis.
- Não provocar perda silenciosa de dados.
- Possuir instruções básicas de utilização.

## Critérios específicos da anamnese

- Não inventar fatos.
- Preservar negações.
- Sinalizar incertezas.
- Detectar contradições.
- Preservar correções.
- Vincular informações às fontes textuais.
- Proteger edições manuais.
- Permitir revisão médica.

## Critérios específicos de áudio

- Não persistir gravações.
- Não armazenar áudio em logs.
- Descartar buffers temporários.
- Informar interrupções.
- Não apresentar trechos não captados como transcritos.

## Critérios específicos de sincronização

- Preservar versões conflitantes.
- Evitar operações duplicadas.
- Recuperar após falhas.
- Não descartar alterações silenciosamente.

## Critérios específicos de interface

- Layout 2 implementado.
- Transcrição e anamnese em destaque.
- Sem menu lateral permanente na consulta.
- Painéis redimensionáveis no desktop.
- Adaptação para iPad.
- Adaptação para iPhone.
- Controles de gravação acessíveis.
- Estados de conexão visíveis.
- Revisão final facilmente acessível.

---

# 40. CHECKPOINTS

Ao terminar cada fase, apresente:

1. Funcionalidades implementadas.
2. Principais arquivos alterados.
3. Testes executados.
4. Resultados reais.
5. Screenshots quando úteis.
6. Erros pendentes.
7. Limitações.
8. Custos.
9. Instruções para testar.
10. Próxima fase recomendada.

Não interrompa tarefas pequenas para pedir autorização desnecessária.

Solicite aprovação para operações sensíveis ou mudanças relevantes de escopo.

---

# 41. PRIMEIRA ENTREGA ESPERADA

A primeira entrega deverá permitir:

- Abrir o DocEasy no navegador Windows.
- Visualizar o layout Foco na Consulta.
- Selecionar um paciente fictício.
- Iniciar uma consulta fictícia.
- Visualizar a transcrição simulada.
- Observar a anamnese sendo atualizada.
- Editar campos manualmente.
- Consultar sugestões gerais de investigação.
- Encerrar a captação.
- Revisar a consulta.
- Salvar um rascunho.

Preparar também o caminho para testar o microfone real do Windows com conversas fictícias.

Os módulos de agenda, prescrições e documentos deverão aparecer na arquitetura e na navegação inicial, mas só serão declarados funcionais quando realmente implementados e testados.

---

# 42. COMANDO DE INÍCIO

**Comece agora.**

Primeiro:

1. Inspecione o ambiente Windows 11.
2. Identifique as ferramentas disponíveis.
3. Verifique as limitações do computador.
4. Escolha a configuração gratuita mais adequada.
5. Prepare o projeto DocEasy.
6. Configure frontend, backend e persistência de desenvolvimento.
7. Implemente a primeira versão visual do Layout 2.
8. Execute o sistema no navegador.
9. Configure testes automatizados.
10. Corrija os problemas identificados.

Trabalhe autonomamente dentro do escopo aprovado.

Não utilize dados reais.

Não contrate serviços.

Não publique código sem autorização.

**Seu objetivo é entregar software funcionando, e não apenas descrever como ele poderia ser desenvolvido.**

Ao concluir a primeira entrega, apresente o endereço local para acessar o DocEasy, os testes realizados, as limitações e o próximo conjunto de tarefas recomendado.