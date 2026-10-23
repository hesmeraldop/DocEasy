# Validação do cliente iPhone/iPad — 22/10/2026

Estado: cliente React Native implementado e verificado no Windows, com código Swift ainda sem compilação ou teste físico. Uso exclusivamente fictício. Esta validação não declara o aplicativo liberado para uso clínico.

## Resultados executados

| Verificação | Resultado |
|---|---|
| TypeScript do projeto principal | Sem erros |
| TypeScript do cliente móvel, versão 6.0.3 recomendada pelo Expo | Sem erros |
| `expo install --check` | Dependencies are up to date |
| Testes Vitest de núcleo, API, migração, pacientes e cliente móvel | 60 passaram |
| Playwright no Google Chrome, incluindo os checkpoints anteriores | 19 passaram |
| Exportação web Expo | 330 módulos; prévia `/mobile/` |
| Exportação JavaScript/Hermes iOS | 795 módulos; pacote de aproximadamente 2,5 MB |
| Autolinking Apple | `doceasy-speech` → `DocEasySpeechModule` detectado |
| Introspecção Expo | iPad habilitado, descrições de microfone/fala presentes, SQLCipher `true` |
| Expo Go pelo servidor de desenvolvimento | Manifesto iOS HTTP 200, nome DocEasy, SDK 58.0.0 e launchAsset presentes; servidor temporário encerrado após teste |
| Servidor principal atualizado | Health HTTP 200, auditoria válida, prévia móvel HTTP 200 |
| Build Vite do cliente Windows | Concluído |

São **79 testes automatizados** nesta rodada. Desses, 21 novos testes do primeiro arquivo móvel e um teste adicional de revisão totalizam 22 testes móveis no núcleo; cinco testes de interface exercitam o cliente React Native na web. As demais verificações preservam o comportamento do cliente/API anteriores.

Os testes de fala usam um port controlado e um reconhecedor Web Speech simulado no navegador. Exercitam a lógica e os adaptadores, sem avaliar reconhecimento acústico, serviços reais, aparelho físico ou o módulo Swift em execução.

Casos móveis: aviso e escolha de rede; recusa de local sem suporte e sem fallback; permissão negada ou cancelada; confirmação de início; uma sessão por vez; descarte de eventos antigos; final recebido durante parada; interrupção e retomada explícita; fidelidade de negação; correção manual preservada; atribuição humana de interlocutor; conferência de trecho parcial; incorporação conservadora; cadastro; revisão; finalização imutável; isolamento de snapshots; concorrência; schema sem áudio/transcrição integral; propostas atualizadas sem duplicar identificadores.

As capturas `screenshots/ios/iphone-consulta.png` (390 × 844) e `screenshots/ios/ipad-consulta.png` (1080 × 810) foram inspecionadas visualmente. Comprovam a prévia Chrome nesses tamanhos; não equivalem a screenshots de dispositivos Apple.

Para reproduzir, gere o build principal e a exportação web móvel **antes** de iniciar o servidor Playwright. Ele registra a presença da prévia ao iniciar. Uma rodada iniciada durante a regeneração dos assets não encontrou a prévia; a rodada final, com os artefatos completos, passou nos 19 casos.

## Auditoria das dependências

- Projeto principal: `npm audit` sem vulnerabilidades reportadas.
- Cliente Expo: 15 alertas de severidade alta, derivados de duas dependências transitivas e propagados pela cadeia Expo/Metro/React Native.
- `braces` 3.0.3: [GHSA-vfj7-8cjw-p6xm](https://github.com/advisories/GHSA-vfj7-8cjw-p6xm).
- `node-forge` 1.4.0: [GHSA-86w9-cpqp-85rv](https://github.com/advisories/GHSA-86w9-cpqp-85rv).

Na consulta ao registro npm desta execução, essas eram as versões publicadas mais recentes. O `npm audit` sugeria regressões incompatíveis do Expo/React Native; elas não foram aplicadas. Os alertas ficam pendentes de correção compatível e análise antes de distribuição. O servidor Metro é ferramenta de desenvolvimento: não o exponha publicamente. O iniciador usa LAN, sem túnel público; o teste temporário já foi encerrado.

Os relatórios técnicos locais ficam em `.local/root-audit.json`, `.local/mobile-audit.json`, `.local/ios-config.json`, `.local/ios-autolinking.json` e `.local/ios-manifest.json`, fora do Git. Não contêm áudio ou conversa clínica.

## Limitações verificáveis

Não foi executado Xcode, CocoaPods, compilador Swift, iOS Simulator, EAS Build, TestFlight ou instalação no iPhone/iPad. O usuário informou apenas Windows e ausência de Apple Developer paga. O arquivo Hermes não é um IPA. A geração de código/configuração não comprova SQLCipher, Keychain, proteção de arquivos, exclusão de backup ou Apple Speech no aparelho.

A opção local está implementada com exigência explícita no código nativo, mas suporte de pt-BR varia por dispositivo e recursos instalados. O serviço Apple/navegador pode processar externamente, com retenção fora do controle do DocEasy; não há API comercial configurada. A qualidade clínica da fala e a ausência de tráfego no modo local precisam ser medidas em hardware real.

A prévia web e o Expo Go usam memória, sem cofre clínico persistente. O cofre da build própria foi preparado, mas só deve ser considerado funcional após compilação e testes físicos. Não há sincronização, restauração, auditoria inviolável nativa ou paridade completa de retificações/aferições/documentos nesta versão.