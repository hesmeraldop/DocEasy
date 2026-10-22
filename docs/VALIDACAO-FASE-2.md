# Validação · checkpoint 2 · 22/10/2026

## Resultado final

- TypeScript `tsc --noEmit`: passou.
- Build Vite 7.3.7: passou; 1.685 módulos. JavaScript aproximadamente 394,23 kB (119,56 kB gzip) e CSS 49,25 kB (10,05 kB gzip).
- Vitest 5.0.5: **38 testes passaram** em 5 arquivos. A suíte inclui os 19 testes anteriores, mais cadastro, APIs de prontuário/conflitos e migração/recuperação.
- Playwright com Google Chrome: **14 testes passaram**, execução serial de aproximadamente 2 minutos. Inclui os 8 fluxos anteriores e 6 fluxos novos.
- Total: **52 testes automatizados aprovados**.
- `npm audit --json`: **0 vulnerabilidades conhecidas reportadas**, incluindo desenvolvimento, na verificação deste checkpoint. Nenhuma dependência nova foi adicionada nesta fase.
- Migração no banco local existente: versões de esquema 1 e 2 registradas; comparação com `.local/pre-phase2.sqlite` confirmou `preMigrationVersionsRetained: true`; auditoria local retornou `true`.
- Servidor final disponível em **http://127.0.0.1:3001**. Verificação HTTP da página e endpoint de saúde executada após reinício.

## Verificações acrescentadas

### Cadastro

Cadastro mínimo sem CPF; normalização e dígitos verificadores do CPF; rejeição de CPF inválido/repetido ou com letras; datas impossíveis/futuras e ano bissexto; telefones/e-mail; busca por nome social, acentos e CPF formatado; rejeição de propriedades extras; criação idempotente; duplicidade por CPF ou nome/nascimento normalizados; edição com versão esperada; versões cadastrais criptografadas; conflito sem apagar formulário; retorno do cadastro rápido para a consulta.

### Prontuário e retificação

Isolamento entre pacientes; destaque somente de campos conferidos de consultas finalizadas; manutenção de fontes e incerteza; rascunhos separados dos fatos conferidos; retificação com motivo/texto, idempotência e autoria demonstrativa; recusa antes da finalização e de entradas inválidas; registro original e versão intactos após acréscimo; visualização da evolução de duas aferições fictícias reais do cenário de teste; avisos sobre retificações ligadas ao histórico.

### Conflitos e migração

Preservação criptografada e idempotente da tentativa divergente; recuperação após reinício do servidor; reabertura e conciliação pela interface após recarga; escolha explícita por campo; nova revisão exigida em campos alterados; proteção contra uma terceira edição durante a conciliação; tentativa tardia preservada sem substituir consulta finalizada; originais e snapshots preservados depois da resolução.

Migração a partir do esquema anterior com paciente legado, chave e rascunho clínico existentes; reabertura sem reaplicar migração; abertura do snapshot prévio; cópia para diretório isolado com a mesma chave e recuperação dos registros. A restauração de teste não substituiu o banco local de uso.

### Interface

Fluxos originais de consulta, revisão, falha de salvamento, áudio sintético, temas e alternância de pacientes continuaram passando. Novas telas verificadas em desktop e viewport de iPhone, além dos testes anteriores de viewport de iPad. Sem overflow horizontal nos cenários testados. Formulários pedem descarte explícito ao fechar com alterações e registram aviso de navegação com conteúdo não salvo.

## Capturas reais desta fase

- [Cadastro desktop](screenshots/fase2/cadastro-desktop.png)
- [Prontuário e retificação](screenshots/fase2/historico-desktop.png)
- [Evolução de aferições](screenshots/fase2/evolucao-desktop.png)
- [Comparação de conflito](screenshots/fase2/conflito-desktop.png)
- [Prontuário em viewport de iPhone](screenshots/fase2/historico-iphone.png)
- [Cadastro em viewport de iPhone](screenshots/fase2/cadastro-iphone.png)

Imagens foram inspecionadas. Um aviso transitório que cobria parte do título do diálogo foi suprimido enquanto houver diálogo aberto. O gráfico informa quando valores estruturados originais têm retificações vinculadas.

## Ocorrências e limites

Na primeira rodada de navegador, 13 de 14 testes passaram. O teste de microfone excedeu a espera de 10 segundos pela entrada em captação; a evidência ao final já mostrava captação ativa, sem erro de permissão. O teste passou a aguardar explicitamente o controle de pausa habilitado, com até 30 segundos para inicializar o dispositivo sintético e limite total de 60 segundos para esse caso. Na rodada final ele passou em aproximadamente 8,4 segundos. Não foi usado microfone físico nem gravada voz humana.

O build continua emitindo avisos de comentários de otimização do Zod; o Playwright avisa sobre variáveis de cores do terminal. Não foram erros de compilação/teste. O sandbox do executor continua falhando na inicialização nesta máquina; comandos foram executados no diretório alternativo autorizado, sem alterar o Acesso Controlado a Pastas do Windows. A abertura do painel de prévia foi solicitada e retornou `queued`; HTTP e interface foram verificados pelas ferramentas de teste locais.

Estes testes não comprovam conformidade legal/regulatória, segurança para dados reais, WCAG completo, validade de assinatura, performance em escala ou funcionamento em hardware Apple/Safari. CPF validado sintaticamente não comprova identidade. Retificações usam autor demonstrativo e não assinatura digital.

A recuperação durável se limita a dados recebidos pelo servidor local. Conteúdo ainda não enviado durante falha do servidor permanece em memória na aba. Não há PWA/offline protegido, sincronização entre dispositivos, backup independente ou política final de retenção de snapshots.

## Entrega e próximo conjunto

Guia de uso e principais arquivos: [FASE-2.md](FASE-2.md). README e roadmap atualizados. Checkpoint salvo somente no Git local; nada publicado. Custo adicional recorrente: **R$ 0**.

Próximos trabalhos: transcrição real com avaliação explícita de privacidade e custo, recuperação offline protegida, agenda e documentos com validação e recuperação. Dados exclusivamente fictícios até revisão de segurança e demais requisitos de uso real.