# DocEasy

DocEasy é um protótipo de prontuário para desenvolver e testar, com dados fictícios, o fluxo de um atendimento médico. O foco é acompanhar a conversa, organizar a anamnese sem inventar fatos e manter cada conclusão sujeita à revisão manual. O GitHub guarda código, migrações, testes e documentação. Dados de atendimento, chaves e backups ficam fora do repositório.

## Documentos médicos na web

[Abrir o portal privado](https://doceasy-pwa-teste-hesme.hesmeraldopgpt.chatgpt.site/mobile/) · [Guia de configuração, emissão e limites](docs/PORTAL.md) · [Histórico de alterações](CHANGELOG.md).

A PWA 0.6.0 inclui os três receituários, atestado e relatório. O piloto está restrito e usa dados fictícios. A impressão definitiva exige perfil verificado. O ambiente ainda requer validação para tratamento de dados reais. O PDF final é destinado à impressão e assinatura manuscrita. A demonstração e o cofre anteriores permanecem em **Ajustes**.

## Funcionalidades

- Cadastro completo e rápido, busca de pacientes, validação e controle de duplicidades.
- Atendimento em painéis de transcrição e anamnese, com adaptação para telas pequenas, temas e texto ampliado.
- Simulação em português, teste de captação no desktop e adaptadores de reconhecimento para PWA e Apple Speech.
- Citações vinculadas a campos, preservação de negações, propostas de divergência e proteção de edições manuais.
- Aferições, exame físico, diagnóstico e plano editáveis. Os campos fornecem uma base para a organização clínica. Conversão e exportação em SOAP estão no roteiro.
- Histórico longitudinal, revisão, finalização imutável, retificações vinculadas, controle de versões e conciliação no servidor local.
- Sessão de demonstração e SQLite local com conteúdos cifrados. PWA instalável com interface offline e cofre opcional por senha.

## Arquitetura

- **apps/api** — Node.js, Fastify, Zod, SQLite, autenticação e API REST. Migrações em apps/api/migrations.
- **apps/web-mobile** — interface React/TypeScript, Vite, CSS e ícones Lucide para o computador.
- **apps/ios** — Expo SDK 58, React Native e React Native Web. Inclui módulo Swift para Apple Speech e cofre nativo em desenvolvimento.
- **packages/clinical-core** — schemas e regras de pacientes, consultas, histórico, aferições, revisão e retificação.
- **packages/ai** — transcrição, regras de extração e cenário demonstrativo. O processamento semântico atual é determinístico.
- **packages/shared** — contratos para integrações futuras.
- **scripts**, **tests**, **docs** — inicialização e empacotamento, testes Vitest/Playwright, especificação e capturas fictícias.

Consulte [arquitetura](docs/ARCHITECTURE.md), [estado atual](docs/PROJECT_STATUS.md), [requisitos](docs/REQUISITOS-MESTRE.md) e [roteiro](docs/ROADMAP.md).

## Instalar e executar

Instale Git, Node.js 24 ou superior e npm. O SQLite usa a API do Node. Execute os comandos a partir da raiz clonada.

    git clone https://github.com/hesmeraldop/DocEasy.git
    cd DocEasy
    npm ci
    npm ci --prefix apps/ios
    npm ci --prefix apps/portal
    npm run build
    npm start

Abra http://127.0.0.1:3001 com a senha fictícia **doceasy-demo**. No Windows, Iniciar-DocEasy.cmd inicia a versão compilada. Para editar com Vite, execute npm run dev e abra http://127.0.0.1:5173. Para encerrar, use Ctrl+C. A API escuta somente em loopback.

Em uma avaliação, escolha o paciente de demonstração, inicie a simulação, confira as fontes de cada campo, salve e recarregue. Use a revisão antes de finalizar. Pelo histórico, registre retificações separadas de consultas já finalizadas.

### Configuração

Configure variáveis no ambiente do processo. O npm start não carrega .env automaticamente. Para testar com um arquivo próprio, copie .env.example para .env e inicie com node --env-file=.env --import tsx apps/api/src/index.ts após compilar.

| Variável | Exemplo | Uso |
|---|---|---|
| DOCEASY_DEMO_PASSWORD | doceasy-demo | Senha fictícia do servidor de teste |
| DOCEASY_PORT | 3001 | Porta do servidor. Ao mudar, confira as origens permitidas e o proxy Vite |
| DOCEASY_DATA_DIR | .local | Diretório local do SQLite e da chave. Use um diretório isolado para testes |

Nenhuma chave de API ou conta da OpenAI é necessária. Configuração de produção exige identidade, gestão de chaves, TLS e políticas de retenção, entre outros controles.

## Compilar, testar e implantar

    npm run build
    npm run mobile:typecheck
    npm run mobile:export:web
    npm test
    npm run test:e2e

Use Chrome instalado para npm run test:e2e. Compile o desktop e exporte a PWA antes do Playwright. Para repetir os cenários móveis em WebKit, execute npx playwright install webkit e npx playwright test --config playwright.webkit.config.ts.

- **Desktop** — npm run build gera dist. npm start serve o frontend e a API local no mesmo endereço.
- **Portal privado** — siga [o guia do servidor e da PWA](docs/PORTAL.md). O pacote estático sozinho não atende ao portal.
- **PWA de demonstração local** — npm run mobile:export:web prepara apps/ios/web-dist. Reinicie o servidor local para abrir /mobile/. Para hospedar, execute node scripts/package-pwa.mjs após exportar e publique somente Entregas/doceasy-pwa-site/dist em um servidor estático HTTPS preservando /mobile/. Veja [instalação PWA](INSTALAR-PWA.md).
- **iOS** — npm run mobile:export:ios gera JavaScript. Para compilar a aplicação e a ponte Swift, siga a [preparação no Mac](PREPARAR-IPHONE.md). No Windows, Iniciar-iPhone-iPad.cmd abre a demonstração de interface pelo Expo Go.

## Limites e continuidade

Use informações fictícias. A API usa identidade demonstrativa e não está aprovada para exposição pública ou uso clínico. O cofre web não sincroniza entre aparelhos e pode ser perdido se o armazenamento for limpo. A PWA depende da disponibilidade do serviço de fala e exige consentimento explícito para rede. O módulo Apple local, a precisão acústica e o armazenamento nativo precisam de teste em hardware físico. Nenhuma gravação é persistida pelo DocEasy.

Prioridades: validar transcrição e armazenamento em aparelhos Apple, definir formato clínico com procedência, adaptar o fluxo à central web e validar autenticação, segurança e recuperação antes de qualquer piloto com dados reais. Veja [pendências técnicas](docs/PROJECT_STATUS.md).
