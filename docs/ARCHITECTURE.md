# Arquitetura atual

A partir de 0.6.0, o controle da emissão é individual. O servidor compara a conta autenticada e o cadastro ao vínculo profissional externo, com alternativa de revisão manual. A suspensão explícita do administrador continua prevalecendo. A impressão não depende da antiga liberação global inicial. A sugestão de cadastro é isolada das credenciais. Consulte [Portal](PORTAL.md).

## Portal publicado em 15/12/2026

A exportação Expo com DOCEASY_PORTAL ativo abre Portal.web.tsx. O fluxo anterior de WebGate continua isolado. Documents.web.tsx usa o mesmo layout de PDF e SVG do servidor. A única escolha de médico no portal vem da sessão. A versão local não tem emissão. Consulte [operação e segurança](PORTAL.md).

O Worker de apps/portal serve os recursos da PWA no próprio domínio. A hospedagem autentica a conta e o servidor rejeita chamadas sem identidade. A API autoriza operações por titular, função e revisão da conta. As alterações exigem JSON, cabeçalho específico e origem local. A interface não guarda tokens. O cache do aplicativo inclui apenas recursos do pacote. Não há envio de consultas do cofre para o portal.

O servidor recebe rascunhos validados por Zod. D1 guarda accounts, records e audit. A primeira chave de acesso ao histórico é um resumo do identificador da conta no site. Cada gravação condicional cria uma revisão e registra o evento em lote. Criptografia autenticada protege os conteúdos. A confirmação requer perfil conferido, liberação institucional e revisão coincidente. O servidor valida e renderiza novamente a partir da revisão persistida e do cadastro autorizado, sem confiar em um PDF ou médico recebido do cliente. O objeto cifrado em R2 é recuperado pelo titular por uma rota sem cache. A duplicação ganha outro identificador. O cancelamento preserva o objeto.

O restante deste documento descreve os módulos locais e nativos. A API Fastify do computador não participa da publicação privada.

## Componentes e execução

| Local | Implementação | Responsabilidade |
|---|---|---|
| apps/web-mobile | React, TypeScript, Vite, CSS, Lucide | Interface responsiva do computador. Cadastro, foco na consulta, microfone de teste, histórico, revisão e conciliação |
| apps/api | Node 24, Fastify, SQLite do Node, Zod | API REST em loopback, sessão demonstrativa, pacientes, atendimentos, retificações, conflitos, histórico e auditoria. Serve os builds web quando presentes |
| apps/ios | Expo SDK 58, React Native, React Native Web | Cliente iPhone/iPad e PWA em /mobile/. Interface, ditado, aferições, revisão e repositórios por plataforma |
| apps/ios/modules/doceasy-speech | Swift, AVAudioEngine, Apple Speech | Ponte Expo para amostras de áudio em memória, reconhecimento em pt-BR, permissões e interrupções |
| packages/clinical-core | TypeScript, Zod | Schemas e regras para pacientes, campos de anamnese, sinais vitais, fonte, versões, revisão, histórico e retificações |
| packages/ai | TypeScript | Cenário fictício, extração determinística de citações, controlador de sessões de fala e combinação de fragmentos |
| packages/shared | TypeScript | Contratos para documentos, anexos, notificações e sincronização futura |
| tests e scripts | Vitest, Playwright, Metro, PowerShell e shell | Testes, inicialização, build web, PWA e preparação iOS |

Os lockfiles da raiz e de apps/ios são independentes. O código Expo importa o núcleo compartilhado por caminhos relativos e o Metro inclui packages no mapa de resolução.

## Computador com servidor local

Vite encaminha /api ao Fastify durante o desenvolvimento. O build padrão é servido pelo Fastify em http://127.0.0.1:3001. A autenticação usa senha demonstrativa, scrypt, limitação de tentativas e cookies HttpOnly/SameSite com expiração. Sessões ficam em memória. A API valida origem e cabeçalho de escrita.

A API cobre /api/health, sessão, pacientes, histórico por paciente, consultas, retificações, conflitos e auditoria. Os schemas rejeitam campos inesperados. A camada Store aplica migrações SQL versionadas, valida versão esperada e preserva versões salvas e conflitos recebidos. O conteúdo clínico é cifrado com AES-256-GCM. Metadados permanecem pesquisáveis pelo serviço. A auditoria usa HMAC encadeado. Banco e chave são locais, gerados em execução, e ficam em DOCEASY_DATA_DIR.

## Cliente móvel e PWA

O Expo seleciona adaptadores .native e .web. Na build própria para iOS, o código usa autenticação do dispositivo, Keychain via SecureStore e SQLCipher. A proteção de arquivos e exclusão de backup dependem da ponte Swift. O Expo Go usa memória. A preparação nativa exige macOS e Xcode e aguarda teste físico.

A PWA pode usar o cofre opcional IndexedDB, com PBKDF2-SHA256 e AES-GCM e controle transacional de revisão. O perfil temporário perde os dados ao fechar. O service worker guarda só arquivos estáticos publicados em HTTPS, com escopo /mobile/. O cofre, a senha e as respostas da API ficam fora do cache. O cliente móvel não se conecta ao banco do computador.

## Fala e fluxo clínico

A simulação gera fragmentos conhecidos. O desktop tem medidor de microfone e simulação. A PWA usa a Web Speech API quando disponível e com aceite para o serviço de rede. O iOS nativo permite solicitar reconhecimento local estrito ou o serviço Apple explicitamente. O mecanismo de revisão preserva parciais, negações e edições manuais. O profissional atribui e revisa os trechos antes de incorporá-los. O organizador extrai citações por regras e mantém propostas para conflitos. Campos clínicos, aferições e diagnóstico/plano manual compõem o atendimento. A versão finalizada é imutável e aceita retificações vinculadas.

A transcrição integral permanece em memória e o DocEasy não grava áudio em arquivo. O provedor de fala do navegador ou sistema segue suas próprias regras. Nenhuma chave de IA é necessária. Importar do ChatGPT e estruturar SOAP automaticamente são planos futuros.
