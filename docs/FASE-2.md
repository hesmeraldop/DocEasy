# Checkpoint 2 · cadastro e continuidade do prontuário

## Como experimentar

1. Abra http://127.0.0.1:3001 e entre com `doceasy-demo`. Se a sessão anterior foi encerrada durante a atualização, entre novamente.
2. Clique em **DocEasy → Pacientes → Cadastrar paciente**. Nome e nascimento são obrigatórios. CPF, nome social, contatos, endereço, responsável e observações são opcionais. Use somente dados fictícios.
3. O cadastro valida datas existentes entre 1900 e a data atual em Fortaleza, CPF com dígitos verificadores, e-mail e formato de telefones. CPF inválido não é aceito; o campo pode ficar vazio.
4. O mesmo CPF ou o mesmo nome normalizado com a mesma data de nascimento bloqueia um segundo cadastro e oferece acesso ao existente. Acentos, caixa e espaços são normalizados apenas para comparação. Não há fusão automática de pessoas ou de históricos. Homônimos com mesma data exigem avaliação manual; não há exceção administrativa nesta versão.
5. Busque por nome, nome social, identificação interna, CPF com ou sem formatação, ou telefone. A busca ocorre apenas no aplicativo autenticado, sem serviços externos.
6. Use **Editar cadastro** para atualizar contatos ou dados administrativos. Uma edição concorrente é rejeitada sem apagar o formulário. Não é possível excluir pacientes pela interface/API desta entrega.
7. Na abertura de um atendimento, **Cadastro rápido de paciente** retorna ao formulário de consulta com o novo paciente selecionado.
8. Abra **Prontuário** na lista de pacientes, pelo nome no cabeçalho da consulta, ou pelo atalho do cabeçalho em telas maiores.

## Prontuário longitudinal

- **Atendimentos:** linha do tempo ordenada pela criação da consulta, com situação, queixa, campos registrados e fontes. Rascunhos aparecem identificados e podem ser retomados.
- **Informações conferidas:** antecedentes pessoais/cirúrgicos/familiares, alergias, medicamentos e diagnósticos registrados em consultas finalizadas, com revisão do campo e sem propostas pendentes. A origem e a incerteza são preservadas. Não é uma lista automática de problemas ativos, medicamentos atuais ou alergias confirmadas em termos absolutos.
- **Cadastro:** identificação, contatos, responsável e observações, com versão e data de atualização. As versões cadastrais ficam preservadas no banco, ainda sem comparador de versões na interface.
- **Evolução:** tabela de aferições de consultas finalizadas e gráfico de peso, pressão sistólica ou frequência cardíaca quando houver pelo menos duas aferições daquele parâmetro. O eixo horizontal é a sequência de consultas, não distância proporcional no tempo. Valores ausentes não são preenchidos.

A demonstração não cria histórico clínico fictício automaticamente para pacientes já existentes. Registre e finalize consultas fictícias para alimentar o histórico e os gráficos.

## Retificações

Em uma consulta finalizada, escolha **Adicionar retificação**, descreva o motivo e o texto e confirme **Registrar retificação**.

O acréscimo é datado, identificado como Médico demonstrador e imutável. O texto clínico original e a versão da consulta permanecem inalterados. Outra correção exige um novo acréscimo; não existe exclusão/edição de retificações. As informações conferidas e a evolução avisam quando há retificação vinculada. Os valores estruturados originais não são reinterpretados automaticamente a partir do texto do acréscimo.

Isto implementa rastreabilidade funcional local; não representa assinatura digital, identificação profissional validada, certificação ou aprovação para uso clínico real.

## Recuperação e conciliação de conflitos

Se outra aba salvar uma versão mais recente, a API preserva a tentativa divergente em um registro criptografado e responde HTTP 409. A mesma tentativa repetida não cria cópias duplicadas.

Abra **Versões preservadas** no cabeçalho. A lista continua disponível depois de recarregar a página ou reiniciar o servidor, usando o mesmo banco e a mesma chave.

- Selecione um conflito e compare cada campo, seus textos e metadados de origem.
- Escolha explicitamente a versão do servidor ou a versão preservada para cada divergência, inclusive sinais vitais e aviso verbal.
- **Salvar conciliação** usa a versão atual como condição de gravação. Se houver outra edição durante a escolha, o sistema recusa a gravação e recarrega a comparação.
- A conciliação cria uma nova versão; ambas as versões anteriores continuam preservadas. Campos clínicos alterados voltam a exigir conferência.
- **Carregar versão do servidor** mantém o conflito pendente no banco; não equivale a descartá-lo.
- Um atendimento finalizado não pode ser substituído por uma conciliação. A tentativa tardia continua consultável; qualquer correção do original deve ser registrada por retificação.

Não há exclusão de snapshots conflitantes nesta interface. A política de retenção desses registros ainda precisa ser definida antes de uso real.

**Limite importante:** esta recuperação depende de o servidor local ter recebido a tentativa. Se o servidor estiver inacessível, uma edição ainda não enviada continua apenas na memória da aba. Os avisos antes de fechar a página não substituem armazenamento offline protegido. Não foi criado cache clínico em localStorage/IndexedDB, service worker ou sincronização entre dispositivos.

## Migração e armazenamento

A migração `002-patients-history-conflicts.sql` é aplicada uma vez, em transação, com registro em `schema_migrations`. O banco existente e a chave de desenvolvimento são reutilizados.

Antes da migração de um banco já populado, o SQLite cria `.local/pre-phase2.sqlite` por `VACUUM INTO`, incluindo os dados confirmados. A cópia conserva o esquema anterior e os conteúdos já criptografados. Um teste automatizado abriu essa cópia em uma pasta isolada com a mesma chave, reaplicou a migração e recuperou os registros. O banco de uso não foi substituído por uma restauração de teste.

Esta cópia fica na mesma máquina: é proteção para a migração, **não** backup independente, agenda de backups, exportação criptografada portátil ou proteção contra perda do dispositivo. Não apague `.local/development.key`. A chave local continua junto dos dados e não oferece garantias de cofre de segredos.

Novas tabelas: `patient_versions`, `addenda`, `conflicts`. Nomes, CPF, contatos e conteúdo clínico são criptografados no payload AES-GCM. Índices de duplicidade usam HMAC; CPF e nome não ficam legíveis nesses índices. IDs, versão, datas e situação dos conflitos continuam metadados visíveis no SQLite.

Acesso a listas, cadastro individual, prontuário, retificações e conflitos é registrado na cadeia de auditoria local, sem incluir os textos clínicos nos eventos.

## Principais arquivos

- `packages/clinical-core/patients.ts`: validação, normalização, busca e cadastro.
- `packages/clinical-core/history.ts`: fatos históricos, retificações e contratos de conflitos.
- `apps/api/src/store.ts` e `record-routes.ts`: migração, persistência, auditoria e APIs.
- `apps/web-mobile/src/PatientForm.tsx`, `PatientsWorkspace.tsx`, `PatientHistory.tsx`, `ConflictResolver.tsx`: telas da fase.
- `tests/patients.test.ts`, `records-api.test.ts`, `migration.test.ts`, `e2e/records.spec.ts`: validação funcional.

## Ainda pendente

Não há motor real de transcrição/IA, agenda, receitas/documentos/PDF, anexos, busca CID, sincronização entre dispositivos, cliente Expo, armazenamento offline seguro ou validação Apple real. A lista de problemas ativos e a reconciliação atual de medicamentos ainda exigem um modelo clínico próprio. O perfil profissional continua demonstrativo.

Nenhum serviço pago ativado, conta criada, dependência nova contratada ou publicação realizada. Custo adicional recorrente: R$ 0.

Próximo conjunto recomendado: concluir o adaptador de transcrição real com política de privacidade explícita; implementar recuperação offline protegida; depois avançar agenda e documentos com validação e recuperação testada.