# Idiomas: sistema × papel × tópico

Varredura automática do texto de cada tela (pt, en, es) com revisão manual dos falsos positivos (palavras comuns aos idiomas, como 'Total', 'Técnica', 'Ver detalhes'). ✓ = sem texto em outro idioma; ⚠ = há problema (ver achado). 'Dashboard' em PT foi aceito como termo de uso corrente.

| Sistema | Papel | Tópico | Português | Inglês | Espanhol |
|---|---|---|---|---|---|
| App web | Prestadora (admin) | Acesso · login, cadastro, esqueci a senha | ⚠ TRA-01, TRA-04, DIG-01, BUG-01 | ⚠ TRA-02 | ⚠ TRA-02, TRA-03, DIG-01 |
| App web | Prestadora (admin) | Acompanhamento · Dashboard | ⚠ TRA-07 | ✓ | ✓ |
| App web | Prestadora (admin) | Tratamento · Fila de OS e diálogos | ⚠ TRA-11, DIG-05 | ✓ | ✓ |
| App web | Prestadora (admin) | Planejamento · OS, Tarefas, Calendário | ⚠ TRA-12, DIG-04, DIG-07 | ✓ | ✓ |
| App web | Prestadora (admin) | Cadastros · Clientes, Equipamentos | ⚠ DIG-09 | ✓ | ✓ |
| App web | Prestadora (admin) | Administração · Usuários, Equipe, Auditoria, Configurações | ⚠ INC-32 (ações em EN), INC-26 | ✓ | ✓ |
| App web | Prestadora (admin) | Notificações · sino | ✓ | ⚠ TRA-17 | ⚠ TRA-17 |
| App web | Prestadora (Responsável Técnico) | Todas | não testado (conta bloqueada, BUG-23) | não testado | não testado |
| Portal | Cliente (admin) | Acesso · login, cadastro, ativação, MFA | ⚠ INC-02 (sem seletor no login) | ⚠ TRA-06 (código), INC-28 | não há tela pública em ES (sem seletor) |
| Portal | Cliente (admin) | Abertura · Solicitar OS (4 etapas) | ✓ | ⚠ TRA-10, TRA-09 | ✓ |
| Portal | Cliente (admin) | Tratamento · Minhas solicitações, reabrir, cancelar | ✓ | ⚠ TRA-15, TRA-16 (diálogos mistos) | não testado (diálogos só em EN/PT) |
| Portal | Cliente (admin) | Acompanhamento · Dashboard, Minhas OS, detalhe | ✓ | ⚠ TRA-13 (data ISO) | ✓ |
| Portal | Cliente (admin) | Notificações | ✓ | ⚠ TRA-17 | ⚠ TRA-17 |
| Portal | Cliente (admin) | Administração · Empresa, Usuários, Auditoria | ⚠ INC-32 | ⚠ INC-32 | ⚠ INC-32 |
| Portal | Cliente (admin) | Cadastros · Unidades, Prestadoras | ✓ | ⚠ TRA-09 | ✓ |
| Portal | Cliente (admin) | Entrega · Relatórios | ✓ | ✓ | ✓ |
| Portal | Cliente (admin) | Preferência de idioma | ⚠ BUG-30 (não salva) | ⚠ BUG-30, TRA-08 | ⚠ BUG-30 |
| Portal | Cliente (Operator) | Dashboard, Solicitar, Minhas solicitações, Minhas OS, Notificações, Empresa | ✓ | ✓ (idioma salvo da conta) | ✓ |
| App de campo | Prestadora (inspetor) | Acesso · login, vínculo, termos | ⚠ INC-02, INC-16 | sem seletor (segue o usuário só depois de entrar) | sem seletor |
| App de campo | Prestadora (inspetor) | Execução · Início, OSs, Inspeções, RDOs, Sincronizar | ⚠ DIG-06, DIG-08 | ⚠ TRA-18 | ⚠ TRA-18, TRA-19 |
| E-mails | Todos | Onboarding, códigos, convites, recuperação, atribuições | ⚠ INC-04, INC-27, DIG-02 | ⚠ TRA-06, TRA-14, INC-28 (chegam em EN sem pedir) | não recebido em ES |