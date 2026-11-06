# Continuidade do prontuário móvel — 05/11/2026

Duas etapas implementadas no cliente iPhone/iPad, no Windows e sem serviços pagos.

## Aferições

Abra Anamnese → Registrar aferições. Há pressão sistólica/diastólica, pulso, temperatura, saturação, peso e altura, com unidades explícitas. Vírgula e ponto decimal são aceitos; campos vazios permanecem não informados. O formulário valida o contrato existente de valores e a relação sistólica/diastólica antes de aplicar. Não interpreta valores nem faz recomendações clínicas.

Um formulário inválido mantém o que foi digitado. Se houver alterações, Fechar pede aplicar ou descartar; o descarte é explícito. As aferições aplicadas aparecem na consulta, na revisão e nos cartões do histórico. O atendimento finalizado continua bloqueado.

## Retificações e complementos

Em uma consulta finalizada, abra Ver revisão → Adicionar retificação. Preencha responsável demonstrativo, motivo e complemento e confirme. A retificação recebe identificador próprio, horário do aparelho e vínculo com o atendimento. O registro original fica intacto; retificações existentes não podem ser alteradas ou removidas pelo repositório.

Fechar o formulário mantém seu rascunho na memória desta sessão. Reabrir a mesma consulta recupera esse texto. Um rascunho de outro atendimento precisa ser concluído ou descartado antes de iniciar outro, para evitar perda silenciosa. O contador de complementos aparece no histórico; o texto completo fica na revisão da consulta vinculada.

Adicionar coloca o complemento no estado clínico, sujeito ao salvamento indicado na interface. Falhas de armazenamento permanecem visíveis. No Expo Go e na prévia web todos os dados continuam temporários; fechar/recarregar perde a demonstração. Identificação de responsável digitada livremente não é autenticação profissional nem assinatura digital.

## Compatibilidade

O contrato do cofre aceita dados anteriores sem `addenda`, preenchendo uma lista vazia na leitura. A próxima gravação inclui o novo campo no mesmo cofre e mantém as versões anteriores. Não é necessário apagar banco ou chave. Retornar ao aplicativo antigo após a gravação do novo campo não é suportado; não instale versões antigas sobre um cofre atualizado.

Schemas estritos continuam rejeitando arquivos de áudio ou transcrição integral. A persistência nativa SQLCipher/Keychain e Apple Speech ainda precisam de compilação em Mac e testes físicos. Esta entrega não altera o reconhecimento de fala nem anuncia validação acústica.

## Próximas etapas

Recuperação protegida e conciliação de conflitos móveis; sincronização explícita entre dispositivos; evolução longitudinal de aferições; documentos e agenda. A compilação Swift e a validação física permanecem dependentes de Mac/Xcode. Esta demonstração usa somente dados fictícios.
## Validação executada

- TypeScript da raiz e do cliente móvel: sem erros.
- Vitest: 69 testes distintos aprovados, incluindo nove novos casos de aferições e complementos. Na primeira rodada, 68 passaram e um hook da API antiga excedeu 10 segundos; o arquivo afetado foi repetido com `--hookTimeout 30000` e seus 12 testes passaram. Nenhum teste ficou pendente de correção funcional.
- Playwright: sete fluxos móveis passaram no Chrome, em dimensões de iPhone/iPad, incluindo dois novos cenários de continuidade. Os 14 testes exclusivos do cliente web anterior não foram repetidos nesta entrega.
- Exportação web Expo: 333 módulos; exportação JavaScript/Hermes iOS: 798 módulos, aproximadamente 2,5 MB. Nenhuma compilação Swift ou instalação física foi realizada.
- Captura de revisão com retificação: `screenshots/ios/retificacao-ipad.png`. Animações foram desativadas na captura para inspecionar o estado final do modal.

A exportação iOS continua sendo um bundle JavaScript, não um IPA. Os testes de fala permanecem simulados e não comprovam o reconhecimento no microfone físico. Os alertas da cadeia Expo relatados na fase anterior não foram reavaliados ou corrigidos nesta etapa.