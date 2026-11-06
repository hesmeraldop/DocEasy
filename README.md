# Teste no iPhone/iPad por PWA

Abra [DocEasy PWA](https://doceasy-pwa-teste-hesme.hesmeraldopgpt.chatgpt.site/mobile/). Consulte [INSTALAR-PWA.md](INSTALAR-PWA.md) e [resultados dos testes](docs/PWA-VALIDACAO.md). A versão web agora oferece instalação pelo Safari, interface offline e cofre de teste criptografado por senha. Apenas dados fictícios; fala real no iOS ainda exige validação física.

# DocEasy · foco em iPhone e iPad

Preparação de teste físico: [instruções para compilar e instalar](PREPARAR-IPHONE.md). [Correções e testes da transcrição](docs/TRANSCRICAO-TESTES.md). O pacote entregue é código-fonte; a instalação nativa ainda exige Mac/Xcode e assinatura.

Atualização de 05/11/2026: [aferições e retificações móveis](docs/CONTINUIDADE-MOVEL.md) implementadas e verificadas no Windows, sem serviços pagos.

O desenvolvimento agora prioriza o cliente nativo **Expo/React Native em `apps/ios`**, com interface móvel e módulo próprio de Apple Speech. Consulte o [guia de iPhone/iPad](docs/IPHONE-IPAD.md) e a [validação desta etapa](docs/VALIDACAO-IOS.md). No Windows sem conta Apple paga, o Expo Go permite experimentar interface e simulação. A fala nativa e o cofre exigem uma compilação própria, ainda não realizada em Mac/aparelho físico.

- Prévia móvel neste computador: [abrir](http://127.0.0.1:3001/mobile/).
- Demonstração pelo Expo Go: execute `Iniciar-iPhone-iPad.cmd`.
- O cliente Windows e a documentação dos checkpoints anteriores permanecem abaixo como histórico.

## Checkpoint 2: cadastro e prontuário

Protótipo funcional para **dados fictícios**, sem APIs pagas. A entrega cobre o fluxo inicial solicitado: escolher paciente, iniciar atendimento, acompanhar conversa simulada, editar anamnese, consultar perguntas de investigação, encerrar captação, revisar e salvar.

**Não está liberado para uso clínico real.** O sistema não possui certificação, avaliação regulatória, assinatura digital ou avaliação independente de segurança.


O checkpoint 2 acrescenta cadastro/edição de pacientes com prevenção de duplicidades, prontuário longitudinal, evolução de aferições, retificações imutáveis e conciliação de conflitos preservados de forma criptografada no servidor. Consulte [o guia desta fase](docs/FASE-2.md). O relatório `docs/VALIDACAO.md` documenta a primeira entrega; os resultados novos ficam em `docs/VALIDACAO-FASE-2.md`.
## Abrir agora

Endereço: **http://127.0.0.1:3001**. Senha demonstrativa: **doceasy-demo**.

Se o servidor estiver fechado, execute `Iniciar-DocEasy.cmd` nesta pasta. Mantenha o terminal aberto. Encerre com Ctrl+C. O servidor só escuta em 127.0.0.1; não está publicado ou acessível pelo iPhone na rede.

O Windows bloqueou gravações na pasta original `C:\Users\hesme\Documents\ChatGPT\DocEasy` pelo Acesso Controlado a Pastas. Por isso esta implementação está na pasta alternativa autorizada desta sessão, sem alterações nas proteções do Windows:

`C:\Users\hesme\.codex\visualizations\2026\10\22\01a165ad-4f67-7990-b58f-22a19e412dce\DocEasy`

Esta pasta pertence aos artefatos locais do Codex. Para guardar o projeto permanentemente em outro local, copie a pasta com o servidor encerrado para uma pasta de desenvolvimento autorizada pelo Windows. Preserve `.local/development.key` junto do banco se quiser preservar os rascunhos fictícios. Não remova a chave: sem ela os dados não podem ser abertos. Não há mudança automática de localização.

## Ambiente verificado

- Windows 10 Pro, build 19045 (o pedido menciona Windows 11; esta foi a versão realmente detectada).
- Intel Core i5-3210M, 4 processadores lógicos, aproximadamente 5,9 GB de RAM.
- Node do sistema: 20.19.1. **Insuficiente para o SQLite usado aqui.**
- Node incluído no Codex: 24.19.0, usado na instalação, execução e testes.
- Git disponível. Docker não encontrado. Nenhuma ferramenta de sistema foi instalada.

## Reproduzir e desenvolver

Requer Node 24 ou superior e npm. O arquivo `package-lock.json` fixa as versões instaladas. Se o Node do PATH for o 20, use o Node 24 incluído no Codex ou instale Node 24 por sua própria escolha.

```powershell
# Num ambiente com Node 24 no PATH:
npm ci
npm run dev        # frontend 5173 + API 3001
npm run build      # TypeScript + build web
npm start          # versão compilada em 3001
npm test           # testes clínicos + API
npm run test:e2e   # Playwright com Google Chrome instalado
```

Para usar o runtime já existente neste computador:

```powershell
$doceasyNode = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe'
& $doceasyNode --import tsx scripts/dev.ts
& $doceasyNode node_modules/typescript/bin/tsc --noEmit
& $doceasyNode node_modules/vitest/vitest.mjs run
& $doceasyNode node_modules/@playwright/test/cli.js test
```

O modo de desenvolvimento usa Vite; a demonstração entregue usa o build estático servido pelo Fastify, sem necessidade de Vite ativo. CSP permite conexões apenas da mesma origem; os controles de segurança adicionais do modo compilado devem ser reavaliados se o hot reload do Vite for adaptado.

## Experimentar o fluxo

1. Entre com a senha demonstrativa. A consulta fictícia de Maria estará aberta.
2. Para escolher outro paciente, use **Histórico → Novo atendimento**. Também há busca no painel Pacientes, acessível pela área de trabalho.
3. Clique em **Iniciar simulação**. As falas surgem aproximadamente a cada 2,4 segundos para facilitar a demonstração. Pausar, retomar e encerrar funcionam sem finalizar a consulta.
4. Os campos são preenchidos com citações exatas de regras limitadas. Não há inferência clínica geral. “Não tive febre” permanece negado; informações incertas são sinalizadas.
5. Edite qualquer campo. O texto editado fica protegido; uma divergência posterior gera proposta para aceitar ou rejeitar.
6. Abra **Investigar** para perguntas gerais do cenário, separadas do prontuário.
7. Use a aba **Exame físico** para sinais vitais e a aba **Diagnóstico e plano** para registro manual. Não há prescrição automática.
8. Espere **Rascunho salvo**, ou clique em Salvar rascunho (Ctrl+S). Atualize a página: os campos voltam, o texto integral temporário não.
9. Encerre a captação e clique em **Revisar consulta** (Alt+R). Confira cada campo preenchido. Salve para revisar depois ou confirme a finalização. Um registro finalizado fica bloqueado. Acréscimos podem ser registrados por **Prontuário → Adicionar retificação**, mantendo o original intacto.

O divisor dos painéis funciona por arraste ou setas do teclado quando focado. É possível ampliar um painel. Em telas estreitas há abas e um controle persistente de captação. Temas claro, escuro e automático, além de texto ampliado, ficam em Configurações. Apenas preferências visuais usam localStorage.

## Testar o microfone físico

Use somente conversa fictícia. No painel Transcrição escolha **Microfone · apenas teste de captação**, registre o aviso verbal e clique em **Iniciar teste**. Autorize o microfone no navegador. Observe o medidor, pause, retome e encerre. Se a permissão for negada, o sistema mostra o erro e a edição manual continua disponível.

Este teste usa `getUserMedia` e Web Audio, sem `MediaRecorder`, upload ou arquivos de áudio. **Não transcreve o som**. O teste automatizado usa um dispositivo de áudio sintético do Chrome; o microfone físico e a qualidade acústica ainda precisam ser verificados pelo usuário.

## Arquitetura e decisões

- `apps/web-mobile`: React + TypeScript + Vite, interface web responsiva.
- `apps/api`: Fastify + TypeScript, autenticação local demonstrativa e API REST.
- `packages/clinical-core`: campos, metadados, revisão, validação e proteção de edições.
- `packages/ai`: contrato de provedor, cenário e extrator determinístico conservador.
- `packages/shared/ports.ts`: contratos futuros de documentos, anexos, notificações e sincronização.
- `apps/api/migrations`: migração SQLite versionada.
- `tests`: testes clínicos, de API e de interface.
- `docs`: checkpoints, decisões, roteiro e screenshots.
- `.local` (ignorado pelo Git): banco e chave local de desenvolvimento. Não é incluído no código.

**Histórico da primeira entrega:** o primeiro frontend foi React Web; não é Expo ou aplicativo nativo. Evitamos o custo de infraestrutura adicional nesta máquina. O núcleo TypeScript poderá ser compartilhado com Expo, mas a interface DOM/CSS precisará ser adaptada. O banco é SQLite com uma implementação de repositório isolada; a migração para PostgreSQL exigirá um novo adaptador e migrações, não uma simples troca de configuração. Não existe Prisma nesta entrega.

Referências técnicas: [SQLite do Node](https://nodejs.org/api/sqlite.html), [Fastify](https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/), [Vite](https://vite.dev/guide/).

## Segurança e retenção nesta entrega

- Somente loopback, sem hospedagem, telemetria, contas externas ou cobrança.
- Senha configurável por variável de ambiente, derivada por scrypt em memória; cookie HttpOnly e SameSite=Strict; limite de tentativas de login. Sessões em memória, com verificação de inatividade e cookie de 30 minutos. Não há cadastro de contas ou MFA.
- Verificação de origem, cabeçalho de proteção em escritas, schemas estritos, consultas parametrizadas e limite de corpo da API.
- Pacientes e conteúdos de consultas são criptografados com AES-256-GCM antes de serem gravados no SQLite e no histórico. Identificadores, versões e metadados de auditoria permanecem visíveis. **O arquivo SQLite inteiro não é criptografado.**
- A chave de desenvolvimento fica na mesma máquina que o banco; isto não protege contra quem já possui acesso ao usuário Windows. Não substitui cofre de chaves, criptografia nativa segura ou proteção de backups.
- Atualização clínica usa versão esperada e transação; uma versão antiga recebe HTTP 409. A interface preserva o texto e permite comparar e conciliar a versão recebida pelo servidor. Tentativas divergentes recebidas pela API são preservadas criptografadas no servidor e podem ser conciliadas por campo. Não há sincronização entre dispositivos ou persistência web de alterações ainda não recebidas pelo servidor.
- Eventos de auditoria sem conteúdo clínico usam cadeia HMAC, verificada na inicialização. Detecta modificação interna testada; não é trilha inviolável: remoção do final da cadeia ou acesso à chave exige âncora externa e controles futuros.
- Versões salvas são preservadas. Edições intermediárias mantêm as últimas 100 alterações por campo. A auditoria não registra cada leitura de caractere, apenas eventos de API.
- Transcrição integral existe somente em memória na aba. A finalização remove o texto temporário ativo; recarregar/fechar a aba elimina as demais transcrições temporárias. Apenas fontes textuais incorporadas a campos clínicos seguem para o banco e suas versões.
- Não há fila, arquivo ou persistência de áudio. A API rejeita propriedades extras, inclusive `audio` e `transcript` em consultas. Não há fornecedor remoto com cópias a excluir.
- Não há promessa de exclusão física segura no disco, backup automático, exportação protegida ou restauração de backup validada nesta fase.

Variáveis do servidor (não usar prefixo VITE para segredos): `DOCEASY_DEMO_PASSWORD`, `DOCEASY_DATA_DIR` (padrão `.local`), `DOCEASY_PORT` (padrão 3001). Nenhuma chave de API é usada. Mudar a porta exige revisar a lista de origens da API.

## Limites conhecidos e próximos passos

O primeiro fluxo funciona; as fases completas do prompt mestre ainda não estão concluídas.

Ainda faltam: lista de problemas ativos e reconciliação clínica atual, agenda, anexos, receitas/documentos/PDF, CID, modelos adaptativos, desfazer/refazer clínico completo, provedor real de IA/transcrição, offline durável no navegador, service worker, sincronização entre dispositivos, backups independentes com restauração validada e validação regulatória.

Sem internet, o build e os rascunhos funcionam **enquanto o servidor local estiver acessível**. Se o servidor cair, a aba mantém as alterações em memória e mostra falha. Fechar a aba perde alterações ainda não salvas. Essa descrição é do cliente Windows com servidor local. A PWA para iPhone/iPad tem interface offline e cofre próprios; veja INSTALAR-PWA.md. Não há sincronização entre os clientes.

Há testes de tamanhos representativos no Chrome, sem comprovação em hardware Apple/Safari/Expo Go. Os testes de teclado e foco não equivalem a uma auditoria completa de acessibilidade ou desempenho. Os testes de segurança são funcionais e não substituem pentest.

Prioridade atual: concluir a validação física do cliente Expo e da transcrição Apple, depois sincronização e continuidade do prontuário móvel. Consulte o guia de iPhone/iPad para o estado atual.

Custo recorrente desta entrega: **R$ 0**. Nada foi publicado.