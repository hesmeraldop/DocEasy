# Transcrição e preparação do teste físico — 05/11/2026

## Correções verificadas

- Uma parada atrasada da sessão anterior não encerra uma captação retomada após interrupção. O encerramento só altera a sessão que o iniciou.
- Cliques repetidos em parar não abrem múltiplos encerramentos. Erros de serviço durante a parada continuam sendo exibidos como falha; não são convertidos em sucesso.
- Quando `stop()` do navegador falha, o adaptador tenta liberar a entrada com `abort()` e informa o erro. O limite de espera de permissão também encerra o reconhecedor.
- Fim antes da abertura real do microfone é falha explícita. Ausência de fala e falha de entrada de áudio têm mensagens próprias.
- Trechos parciais alterados perdem a confirmação anterior. Correções manuais permanecem preservadas. Um resultado final não regride a parcial.
- Callbacks repetidos com o mesmo texto/estado reutilizam o estado anterior, evitando renderizações e rolagens desnecessárias. O início da simulação atualiza imediatamente a trava de sessão.

## Verificações

Os testes controlados cobrem concorrência, cancelamento, falhas do navegador, expiração de permissões, eventos de sessões antigas, fidelidade de texto, correções manuais e resultados repetidos. Eles verificam a lógica/adaptador, sem medir precisão acústica ou o framework Apple.

Um ensaio adicional usou o SpeechRecognition real do Google Chrome, com o dispositivo sintético de áudio do navegador. Resultado observado: API disponível, eventos `start` e `audio-start`, término `no-speech`, zero resultados. Não foi captada conversa do ambiente nem gravado áudio. Isso verifica disponibilidade e encerramento nesse ambiente; não comprova reconhecimento de palavras ou qualidade de consulta.

O código Swift não foi alterado nesta rodada e continua sem compilação Xcode/teste físico. O núcleo TypeScript é compartilhado, mas a passagem dos testes no Windows não comprova a integração Apple.

## Pacote para o aparelho

`PREPARAR-IPHONE.md` contém as instruções e a lista de ensaios físicos. `Preparar-iOS-no-Mac.sh` prepara dependências e tenta uma build Release no Mac, com JavaScript incorporado. Esse script ainda não foi executado em Mac. O ZIP de entrega contém código-fonte versionado; não contém banco `.local`, chaves, áudio, `node_modules` ou um IPA.

O projeto não está declarado 100% funcional. Ainda faltam compilação/assinatura e validação física, além das funcionalidades pendentes listadas em ROADMAP.md. A assinatura pessoal gratuita usa Mac/Xcode e tem limitações; o ZIP não instala o aplicativo ao ser enviado ao iPhone.

## Continuação PWA — 06/11/2026
A versão PWA foi implementada, testada e publicada. Resultados e limites atuais: [PWA-VALIDACAO.md](PWA-VALIDACAO.md). Instalação pelo Safari: [INSTALAR-PWA.md](../INSTALAR-PWA.md). O pacote-fonte nativo continua separado do caminho PWA.
