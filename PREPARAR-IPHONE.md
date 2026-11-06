# DocEasy: pacote para compilar e testar no iPhone

Este pacote contém o código-fonte e os lockfiles. Não é um IPA instalável: enviar o ZIP ao iPhone não instala o aplicativo. Não contém banco clínico, chave local, áudio, credenciais ou dependências instaladas. O projeto ainda não foi compilado com Xcode nem executado em hardware Apple.

## Caminho sem assinatura paga

É necessário um Mac com Xcode compatível com seu aparelho, Node 24+, ferramentas de compilação configuradas e uma conta Apple para assinatura pessoal. Extraia o ZIP no Mac e, no Terminal, dentro da pasta extraída, execute:

```sh
bash Preparar-iOS-no-Mac.sh
```

O script instala dependências dos lockfiles, confere TypeScript e tenta gerar uma build Release para o aparelho escolhido, com o JavaScript incorporado. Não contrata EAS, hospedagem ou APIs. Ele ainda não pôde ser executado no Windows. A instalação pode exigir ajustes de assinatura no Xcode; abra o workspace gerado em `apps/ios/ios`, escolha o Personal Team e um identificador de bundle disponível, selecione seu iPhone e execute. Autorize o aparelho conforme as instruções exibidas pelo iOS/Xcode.

A conta gratuita tem limitações de provisionamento e validade. Não equivale a distribuição livre por IPA ou TestFlight. Referências: [Expo development builds](https://docs.expo.dev/develop/development-builds/introduction/) e [contas Apple](https://developer.apple.com/help/account/basics/about-your-developer-account).

## Teste físico obrigatório

Use apenas frases e pacientes fictícios. Registre modelo do aparelho, versão do iOS, modo escolhido, resultado observado e erro exibido, sem coletar áudio clínico.

1. Abra o cofre e confira autenticação, criação de consulta e recuperação após fechar/reabrir a build própria. Expo Go permanece em memória. Para a PWA com cofre por senha, consulte INSTALAR-PWA.md.
2. Em Ajustes, escolha No aparelho, registre o aviso e inicie. Autorize microfone e reconhecimento. Se pt-BR local não estiver disponível, deve haver erro explícito, sem troca automática para rede.
3. Dite: “Não tive febre. Não tenho alergia a medicamentos.” Compare palavra por palavra. Atribua o interlocutor, incorpore e confira as negações nos campos. O organizador é limitado e pode exigir preenchimento manual.
4. Pause, retome, encerre; negue permissão; teste silêncio, fone desconectado, bloqueio, chamada e mudança de app. O microfone deve parar e a retomada deve ser explícita. Trechos parciais exigem conferência.
5. Corrija manualmente um trecho enquanto chegam resultados parciais; a correção deve permanecer. Resultados repetidos não devem duplicar o texto.
6. Teste modo local sem rede depois de preparar os recursos de idioma do aparelho. Confirme também por inspeção de tráfego: o teste automatizado de lógica não comprova ausência de rede no framework.
7. Se escolher o serviço Apple com rede, confirme o aviso específico. Disponibilidade e retenção são do fornecedor; o DocEasy não controla cópias externas.
8. Confira aferições, revisão, finalização e retificações; valide o cofre SQLCipher, Keychain, arquivos auxiliares e exclusão de backup no aparelho.

## Estado e pendências

O código e as exportações JavaScript foram testados no Windows. Nenhuma medida de precisão acústica real foi realizada. Não é possível declarar 100% funcional antes da compilação Swift e dos ensaios físicos. Sincronização entre dispositivos, recuperação/backup completo, módulos de agenda/documentos e requisitos de produção do prompt mestre continuam pendentes. A auditoria após atualizar as dependências encontrou cinco alertas moderados nas ferramentas de desenvolvimento, sem alertas altos/críticos; continuam pendentes antes de distribuição de produção.

Para experimentar a interface agora no Windows, use `Iniciar-iPhone-iPad.cmd` e Expo Go na mesma rede. Esse caminho não executa o módulo próprio de fala ou o cofre SQLCipher.