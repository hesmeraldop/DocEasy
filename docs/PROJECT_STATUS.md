# Estado do projeto

Atualização de 14/12/2026 — [Documentos da PWA](DOCUMENTOS.md). A geração local de quatro tipos de rascunho PDF está implementada no cliente web Expo. A validação de habilitação, a assinatura, a integração ao SNCR e a emissão para uso real estão pendentes.

Data de inventário: 09/12/2026. Protótipo para dados fictícios. Os relatórios abaixo documentam a validação de cada etapa.

| Estado | Escopo |
|---|---|
| Implementado e com testes automatizados existentes | Cadastro, busca, controle de duplicidade, histórico longitudinal, anamnese, aferições, revisão, finalização, versões, retificações, autenticação demonstrativa, auditoria e conciliação pela API local. Simulação, preservação de negações e revisões, fluxo móvel e cofre web |
| Verificado em etapa anterior | PWA publicada em HTTPS com manifesto, ícones, instalação no Chrome, cache estático e recarga offline. Testes de layout móvel em Chrome e WebKit no Windows. Veja PWA-VALIDACAO.md |
| Implementado no código, aguardando teste físico | Ponte Swift, reconhecimento local Apple em pt-BR, reconhecimento com rede, recuperação após chamadas/interrupções, proteção de arquivos, SQLCipher, Keychain e autenticação do dispositivo em build própria |
| Parcial ou experimental | Reconhecimento web depende do navegador e rede. A PWA informa a disponibilidade e permite edição manual. Desktop mede sinal, mas transcrição no computador é simulada. Extração por regras tem cobertura restrita. PWA salva por origem com senha e sem recuperação. Estrutura clínica e diagnóstico/plano comportam edição por campos; SOAP automático ainda não existe |
| Planejado | Central web, ingestão controlada de consultas do ChatGPT, SOAP, sincronização, backup com restauração, identidade segura, agenda, documentos, anexos, exportação e assistente adaptativo |

A revisão do seletor de fala que estava pendente na árvore local integra esta migração com os testes correspondentes. A versão hospedada pode ter uma revisão diferente do GitHub.

Problemas e pendências: validar Safari e PWA em iPhone/iPad real, disponibilidade e precisão acústica em pt-BR, build e assinatura Xcode, retenção e recuperação de dados, segurança de produção, acessibilidade e políticas de uso clínico. A senha demonstrativa da API e o serviço local servem à avaliação com fixtures. Relatórios de dependências de checkpoints anteriores não representam uma auditoria atual.

A cópia ativa conserva os checkpoints anteriores. O diretório original sem commits e os arquivos gerados em .local e Entregas não são fontes. A especificação anexada original está reproduzida integralmente em REQUISITOS-MESTRE.md. Bancos, chaves, logs, perfis de teste e arquivos de implantação gerados continuam fora do Git. O histórico inclui caminhos Windows antigos em documentação; eles não são necessários à execução. Imagens versionadas são capturas das interfaces demonstrativas.
