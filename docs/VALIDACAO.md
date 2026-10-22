# Validação da primeira entrega · 22/10/2026

## Resultado real

- TypeScript: `tsc --noEmit` passou.
- Build de produção: Vite 7.3.7 passou, 1.679 módulos; JavaScript aproximadamente 366,7 kB (111,7 kB gzip), CSS aproximadamente 37,9 kB (8,25 kB gzip).
- Vitest 5.0.5: **19 testes passaram**, em 2 arquivos (10 clínicos e 9 API/persistência).
- Playwright/Chrome: **8 testes passaram**, uma execução serial, aproximadamente 1,3 minuto.
- `npm audit --json`: **0 vulnerabilidades reportadas**, incluindo dependências de desenvolvimento, na verificação desta data. Não equivale a auditoria independente de segurança.
- Servidor final: GET `/api/health` retornou `ok: true`, `database: sqlite`, `audit: true`; GET `/` retornou HTTP 200.
- Servidor deixado rodando em segundo plano em **http://127.0.0.1:3001**. Senha demonstrativa: `doceasy-demo`. Reinicialização: `Iniciar-DocEasy.cmd`.
- Git local inicializado em `codex/initial-prototype`, sem remoto ou publicação.

## Cobertura executada

### Núcleo clínico e API

Negação, incerteza, correção com histórico, contradição, proteção de edição manual inclusive campo apagado, deduplicação, falas médicas não usadas como relato do paciente, frases não suportadas, revisão, limites de sinais vitais, autenticação, limitação de tentativas, proteção de origem/escrita, criação idempotente, validação de paciente, persistência, versões, conflito HTTP 409, recusa de áudio e transcrição integral na API, finalização revisada, imutabilidade, reabertura do banco, ausência do texto clínico de teste legível no arquivo SQLite, detecção de alteração em evento auditado e logout.

### Fluxos no navegador

1. Simulação progressiva, pausa, retomada, bloqueio do atalho de revisão durante captação e rascunho recuperado após recarga; texto temporário não reaparece.
2. Proteção de texto manual, proposta de correção, negação literal e painel de investigação.
3. Revisão obrigatória dos campos preenchidos e bloqueio após finalização.
4. Falha de salvamento sem apagar o texto, seguida de nova tentativa bem-sucedida.
5. Edição concorrente com preservação da versão aberta e aviso de conflito.
6. Microfone com dispositivo sintético do Chrome: início, pausa, retomada, encerramento e ausência de transcrição fabricada.
7. Divisor por teclado, temas, valores de cores no tema escuro, painéis/abas e ausência de overflow horizontal em três dimensões.
8. Alternância entre pacientes preservando rascunho e transcrição temporária por atendimento, sem misturar dados.

## Capturas reais e inspeção visual

- [Desktop claro, 1440 × 1000](screenshots/desktop.png)
- [Desktop escuro, 1440 × 1000](screenshots/desktop-dark.png)
- [Viewport representativo de iPad horizontal, 1080 × 810](screenshots/ipad-landscape.png)
- [Viewport representativo de iPhone, 430 × 932, anamnese](screenshots/iphone-anamnesis.png)
- [Viewport representativo de iPhone, 430 × 932, transcrição](screenshots/iphone-transcript.png)

As capturas contêm somente dados fictícios. Foram inspecionadas imagens de desktop, tema escuro, iPad horizontal e iPhone; um problema de cores herdadas do tema claro foi corrigido e verificado novamente.

## Falhas encontradas e corrigidas durante o trabalho

- O Acesso Controlado a Pastas do Windows bloqueou gravações em Documentos, inclusive o inicializador do sandbox. A implementação usa a outra pasta autorizada; as proteções do Windows não foram alteradas.
- Ajustes de tipagem em metadados clínicos e token de sessão.
- O primeiro teste de conflito criava um atendimento pela API e selecionava outro no histórico. A preparação agora usa o fluxo real da interface e passou.
- Conteúdo e fundo do tema escuro herdavam cores claras. Corrigido após inspeção das imagens; teste de cores acrescentado.
- A auditoria identificou alertas em versões antigas do servidor estático e do Vitest. Atualizados para `@fastify/static` 10.1.7 e Vitest 5.0.5; a auditoria final retornou zero alertas.
- Atalho de revisão passou a respeitar o encerramento da captação; sessão expirada encerra a captação e preserva o rascunho na tela de login.

## Avisos e verificações pendentes

O build emite dois avisos de anotações de otimização em comentários internos do Zod, removidas pelo bundler. Não há erro de compilação. O Playwright emite um aviso de variáveis de cor do terminal.

A ferramenta interativa de navegador do Codex não inicializou neste ambiente; o teste visual foi feito pela suíte Playwright com Chrome e capturas locais. A abertura da prévia no painel do Codex foi solicitada, mas retornou estado `queued`; o endereço HTTP foi verificado diretamente.

Ainda não foram executados: microfone físico com voz humana, Safari/iPhone/iPad reais, Expo Go, auditoria completa WCAG, benchmark clínico de desempenho, pentest, testes de backup/restauração, sincronização entre dispositivos ou validação legal/regulatória. Não há motor real de IA/transcrição.

## Custo e próximo checkpoint

Nenhum serviço pago ativado, conta criada ou código publicado. Custo adicional recorrente: **R$ 0**.

Próximo conjunto: cadastro validado de pacientes e prontuário longitudinal, recuperação durável de rascunhos/conflitos, retificação e escolha explícita do provedor de transcrição. Agenda, anexos e documentos continuam pendentes. O protótipo permanece restrito a dados fictícios.