# Rastreio chave → valor e limites dos campos

Rastreio da OS-02 (SOL-2026-0001 → OS-2026-0001 → INS-2026-0001-1) e da SOL-2026-0007 (teste de limites). Backoffice Inspemax não foi acessado (sem credencial): a chegada ao servidor é comprovada pela resposta da API, que devolve os dados gravados.

| Campo | Quem | Valor | Chave API | Limite tela / API | Fila | OS (app) | App de campo | Portal (OS) | Chegou certo? |
|---|---|---|---|---|---|---|---|---|---|
| Unidade / Planta | Cliente | Planta QA Cliente 1 | `targetCustomerAddressId` | lista / — | Unidade | Unidade | Local / Endereço | Unit | Sim |
| Tag do ativo | Cliente | TAG-OS-02 | `tagId` | sem limite / 100 | Tag | TAG | TAG | Asset | Sim · limite só na API (BUG-26) |
| Ativo / Componente | Cliente | Vaso de pressão OS-02 | `project` | sem limite / 512 | Projeto | Projeto | Obra / Projeto | Asset | Não · vira 'Projeto' (BUG-12) |
| Área / Setor | Cliente | Área de testes QA | `component` | sem limite / 256 | Componente | Componente | Componente e título da inspeção | Techniques (coluna errada) | Não · vira 'Componente' e título (BUG-12, INC-20, INC-22) |
| Descrição / motivo | Cliente | [QA Runbox] OS-02 · UT · … | `reason (+ copiado em observations)` | sem limite / 4096 | Motivo e Observações | Observações / Descrição | — (não aparece) | — (não aparece no detalhe da OS) | Parcial · inspetor não vê o motivo (BUG-28) |
| Tipo de OS | Cliente | Inspection / verification | `requestedOrderType` | lista / — | Verificação de inspeção | Tipo | — | Type | Parcial · tradução diferente (TRA-11) |
| Prioridade | Cliente | Normal | `requestedPriority` | lista / — | Normal | Média | — | Priority Normal | Parcial · 'Média' na lista (INC-17) |
| Data desejada | Cliente | 15/12/2026 | `desiredDate` | sem validação / aceita passado | Data desejada 15/12/2026 | — | — | 2026-12-15 (ISO) | Parcial · aceita data passada (BUG-25) |
| Técnica | Cliente | UT | `techniques` | lista / — | Técnicas END UT | Técnicas END UT | UT | TECHNIQUES vazio; inspeção 'Ultrasound' | Parcial (INC-33) |
| Norma / código | Cliente | ASME V Art. 4 | `standard` | sem limite / 256 | Norma | — | Normas | — | Sim |
| Extensão da inspeção | Cliente | 100% das soldas | `inspectionExtent` | lista / — | Extensão da inspeção | — (some) | — (some) | — | Não · perde-se depois da fila (BUG-28) |
| Idioma do relatório | Cliente / Prestadora | Inglês (cliente) → Português (aceite) | `requestedReportLanguage / reportLanguage` | lista / — | Idioma solicitado: Inglês | Português (Brasil) | Português (Brasil) | Portuguese (Brazil) | Sim (prestadora pode trocar; fica registrado) |
| Restrições / informações adicionais | Cliente | 600 caracteres (SOL-2026-0007) | `accessRestrictions` | sem limite / ≥ 600 | Restrições (inteiro) | Restrições e observações | — | — | Sim |
| Anexos (etapa 3) | Cliente | anexo-teste.pdf + OS-02-foto2.png | `/attachments` | 10 × 50 MB / — | Anexos 2 (nome e tamanho) | não conferido (solicitação rejeitada) | — | Attachments (0) na solicitação sem anexo | Sim na fila · revisão não lista (INC-30) |
| Prazo (aceite) | Prestadora | 15/12/2026 17:00 | `dueDate` | data / não aceita passado | — | 14/12/2026 21:00 após planejar | 15/12/2026 | 2026-12-15T00:00:00Z | Não · muda e diverge (BUG-14, BUG-17) |
| Início / término previstos | Prestadora | 18/11 08:00 → 18/11 17:00 | `plannedStartDate / plannedEndDate` | data / término ≥ início | — | 17/11 após planejar | 18/11/2026 | 2026-11-18T00:00:00Z (sem hora) | Não (BUG-17, INC-33) |
| Desenho isométrico | Prestadora | ISO-OS-02 | `isometricDrawingNumber` | sem limite / não testado | — | Número do Desenho Isométrico | Desenho | — | Sim |
| WPS/EPS | Prestadora | WPS-QA-OS-02 | `wpsEpsNumber` | sem limite / não testado | — | Número WPS/EPS | — (inspetor não vê) | — | Não chega ao campo (BUG-28) |
| EPI / Turno / Hospedagem / Mobilização | Prestadora | Capacete / Diurno / Sim / Veículo próprio | `planning (multipart)` | lista / — | — | Turno Diurno · Hospedagem Sim · Mobilização Veículo próprio | pendências resolvidas | — | Sim |
| Relatório de campo (etapas 1–8, fotos) | Inspetor | textos 'QA OS-xx n', 2–3 fotos | `sync/push INSPECTION + /images` | fotos 20 × 10 MB / — | — | não visível no web (inspeção 'Em planejamento') | salvo e sincronizado (APPLIED) | — (nenhum relatório) | Não verificável · BUG-15 |
| RDO | Inspetor | observações + 1 atividade | `sync/push CREATE_RDO` | observações 2048 / — | — | RDO (1) | Rascunho | — | Sim · aceita vazio (INC-31) |

## Corte na digitação (4.999 caracteres)

| Formulário | Campo | maxlength | Ficou com |
|---|---|---|---|
| Portal · cadastro do cliente | Razão social da empresa * | — | 4999 (sem limite) |
| Portal · cadastro do cliente | CNPJ * | 18 | 18 (cortou) |
| Portal · cadastro do cliente | Nome do administrador * | — | 4999 (sem limite) |
| Portal · cadastro do cliente | E-mail do administrador * | — | 4999 (sem limite) |
| Portal · cadastro do cliente | Código da prestadora (opcional) | — | 4999 (sem limite) |
| App · cadastro da prestadora | Razão social * | 200 | 200 (cortou) |
| App · cadastro da prestadora | Documento empresarial * | 50 | 50 (cortou) |
| App · cadastro da prestadora | Nome fantasia | 200 | 200 (cortou) |
| App · cadastro da prestadora | E-mail institucional | 255 | 255 (cortou) |
| App · cadastro da prestadora | Telefone com código do país | 30 | 30 (cortou) |
| App · cadastro da prestadora | Nome completo do administrador * | 100 | 100 (cortou) |
| App · cadastro da prestadora | E-mail pessoal do administrador * | 255 | 255 (cortou) |
| Portal · nova unidade | Código * | — | 4999 (sem limite) |
| Portal · nova unidade | Nome da unidade / planta * | — | 4999 (sem limite) |
| Portal · nova unidade | Logradouro * | — | 4999 (sem limite) |
| Portal · nova unidade | Número * | — | 4999 (sem limite) |
| Portal · nova unidade | Bairro * | — | 4999 (sem limite) |
| Portal · nova unidade | Cidade * | — | 4999 (sem limite) |
| Portal · nova unidade | Estado * | 2 | 2 (cortou) |
| Portal · nova unidade | CEP * | — | 4999 (sem limite) |
| Portal · nova unidade | Fuso horário | — | 4999 (sem limite) |
| Portal · solicitação etapa 1 | Tag do ativo * | — | 4999 (sem limite) |
| Portal · solicitação etapa 1 | Ativo / Componente * | — | 4999 (sem limite) |
| Portal · solicitação etapa 1 | Área / Setor * | — | 4999 (sem limite) |
| Portal · solicitação etapa 1 | Descrição do problema / motivo da inspeção * | — | 4999 (sem limite) |
| Portal · solicitação etapa 2 | Norma / código de referência * | — | 4999 (sem limite) |
| Portal · solicitação etapa 2 | Restrições de acesso / informações adicionais | — | 4999 (sem limite) |
| Portal · solicitação etapa 3 | Observações para o inspetor | — | 4999 (sem limite) |
| App · Nova Ordem | Nome do projeto | — | 4999 (sem limite) |
| App · Nova Ordem | Informe o TAG do equipamento | — | 4999 (sem limite) |
| App · Nova Ordem | Informe o componente | — | 4999 (sem limite) |
| App · Nova Ordem | Informe o número do desenho isométrico | — | 4999 (sem limite) |
| App · Nova Ordem | Informe o número WPS/EPS | — | 4999 (sem limite) |
| App · Nova Ordem | Descreva os detalhes da ordem de serviço | — | 4999 (sem limite) |
| App · Nova Ordem | Revise ou complemente as informações enviadas pelo | — | 4999 (sem limite) |

## Envio acima e no limite da API

- tentativa-1: {"tag":600,"ativo":600,"area":600,"desc":4096,"norma":600,"restr":600,"obs":600} → recusada: The field TagId must be a string with a maximum length of 100. · The field Project must be a string with a maximum length of 512. · The field Standard must be a string with a maximum length of 256. · The field Component must be a string with a maximum length of 256.
- tentativa-2-no-limite: {"tag":100,"ativo":512,"area":256,"desc":4096,"norma":256,"restr":600,"obs":600} → enviada SOL-2026-0007 (chegou inteiro na prestadora)