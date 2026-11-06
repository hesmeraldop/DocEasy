# Validação da PWA — 06/11/2026

Endereço publicado: https://doceasy-pwa-teste-hesme.hesmeraldopgpt.chatgpt.site/mobile/

## Resultado verificado

- TypeScript: raiz e cliente Expo aprovados.
- Vitest: 82 testes de lógica aprovados em 8 arquivos; incluem 13 regressões de transcrição.
- Playwright/Chrome: 26 cenários aprovados, incluindo consulta, pacientes, revisão, retificações e 5 cenários PWA.
- Playwright/WebKit 27.2 no Windows: os 12 cenários móveis/PWA aprovados. Isso não é teste de Safari instalado em iPhone.
- Após corrigir o redirecionamento da hospedagem: os 5 cenários PWA passaram novamente no Chrome e no WebKit, com o servidor local reproduzindo esse redirecionamento.
- Publicação real: HTML, manifesto e service worker retornaram HTTP 200; service worker com tipo JavaScript; recarga sem rede funcionou; nenhum erro de execução de página.
- Critérios de instalação Chrome via CDP em perfil não anônimo: lista de erros vazia. O primeiro ensaio em contexto isolado apontou somente modo anônimo; a checagem foi repetida em perfil próprio de teste.
- A exportação web resultou em 337 módulos, bundle aproximadamente 1,1 MB antes da compressão.

## Correções e comportamento

A transcrição recebeu proteção contra eventos atrasados, parada duplicada, falha ao parar e restauração indevida de sessões. Parciais alteradas perdem a conferência anterior; trechos finais não regridem; edição manual é preservada; callbacks repetidos não forçam renderização.

A PWA possui manifesto standalone, ícones PNG 180/192/512, instruções de instalação, sinalização de conexão e cache versionado limitado aos arquivos estáticos. A atualização espera o fechamento das janelas, preservando consultas abertas.

O endereço público redireciona /mobile/index.html para /mobile/. O primeiro ensaio publicado revelou que reutilizar diretamente essa resposta redirecionada em navegação quebrava a recarga offline. O service worker agora reconstrói a resposta HTML sem o marcador de redirecionamento, e existe regressão reproduzindo essa condição.

O cofre optativo usa IndexedDB, PBKDF2-SHA256 com 600.000 iterações, salt aleatório e AES-256-GCM com IV novo por gravação e versão autenticada. A chave não é exportável e só permanece em memória. A validação clínica e a preservação dos registros finalizados são compartilhadas com o núcleo existente. Comparação transacional impede sobrescrita entre abas.

Os testes verificaram senha errada sem apagar o cofre, recarga com recuperação de texto, alteração offline seguida de nova abertura, ausência de conteúdo de teste/senha em claro no envelope persistido, ausência de chamadas à API clínica durante as operações PWA, conflito entre abas e desbloqueio após interrupção. O cache de interface não contém respostas da API. A demonstração temporária continua disponível e não persiste registros.

## Publicação reproduzível

- Sites project_id: appgprj_6aeda486631c8191a6639c808911b5be
- Versão publicada: 2
- Source commit do pacote estático: 54e595d3a1ee63d667dfeac4386f50f4affb9016
- Version_id: appgprj_6aeda486631c8191a6639c808911b5be~appgver_91488bda825881918145b414b5e4cb85
- Deployment_id: appgdep_6aeda953b78c8191a373b71e7902b17d
- Cache estático: doceasy-shell-e7282f082d3770ca
- O repositório isolado de publicação está em Entregas/doceasy-pwa-site. Reutilize a identidade existente. Credenciais de publicação não foram gravadas em arquivos.
- scripts/prepare-pwa.mjs prepara os arquivos exportados; scripts/package-pwa.mjs reúne apenas conteúdo estático. O pacote público não contém API local, banco, chave, áudio ou dependências de desenvolvimento.

## Limites restantes

O teste físico ainda é necessário: instalação pela Tela de Início, comportamento no Safari/PWA, microfone real, reconhecimento de palavras e negações, interrupções e retenção do armazenamento no iOS. A API de fala tem disponibilidade variável. Não houve medição de precisão acústica nesta etapa. O ensaio Chrome anterior com entrada sintética confirmou abertura e no-speech, não reconhecimento de palavras.

A PWA não oferece o módulo Apple de reconhecimento estritamente local, SQLCipher/Keychain ou biometria nativa. Não há backup/recuperação completa, sincronização, agenda/documentos completos nem validação de produção. Perder a senha ou limpar o armazenamento pode perder os dados. Use apenas informações fictícias.

Após os patches compatíveis do Expo SDK 58, a auditoria de dependências encontrou 5 alertas moderados relacionados a glob/minimatch e suas cadeias de ferramentas Expo, sem alertas altos/críticos. Não foi aplicado o downgrade incompatível de SDK sugerido por npm audit fix. Esses alertas e uma revisão de segurança completa permanecem pendentes para produção.