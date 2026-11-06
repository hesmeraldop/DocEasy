# DocEasy para iPhone e iPad

Atualização de 05/11/2026: aferições e retificações móveis estão implementadas. Consulte [Continuidade móvel](CONTINUIDADE-MOVEL.md) para experimentar os novos fluxos e seus limites.

A prioridade do desenvolvimento passa a ser o aplicativo iOS/iPadOS. O novo cliente está em `apps/ios`, com Expo SDK 58, React Native 0.88 e núcleo clínico compartilhado. O cliente Windows anterior continua disponível. Esta é uma implementação de desenvolvimento, exclusivamente para dados fictícios.

## O que está implementado

- Interface React Native: consulta, cadastro e busca de pacientes, histórico local, revisão e finalização; abas no iPhone, duas colunas redimensionáveis no iPad, temas e texto ampliado.
- Edição manual prioritária; fontes de texto identificadas, propostas de divergência e conferência antes de finalizar. O organizador ainda usa regras demonstrativas limitadas, sem gerar diagnósticos ou interpretar livremente uma consulta.
- Controlador de ditado: iniciar, pausar, retomar, encerrar, cancelar permissões pendentes, ignorar resultados de sessões antigas e interromper ao sair do aplicativo. Não há identificação automática de interlocutores.
- Módulo Swift próprio de Apple Speech. Buffers do microfone são enviados diretamente ao reconhecedor, sem gravador de arquivos ou fila de upload do DocEasy. O código exige `supportsOnDeviceRecognition` para pt-BR antes de ativar `requiresOnDeviceRecognition`; se faltar suporte, recusa o início local. Não troca para rede sozinho.
- Opção explícita de serviço Apple, que pode processar na rede. O navegador tem adaptador separado para Web Speech. Não há API comercial contratada ou chave de nuvem configurada. O modo de sistema não promete uso exclusivo da nuvem: o processamento depende do fornecedor.
- Cofre nativo preparado com SQLCipher, chave aleatória no Keychain e desbloqueio pela autenticação do aparelho. Se o módulo próprio estiver presente mas SQLCipher ou chave não estiverem disponíveis, a abertura falha e não grava conteúdo clínico sem criptografia. Diretório e banco recebem proteção de arquivos e exclusão de backup pelo módulo nativo. Isso precisa ser comprovado em uma build física.
- Schema persistente recusa áudio, transcrição integral e propriedades extras; somente texto clínico incorporado segue para o registro e versões. Consultas finalizadas não podem ser sobrescritas, excluídas ou transferidas para outro paciente pelo repositório.

## Seu cenário: Windows, sem Apple Developer paga

Você pode continuar desenvolvendo toda a interface e lógica no Windows e experimentar a demonstração pelo Expo Go. Ela usa somente dados temporários em memória. Apple Speech e o cofre próprio dependem do módulo Swift e não estão dentro do Expo Go. [Documentação do Expo sobre development builds](https://docs.expo.dev/develop/development-builds/introduction/).

A compilação local para iOS exige Mac/Xcode. Com acesso a um Mac, a Apple permite testes pessoais com conta gratuita, sujeitos às limitações do Personal Team. Distribuição e TestFlight seguem requisitos próprios do programa Apple. Não foi aberta conta, contratada assinatura, iniciado EAS Build ou publicado aplicativo. [Comparação oficial das contas Apple](https://developer.apple.com/help/account/basics/about-your-developer-account).

### Experimentar agora

1. No Windows, execute `Iniciar-iPhone-iPad.cmd` na pasta deste projeto. Deixe o terminal aberto; ele apresenta o endereço e o QR do Expo.
2. Instale o Expo Go pela App Store no iPhone ou iPad, com versão compatível com SDK 58.
3. Coloque computador e aparelho na mesma rede Wi-Fi e abra o QR pelo aparelho. Se a rede ou o firewall bloquear o acesso, a conexão não ocorrerá; o iniciador não altera o firewall e não cria túnel público.
4. No app, use **Ajustes → Simulação fictícia** e feche os ajustes. Inicie a captação demonstrativa. Também pode testar cadastro, edição e revisão manual.
5. Os dados dessa demonstração são descartados ao recarregar ou fechar a sessão. Não use pacientes reais. Encerre o servidor com Ctrl+C.

Uma prévia dos mesmos componentes está em [localhost:3001/mobile/](http://127.0.0.1:3001/mobile/) neste computador, com o servidor principal ativo. Esse endereço loopback não abre o Windows pelo iPhone. No navegador, o reconhecimento real depende de HTTPS/localhost, disponibilidade do Web Speech, permissões e escolha explícita do serviço. O preview web não é PWA e não tem cache clínico offline.

### Compilar posteriormente em um Mac

Com Node 24+, Xcode e suas ferramentas configurados, copie o projeto completo para uma pasta de desenvolvimento, instale os dois lockfiles e gere a build:

```sh
npm ci
cd apps/ios
npm ci
npx expo run:ios --device
```

O Xcode precisará configurar a assinatura para o aparelho e a conta usada. Uma alteração de módulo Swift ou plugin exige nova compilação nativa; recarregar JavaScript não a substitui. Não basta instalar o Expo Go. Essas instruções ainda não foram executadas em Mac.

## Conferir transcrição com uma build própria

1. Use uma conversa fictícia. Abra Ajustes, mantenha **No aparelho**, registre o aviso verbal e inicie.
2. Autorize microfone e fala. Se pt-BR local estiver indisponível, a interface informa a falha. Confira que não há requisição remota automática; valide também com rede desativada após instalar os recursos necessários no aparelho.
3. Observe trechos parciais. Pausar permite conferir um trecho ainda parcial; ele não é promovido automaticamente a resultado final.
4. Atribua explicitamente o trecho ao paciente antes de incorporá-lo. Corrija o texto, quando necessário. Resultados posteriores não substituem a correção manual.
5. Confira campos, negações, unidades e fontes. Texto incompatível com as regras do organizador deve ser registrado manualmente. O sistema não anuncia reconhecimento médico especializado.
6. Teste chamada, bloqueio, mudança de app, desconexão de fone e retorno. A captação deve interromper e exigir retomada explícita.
7. Se desejar experimentar o serviço Apple com rede, selecione-o e confirme essa opção. A Apple pode receber os dados: retenção e processamento externos não são controlados pelo DocEasy. [Política Apple de fala e privacidade](https://www.apple.com/legal/privacy/data/en/ask-siri-dictation/).

A transcrição integral existe em memória da sessão. Finalizar e salvar com sucesso descarta a transcrição temporária desse atendimento. Fragmentos clínicos já incorporados permanecem nas fontes e versões. O DocEasy não fornece garantia de descarte de cópias pelo fornecedor externo; o modo com rede não deve ser usado com pacientes reais nesta etapa.

## O que ainda precisa ser realizado

- Compilar Swift em Mac/Xcode, testar em iPhone e iPad físicos, microfone, pt-BR local, interrupções, retorno do sistema e permissões negadas.
- Comprovar SQLCipher, comportamento de WAL/SHM, Keychain, bloqueio, backups excluídos e recuperação no dispositivo. Não há backup/restauração implementado; perder o aparelho/chave pode perder dados.
- Corrigir alertas transitivos da cadeia Expo antes de release, revisar privacidade, acessibilidade e segurança.
- Sincronização entre aparelhos/Windows; paridade de retificações, sinais vitais, documentos e demais módulos do cliente anterior.
- Escolher outro fornecedor de IA em nuvem somente se necessário, com política de retenção e custos avaliados; ainda não há provedor generativo para a anamnese.

O pacote `ios-bundle` exportado no Windows é JavaScript/Hermes, não um IPA instalável. Exportação e testes no Chrome não comprovam compilação Swift ou funcionamento físico do microfone.
## Reproduzir verificações no Windows

Com Node 24 no PATH, instale `npm ci` na raiz e em `apps/ios`. Depois:

```sh
npm run build
npm run mobile:typecheck
npm run mobile:export:web
npm run mobile:export:ios
npm test
npm run test:e2e
```

Conclua a exportação web antes de iniciar o servidor ou os testes de interface; o servidor registra a prévia disponível na inicialização. As duas exportações não exigem conta Apple. A exportação iOS não compila Swift. No runtime deste computador, os iniciadores selecionam explicitamente o Node 24 incluído no Codex, pois o Node padrão do sistema é 20.