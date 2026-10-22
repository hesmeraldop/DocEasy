# Checkpoints do DocEasy

## Primeira entrega

- Preparação e diagnóstico: executados; pasta original bloqueada pelo Windows. Pasta alternativa autorizada usada.
- Base visual: foco clínico, dois painéis 45/55, divisor, expansão, abas mobile, temas, texto ampliado, dashboard e navegação.
- Núcleo demonstrativo: simulação incremental, edição manual protegida, negação literal, correção explícita, incerteza e propostas de divergência.
- Fluxo clínico mínimo: seleção de paciente fictício, múltiplos atendimentos, sinais vitais com validação, registro manual, revisão e finalização imutável.
- Persistência: SQLite local, conteúdo criptografado, versões, concorrência otimista e auditoria HMAC de demonstração.
- Captação: teste de microfone sem armazenamento; transcrição real pendente.

Este checkpoint não representa a conclusão integral das fases 0 a 3. Consulte o README para os limites de segurança, retenção e offline.

## Próximo conjunto de tarefas

1. Cadastro de pacientes com validação, pesquisa, prevenção de duplicidade e acesso auditado.
2. Histórico longitudinal com antecedentes, alergias e medicamentos vinculados a registros revisados; retificação de finalizados.
3. Recuperação durável e protegida de rascunhos e conflitos antes de implementar sincronização.
4. Adaptador de transcrição real, inicialmente local ou gratuito, sem persistência de áudio e com testes em português brasileiro.
5. Agenda e documentos com validação e exportação; testes de restauração antes de declarar backup funcional.
6. Avaliar migração PostgreSQL e cliente Expo conforme necessidades reais de uso e sincronização.
7. Ensaios em dispositivos Apple reais, acessibilidade e segurança; revisão profissional/legal antes do uso clínico real.