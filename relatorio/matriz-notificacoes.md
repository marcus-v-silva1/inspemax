# Notificações: evento × canal × destinatário

Gerado de `qa/notificacoes.json`.

| # | Evento | Quem deveria saber | No sistema | E-mail | Observação | Evidência |
|---|---|---|---|---|---|---|
| 1 | Prestadora se cadastra | Admin da prestadora | — | Sim | 'Sob análise' em texto puro (INC-04) | `evidencias/onboarding-email/01-prestadoras-sob-analise-p1-p2.jpg` |
| 2 | Backoffice libera a prestadora | Admin da prestadora | — | Sim | Texto puro, com convite (INC-08) | `evidencias/onboarding-email/05-prestadoras-acesso-liberado.jpg` |
| 3 | Cliente se cadastra | Admin do cliente | — | Sim | Convite 'Ative sua empresa' em ~1 min, sem análise (INC-05) | `evidencias/onboarding-email/02-cliente1-ative-sua-empresa.jpg` |
| 4 | Login do cliente com MFA | Usuário do cliente | — | Sim | Idioma alterna PT/EN (TRA-06) | `evidencias/onboarding-email/04-codigo-mfa-em-ingles-c1.jpg` |
| 5 | Admin da prestadora convida usuário | Novo usuário | — | Sim | Reaproveita o texto 'acesso liberado' (INC-27) | `evidencias/onboarding-email/08-convite-usuario-rt.jpg` |
| 6 | Admin do cliente convida usuário | Novo usuário | — | Sim | Em inglês; envio lento gera 2 e-mails (BUG-22, TRA-14) | `evidencias/onboarding-email/09-convite-operator-cliente1.jpg` |
| 7 | Cliente envia solicitação | Prestadora | Sim | Não | 'Nova solicitação de OS' | `evidencias/notificacoes/app-p1/02-lista-1.png` |
| 8 | Prestadora pede informações | Cliente | Sim | Não | Só o admin do cliente vê; Operator não | `evidencias/notificacoes/portal-c2/03-prestadora1-notificacoes.png` |
| 9 | Cliente responde e reenvia | Prestadora | Sim | Não | Chega como outra 'Nova solicitação', não como resposta | `evidencias/notificacoes/app-p1/notificacoes.txt` |
| 10 | Prestadora aceita | Cliente | Sim | Não | 'Solicitação aceita' + 'Ordem de serviço criada' | `evidencias/notificacoes/portal-c1/03-prestadora1-notificacoes.png` |
| 11 | OS criada / atribuída | Responsável na prestadora | Sim | Sim | Link do e-mail vai para produção (BUG-19) | `evidencias/onboarding-email/06-nova-os-atribuida.jpg` |
| 12 | Inspeção criada no aceite (8 inspeções) | Inspetor | Não | Não | Só as 2 criadas à mão ('Nova Inspeção') avisam (INC-24) | `evidencias/notificacoes/app-p1/notificacoes.txt` |
| 13 | Prestadora rejeita | Cliente | Sim | Não | Marcada como crítica no portal | `evidencias/notificacoes/portal-c1/03-prestadora1-notificacoes.png` |
| 14 | Cliente reabre | Prestadora | Sim | Não | 'Solicitação de OS reaberta' | `evidencias/notificacoes/app-p1/02-lista-1.png` |
| 15 | Cliente cancela | Prestadora | Não | Não | Some da fila sem aviso (INC-34) | `evidencias/notificacoes/app-p1/02-lista-1.png` |
| 16 | OS iniciada no campo | Cliente | Não | Não | Cliente só vê o status mudar (MEL-07) | `evidencias/notificacoes/portal-c1/03-prestadora1-notificacoes.png` |
| 17 | Relatório de campo sincronizado | Prestadora / cliente | Não | Não | Nenhum aviso de execução (MEL-07) | `evidencias/notificacoes/app-p2/02-lista-1.png` |
| 18 | RDO criado e sincronizado | Prestadora / cliente | Não | Não |  | `evidencias/notificacoes/app-p2/02-lista-1.png` |
| 19 | Recuperação de senha no app | Usuário | — | Sim | Senha temporária em texto (BUG-24) | `evidencias/onboarding-email/10-recuperacao-app-senha-temporaria.jpg` |
| 20 | Recuperação de senha no portal | Usuário | — | Sim | Token de 64 caracteres, em inglês (INC-28) | `evidencias/onboarding-email/11-recuperacao-portal-token.jpg` |
| 21 | Qualquer evento da empresa | Operator do cliente | Não | Não | Central vazia (0) para o Operator (INC-34) | `evidencias/notificacoes/portal-c1op/03-prestadora1-notificacoes.png` |