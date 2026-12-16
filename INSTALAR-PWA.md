# Instalar o DocEasy como PWA no iPhone ou iPad

**Portal privado 0.6.0**. Acesse [DocEasy](https://doceasy-pwa-teste-hesme.hesmeraldopgpt.chatgpt.site/mobile/) com a conta autorizada. No Safari, escolha Compartilhar e Adicionar à Tela de Início. Reabra conectado. No portal, consulte Ajustes para verificar a versão ou abrir o cofre de teste antigo. Veja [o guia](docs/PORTAL.md). O restante deste arquivo descreve a demonstração anterior e a hospedagem local.

Esta é uma versão de teste, apenas com dados fictícios. Não precisa de Mac, IPA, Expo Go ou conta Apple Developer paga. A instalação usa um endereço HTTPS aberto no Safari.

## Instalação

1. Abra [DocEasy PWA](https://doceasy-pwa-teste-hesme.hesmeraldopgpt.chatgpt.site/mobile/) no Safari.
2. Toque em Compartilhar e depois em Adicionar à Tela de Início. Ative Abrir como App, se essa opção aparecer, e confirme Adicionar.
3. Abra o DocEasy pelo novo ícone. Aguarde a mensagem “Interface disponível offline neste navegador”.
4. Escolha Criar cofre de teste e defina uma senha com pelo menos 12 caracteres. Guarde a senha: não há recuperação automática. Como alternativa, use a demonstração temporária, que perde os registros ao fechar/recarregar.
5. Crie os dados fictícios já na janela instalada. O Safari e a PWA podem usar armazenamentos separados.

Não envie o ZIP ao iPhone para instalar. A PWA é instalada pelo endereço HTTPS. O ZIP contém os arquivos para uma hospedagem estática, com a pasta /mobile preservada.

## O que testar no aparelho

- **Cadastro:** cadastre um paciente fictício; abra uma consulta; preencha campos e aferições; confira a revisão.
- **Persistência:** espere “Salvo no cofre local”, feche o app, reabra e informe a senha. Confirme que os campos continuam preenchidos.
- **Offline:** depois da preparação inicial, ative modo avião, reabra, desbloqueie, altere um campo, salve e reabra novamente. A interface e o cofre funcionam offline; o serviço de fala do navegador não é prometido offline.
- **Transcrição:** em Ajustes, escolha Serviço do navegador, registre o aviso verbal e permita o serviço com rede. Inicie a captação e autorize o microfone. Dite “Não tive febre. Não tenho alergia a medicamentos.”; confira as palavras e negações. Atribua o interlocutor e só então incorpore o trecho.
- **Controles:** pause, retome, encerre, negue a permissão, teste silêncio e mudança de app. A retomada após interrupção deve ser explícita.
- **Revisão:** corrija um trecho manualmente e confira que novas parciais não sobrescrevem a correção; finalize a consulta e adicione uma retificação. Reabra o app para conferir a preservação do original.
- **Bloqueio:** troque de app, retorne e desbloqueie com a senha. Uma senha incorreta não deve abrir o atendimento.
- **iPad:** teste orientação vertical/horizontal, painéis lado a lado, teclado e ampliação dos painéis.

Registre modelo, versão do iOS/iPadOS, se abriu no Safari ou na PWA, resultado esperado/observado e erro mostrado. Não grave áudio de pacientes para testar.

## Limites que precisam ficar claros

A API de fala varia conforme o navegador, o sistema e a janela instalada. Ela pode estar indisponível mesmo quando aparece no Safari. Se falhar, use o Safari para o ensaio de transcrição ou preencha os campos manualmente/por ditado do teclado do iOS, sempre conferindo o texto. Essa alternativa não equivale à captação contínua nem assegura processamento local.

“No aparelho” usa o módulo Apple da versão nativa; não está disponível nesta PWA. Não há troca automática para um serviço externo. O DocEasy não grava arquivos de áudio; o serviço de fala escolhido tem suas próprias políticas.

O cofre usa IndexedDB e AES-GCM, com chave derivada da senha. A senha e os registros não são enviados à hospedagem pelo aplicativo. Isso não equivale ao Keychain, SQLCipher ou autenticação biométrica nativa. A senha/chave e o atendimento aberto ficam em memória durante a sessão. A proteção depende também da senha, do navegador e da integridade do dispositivo/site. Não houve auditoria de produção.

Limpar os dados do site, trocar de endereço ou o navegador remover o armazenamento pode apagar o cofre. Não há sincronização, exportação/recuperação completa nem garantia de retenção. Não use dados reais. Se duas abas editarem o mesmo cofre, o app bloqueia a sobrescrita e mantém o rascunho conflitante aberto para conferência.

O cache offline inclui somente arquivos da interface, nunca respostas da API, registros, senhas ou áudio. Atualizações não recarregam a consulta automaticamente: salve e finalize a transcrição temporária, feche todas as janelas do app e reabra.

## Reproduzir a versão no Windows

Com Node 24+ e dependências instaladas:

    npm --prefix apps/ios run typecheck
    npm --prefix apps/ios run export:web
    npm run typecheck
    npm test
    npm run test:e2e

O comando de exportação gera apps/ios/web-dist e prepara manifesto, ícones e service worker. A hospedagem deve servir esses arquivos em /mobile/ com HTTPS. Sirva sw.js sem cache HTTP prolongado. Não publique a API local, .local, bancos, chaves ou o repositório inteiro.

Referências: [instalar site como app no iPhone](https://support.apple.com/guide/iphone/turn-a-website-into-an-app-iph42ab2f3a7/ios), [service workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API), [reconhecimento de fala no navegador](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition).