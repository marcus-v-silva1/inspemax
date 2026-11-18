# Fluxo da OS por tela · roteiro de reteste

Gerado de `qa/fluxo-os.json`. Senhas ficam só no `.env.local`.

## Usuários de teste existentes

| Papel | Sistema | E-mail | Uso |
|---|---|---|---|
| Cliente 1 (administrador) | portal-dev | marvmms+inspemax-c1@gmail.com | Solicitar, acompanhar, responder, reabrir |
| Cliente 1 · Operator | portal-dev | marvmms+inspemax-c1op@gmail.com | Acompanhar com perfil restrito |
| Cliente 2 (administrador) | portal-dev | marvmms+inspemax-c2@gmail.com | Solicitar, acompanhar, responder |
| Prestadora 1 (administrador) | app-dev + field-dev | marvmms+inspemax-p1@gmail.com | Fila, aceite, planejamento, campo |
| Prestadora 1 · Responsável Técnico | app-dev | marvmms+inspemax-p1rt@gmail.com | Aprovar relatório (BLOQUEADA pelo BUG-23) |
| Prestadora 2 (administrador) | app-dev + field-dev | marvmms+inspemax-p2@gmail.com | Fila, aceite, planejamento, campo, RDO |

## Passos

### 1. Acesso · portal-dev · /login (+ código por e-mail)

- **Usuário:** Cliente 1 ou 2
- **O que fazer:** E-mail, senha e, quando pedido, o código de 6 dígitos
- **O que validar:** Senha errada, código antigo, MFA pedido sempre do mesmo jeito, idioma
- **Status:** Testado
- **Achados:** INC-06, INC-11, INC-12, TRA-06, MEL-08
- **Evidência:** `evidencias/login/cliente1-mfa/`

### 2. Acesso · portal-dev · /selecionar-prestadora

- **Usuário:** Cliente 1 ou 2
- **O que fazer:** Escolher a prestadora da sessão
- **O que validar:** Só prestadoras vinculadas; idioma
- **Status:** Testado
- **Achados:** TRA-06
- **Evidência:** `evidencias/login/cliente1-mfa/03-apos-codigo.png`

### 3. Pré-requisito · portal-dev · /unidades-plantas → New unit / plant

- **Usuário:** Cliente (administrador)
- **O que fazer:** Código, nome, endereço, CEP, fuso
- **O que validar:** Vazio, CEP/número/fuso inválidos, clique duplo
- **Status:** Testado
- **Achados:** BUG-10, INC-10, TRA-09
- **Evidência:** `evidencias/cadastros/unidade-cliente2/`

### 4. Abertura · portal-dev · /solicitar-os · etapa 1 Identificação

- **Usuário:** Cliente
- **O que fazer:** Unidade, TAG, ativo, área, descrição, tipo, prioridade, data desejada
- **O que validar:** Obrigatórios, data no passado, texto > 4.096, tipo pré-selecionado; caracteres especiais/HTML (CT-53: ok)
- **Status:** Testado
- **Achados:** MEL-05, BUG-25, BUG-26, INC-30
- **Evidência:** `evidencias/gaps/solicitacao-anexo/1-cliente/`

### 5. Abertura · portal-dev · /solicitar-os · etapa 2 Serviço NDT

- **Usuário:** Cliente
- **O que fazer:** Técnica (RT/UT/MT), norma, extensão, idioma do laudo
- **O que validar:** RT disponível, idioma sugerido, tradução das opções
- **Status:** Testado
- **Achados:** BUG-11, INC-14, TRA-10
- **Evidência:** `evidencias/os/solicitacoes-c1-p1/04-OS-01-sem-RT.png`

### 6. Abertura · portal-dev · /solicitar-os · etapa 3 Documentos

- **Usuário:** Cliente
- **O que fazer:** Anexar PDF/DWG/JPG/PNG (até 10 × 50 MB)
- **O que validar:** Upload, chegada na prestadora
- **Status:** Testado
- **Achados:** INC-30
- **Evidência:** `evidencias/gaps/solicitacao-anexo/2-prestadora/02-detalhe.png`

### 7. Abertura · portal-dev · /solicitar-os · etapa 4 Revisão

- **Usuário:** Cliente
- **O que fazer:** Confirmar e Enviar solicitação
- **O que validar:** Resumo completo, erro claro no envio, protocolo
- **Status:** Testado
- **Achados:** INC-13, INC-30, BUG-26
- **Evidência:** `evidencias/os/solicitacoes-c1-p1/08-OS-02-etapa4-revisao.png`

### 8. Tratamento · app-dev · /solicitacoes-os (Fila de OS)

- **Usuário:** Prestadora
- **O que fazer:** Abrir a solicitação e conferir o escopo
- **O que validar:** Campos iguais ao que o cliente digitou, anexos
- **Status:** Testado
- **Achados:** BUG-12, TRA-11
- **Evidência:** `evidencias/mapeamento/fila-p1/03-solicitacao-0001.png`

### 9. Tratamento · app-dev · Fila → ⋮ → Pedir informações

- **Usuário:** Prestadora
- **O que fazer:** Justificativa (mín. 3 caracteres)
- **O que validar:** Cliente vê o pedido e é avisado
- **Status:** Testado
- **Achados:** DIG-05, INC-24
- **Evidência:** `evidencias/os/OS-09-pedir-info-p1/`

### 10. Tratamento · portal-dev · /minhas-os → Editar (responder)

- **Usuário:** Cliente
- **O que fazer:** Editar a solicitação e reenviar
- **O que validar:** Resposta registrada, prestadora vê
- **Status:** Testado
- **Achados:** MEL-06, INC-18
- **Evidência:** `evidencias/os/OS-09-resposta-c2/`

### 11. Tratamento · app-dev · Fila → ⋮ → Rejeitar

- **Usuário:** Prestadora
- **O que fazer:** Justificativa
- **O que validar:** Cliente vê motivo, notificação, e-mail
- **Status:** Testado
- **Achados:** INC-24
- **Evidência:** `evidencias/os/rejeicao/`

### 12. Tratamento · portal-dev · /minhas-os → Reopen request

- **Usuário:** Cliente
- **O que fazer:** Motivo (opcional) e reabrir
- **O que validar:** Volta para a fila, histórico
- **Status:** Testado
- **Achados:** TRA-15
- **Evidência:** `evidencias/gaps/reabrir/`

### 13. Tratamento · app-dev · Fila → ⋮ → Aceitar

- **Usuário:** Prestadora
- **O que fazer:** Responsável, equipe, tipo, prioridade, idioma, datas
- **O que validar:** Responsável pré-selecionado, prioridade, datas
- **Status:** Testado
- **Achados:** BUG-13, INC-17
- **Evidência:** `evidencias/os/aceite-p1-OS-02/`

### 14. Abertura (sem cadastro) · app-dev · /clientes → Novo cliente (5 etapas) + Adicionar unidade

- **Usuário:** Prestadora
- **O que fazer:** CNPJ, relação, operação, sem convite
- **O que validar:** Linguagem, unidade obrigatória
- **Status:** Testado
- **Achados:** DIG-09
- **Evidência:** `evidencias/cadastros/cliente-avulso-p1/`

### 15. Abertura (sem cadastro) · app-dev · /ordens-servico → Nova Ordem

- **Usuário:** Prestadora
- **O que fazer:** Cliente, endereço, projeto, EPI, datas, turno, hospedagem, mobilização, responsável, descrição
- **O que validar:** Obrigatórios com aviso, datas inválidas
- **Status:** Testado
- **Achados:** BUG-18, BUG-27
- **Evidência:** `evidencias/gaps/nova-ordem-datas-p2/`

### 16. Planejamento · app-dev · OS → Continuar Planejamento

- **Usuário:** Prestadora
- **O que fazer:** EPI, turno, hospedagem, mobilização, desenho, WPS
- **O que validar:** Datas preservadas, painel atualizado
- **Status:** Testado
- **Achados:** BUG-14, BUG-17, INC-19
- **Evidência:** `evidencias/os/planejamento-p1/`

### 17. Planejamento · app-dev · OS → Nova Inspeção / planejamento da inspeção (4 etapas)

- **Usuário:** Prestadora
- **O que fazer:** Técnica, material, espessura, equipamento, escopo, procedimento, norma
- **O que validar:** Obrigatórios, equipamento, RT
- **Status:** Testado
- **Achados:** BUG-15, BUG-16, DIG-07
- **Evidência:** `evidencias/os/plan-inspecao-p1-lote1/`

### 18. Pré-requisito · app-dev · /equipamentos → Novo Equipamento

- **Usuário:** Prestadora
- **O que fazer:** Identificação, tipo, modelo, série, fabricante
- **O que validar:** Lista de tipos
- **Status:** Bloqueado
- **Achados:** BUG-15
- **Evidência:** `evidencias/cadastros/equipamentos-p1/`

### 19. Inspeção · field-dev · Login + vincular aparelho + termos

- **Usuário:** Prestadora (mesma conta)
- **O que fazer:** E-mail, senha, aceite
- **O que validar:** Mensagens, versões dos termos
- **Status:** Testado
- **Achados:** INC-15, INC-16
- **Evidência:** `evidencias/field/home-p1/`

### 20. Inspeção · field-dev · OS → ⋮ → Iniciar

- **Usuário:** Prestadora
- **O que fazer:** Iniciar a OS
- **O que validar:** Status, relatório sem iniciar
- **Status:** Testado
- **Achados:** DIG-08, INC-23
- **Evidência:** `evidencias/field/OS-02-iniciar/`

### 21. Inspeção · field-dev · Inspeção · 8 etapas do relatório

- **Usuário:** Prestadora
- **O que fazer:** Plano de varredura, preparação, recursos, dados técnicos, resultados, fotos, relatório, revisão
- **O que validar:** Obrigatórios, campos numéricos (faixa e letras), fotos, sem sinal, fila, sincronização
- **Status:** Testado
- **Achados:** INC-20, DIG-06, BUG-29
- **Evidência:** `evidencias/field/relatorio-OS-03-offline/`

### 22. Inspeção · field-dev · OS → Criar RDO

- **Usuário:** Prestadora
- **O que fazer:** Data, turno, entrada/saída, atividades
- **O que validar:** Obrigatórios, sincronização, chegada no web
- **Status:** Testado
- **Achados:** INC-31
- **Evidência:** `evidencias/gaps/rdo-p2/`

### 23. Entrega · app-dev · Revisar e concluir relatório · 'Aguardando RT'

- **Usuário:** Prestadora / Responsável Técnico
- **O que fazer:** Revisar, aprovar e publicar
- **O que validar:** Fluxo de documentos, assinatura
- **Status:** Bloqueado
- **Achados:** BUG-15, BUG-23, INC-25
- **Evidência:** `evidencias/os/OS-02-app-apos-campo/02-os.png`

### 24. Entrega · portal-dev · /relatorios (Reports & Daily reports)

- **Usuário:** Cliente
- **O que fazer:** Conferir, comentar, aprovar ou rejeitar o laudo
- **O que validar:** Dados completos vindos do campo, sem editar dados técnicos
- **Status:** Bloqueado
- **Achados:** BUG-15, MEL-07
- **Evidência:** `evidencias/os/cliente1-acompanha-p1/05-relatorios.png`

### 25. Encerramento · portal-dev + app-dev · /os (My work orders) e lista de OS

- **Usuário:** Cliente e Prestadora
- **O que fazer:** Conferir status final e histórico
- **O que validar:** Mesmo número, status e datas nos dois lados; cliente sem campos editáveis; nada de outra empresa
- **Status:** Testado
- **Achados:** INC-22, INC-21, INC-33
- **Evidência:** `evidencias/gaps/portal-os-detalhe-e-cancelar-c1/03-os-detalhe.png`

### 26. Tratamento · portal-dev · /minhas-os → Cancel

- **Usuário:** Cliente
- **O que fazer:** Motivo do cancelamento
- **O que validar:** Status Canceled, prestadora vê e é avisada
- **Status:** Testado
- **Achados:** INC-34, TRA-16
- **Evidência:** `evidencias/gaps/portal-os-detalhe-e-cancelar-c1/05-cancelada.png`

### 27. Tratamento · app-dev · Fila → Processadas · OS → Filtros e busca

- **Usuário:** Prestadora
- **O que fazer:** Trocar de aba, buscar por número
- **O que validar:** Situações certas, busca com e sem resultado
- **Status:** Testado
- **Achados:** —
- **Evidência:** `evidencias/gaps/app-filtros-p1/03-busca-os.png`

### 28. Notificações · app-dev · Sino → /notificacoes (todas as páginas)

- **Usuário:** Prestadora
- **O que fazer:** Abrir, paginar, conferir cada evento
- **O que validar:** Evento × aviso (seção 12)
- **Status:** Testado
- **Achados:** INC-24, INC-34
- **Evidência:** `evidencias/notificacoes/app-p1/02-lista-1.png`

### 29. Notificações · portal-dev · /notificacoes (por prestadora selecionada)

- **Usuário:** Cliente admin e Operator
- **O que fazer:** Abrir em cada prestadora
- **O que validar:** Evento × aviso; Operator também recebe
- **Status:** Testado
- **Achados:** INC-34, TRA-13
- **Evidência:** `evidencias/notificacoes/portal-c1op/03-prestadora1-notificacoes.png`

### 30. Notificações · Gmail · E-mails de contato@inspemax.com

- **Usuário:** Todos (aliases)
- **O que fazer:** Conferir remetente, idioma, link e evento
- **O que validar:** Link para o ambiente certo, e-mail nos eventos-chave
- **Status:** Testado
- **Achados:** BUG-19, INC-24, INC-27
- **Evidência:** `evidencias/onboarding-email/emails-inspemax-17-11-2026.txt`
