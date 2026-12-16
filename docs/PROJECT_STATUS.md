# Estado do projeto

## 16/12/2026 · Portal 0.6.0 · Sites v6

O pacote dcc26720f0b2 foi publicado com acesso restrito ao proprietário. O site entregou a versão, a interface com Emitir documento e o atualizador esperado. A navegação e a sessão anônimas retornaram 401. O acesso de serviço não concedeu identidade de usuário. O login e a emissão reais continuam sem validação online.

O fluxo de impressão usa credencial externa conferida ou perfil previamente aprovado. A consulta pública do CFM pediu CAPTCHA. Não houve confirmação de titularidade, situação ativa ou habilitação da conta do piloto. O registro sugerido permanece somente na configuração privada, sem efeito sobre permissões. Não há assinatura digital. A conferência do modelo de controle especial físico tomou como referência a versão 2 da Anvisa. Ver [guia](PORTAL.md).

Passaram 110 testes em dez arquivos, quatro testes do fluxo local anterior, checagens TypeScript, compilação Vite e exportação Expo web. Com identidade fictícia no Worker local, a emissão sem segundo revisor funcionou em Chrome a 1360 px e WebKit a 390 e 820 px. Seis PDFs foram gerados e as oito páginas foram inspecionadas por extração de texto. A primeira via de controle especial também foi conferida visualmente. O teste de atualização 0.5.0 para 0.6.0 em Chrome preservou um rascunho e um marcador de teste no IndexedDB. Faltam aparelhos físicos, impressora, validação do titular e verificação do ambiente para dados reais.

## 15/12/2026 · Portal 0.5.0 · Sites v5

Publicação privada concluída. A política contém apenas o proprietário. O código da publicação é c0105ca577ce. Os três esquemas accounts, records e audit foram encontrados no banco remoto. GET anônimo na PWA e na sessão retornou 401. O acesso de serviço recuperou a interface, a versão e o atualizador com 200, mas não obteve sessão de usuário, que retornou 401. O navegador integrado não iniciou nesta sessão. O login de titular e a escrita e emissão autenticadas em produção não foram validados.

**Validação local com dados sintéticos**. Passaram as verificações TypeScript, a compilação Vite, a exportação Expo web e 106 testes em 10 arquivos. Os quatro testes de regressão do fluxo anterior de documentos passaram no Chrome. O Worker empacotado foi executado com armazenamento e autenticação de teste no Chrome a 1360 px e WebKit a 390 e 820 px. Foram conferidos rascunho, retomada, emissão de antimicrobiano, duas vias, duplicação, texto livre, meia folha, logomarca e cache. A inspeção do arquivo de antimicrobianos confirmou a distinção das vias e a ausência da marca de rascunho no PDF aprovado. Os testes de servidor exercitaram os cinco modelos, negação de acesso, separação de contas, conflito, restauração, cancelamento e reimpressão. Não houve impressão física ou teste em hardware Apple.

**Bloqueios de uso real**. Não há perfil aprovado, homologação de impressos, autorização de marca, contrato avaliado para dados de saúde, plano de recuperação externa validado ou auditoria de segurança concluída. O uso clínico permanece suspenso. Consulte [guia e pendências](PORTAL.md). As imagens abaixo são de testes locais com dados fictícios.

[Computador](screenshots/portal-1360.png) · [iPad simulado](screenshots/portal-820.png) · [iPhone simulado](screenshots/portal-390.png)

## Registro de etapas anteriores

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
