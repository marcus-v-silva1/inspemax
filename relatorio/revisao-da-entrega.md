# Revisão da entrega · QA Inspemax (18/11/2026)

Objetivo: conferir se o que foi testado e entregue bate com a proposta (`proposta-plano-inspemax.pdf`) e com o Termo de Participação, e se cada achado está sustentado por evidência. Base: `qa/data.json` (painel), `evidencias/` e `relatorio/`.

---

## Passo 1 · Integridade das evidências (checagem automática)

Script: `node scripts/auditar.mjs`

| Checagem | Resultado |
|---|---|
| Achado ou OS sem nenhuma evidência | 0 |
| Caminho de evidência que não existe no disco | 0 (79 achados, 15 OS, 36 cenários) |
| Achado só com log de API, sem imagem | 2 (INC-12 e INC-13). Aceitável: o comportamento só aparece na API |
| IDs duplicados | 0 |
| Cenário citando achado inexistente | 0 |
| Achado sem cenário de origem | 7 → **corrigido**, todos ligados a um cenário |

## Passo 2 · Formato dos achados (seções 7 e 8 da proposta)

| Regra da proposta | Antes | Ação |
|---|---|---|
| "Os bugs também recebem uma severidade" (só bugs) | 50 achados que não são bug tinham severidade | **Corrigido**: nos não-bugs o valor virou "prioridade sugerida", e o relatório conta severidade só dos bugs |
| Problema de texto é severidade BAIXA (exemplo da seção 7) | TRA-08 estava ALTA e TRA-06 MÉDIA | **Corrigido**: viraram prioridade sugerida. O relatório explica que, pela proposta, tradução e digitação seriam bugs BAIXA |
| Bug traz frequência | 9 bugs sem frequência | **Corrigido** |
| Melhoria traz "Ganho" | 7 melhorias sem ganho | **Corrigido** |
| Tipos: Bug, Inconsistência, Melhoria | Também usamos Tradução e Digitação | **Mantido**, a pedido, e explicado na seção 02 do relatório |

Números depois da revisão: 22 bugs (1 crítico, 6 altos, 12 médios, 3 baixos), 27 inconsistências, 14 traduções, 9 digitações e 7 melhorias. Total: 79.

## Passo 3 · Achados conferidos contra a evidência (amostra de risco)

| Achado | Conferência | Resultado |
|---|---|---|
| BUG-14 (prazo recua 1 dia) | Texto do print antes (15/12/2026) e depois do planejamento (14/12/2026) | Confirmado |
| BUG-06 (botão de ativar inacessível) | Pastas das 4 tentativas de ativação | **Frequência errada**: era "2 de 3", o certo é **3 de 4**. Corrigido |
| BUG-07 (mensagem de senha antiga) | Texto das 4 tentativas | **Frequência errada**: era "2 de 3", o certo é **3 de 4**. Corrigido |
| TRA-08 (portal em inglês) | Print do dashboard do Cliente 1 | **Texto errado**: o seletor mostra "us English", não "Português". Corrigido |
| CT-27 (sem sinal, sem perda) | Prints da etapa 4 antes e depois do recarregamento offline | Confirmado: os valores continuam lá. Os 2 prints foram adicionados como evidência |
| BUG-19 (links para produção) | O print mostra o botão, mas não a URL | **Evidência incompleta** → criado `evidencias/onboarding-email/emails-inspemax-17-11-2026.txt` com a URL de cada e-mail (12 de 12 apontam para app.inspemax.com) |
| INC-24 (e-mails que faltam) | Sem lista do que chegou | **Evidência incompleta** → a mesma lista mostra o que chegou e o que não chegou |
| Falso alarme do teste offline (foto 1 sumida) | Etapa 1 de MT não tem plano de varredura | Não foi registrado como achado (correto) |

## Passo 4 · Escopo da proposta × executado

Legenda: ✅ feito · ◐ parcial · ❌ não feito (motivo)

**Seção 1 · Itens incluídos**

| Item | Situação |
|---|---|
| Conta e login | ✅ Cadastro, ativação, login e MFA nos 3 sistemas |
| Recuperação de senha | ◐ Telas mapeadas, fluxo não concluído |
| Cadastros | ◐ Criar e validar (empresa, unidade, cliente avulso, equipamento). Não testados: editar, buscar, excluir |
| Solicitações e OS, da abertura ao encerramento | ◐ Da abertura até a execução em campo. Entrega e encerramento bloqueados (BUG-15) |
| Inspeções e relatórios no app de campo | ✅ 10 relatórios em 8 etapas, com fotos, fila e sincronização |
| App sem sinal e reconexão | ✅ CT-27 |
| Relatórios e exportações | ❌ Nenhum relatório publicado (BUG-15) |
| Perfis, permissões e isolamento | ✅ Isolamento (3 testes por URL), Responsável Técnico, Operator |
| Navegação no computador e no celular | ◐ App de campo todo no celular emulado; app web e portal só com o login no celular |

**Seção 2 · Distribuição das OS**: ✅ as 15 OS seguem exatamente a matriz (C1/C2 → P1/P2 com RT, UT e MT; P1 → não cadastrado RT/UT; P2 → não cadastrado MT).

**Seção 3 · Ciclo por perfil**

| Etapa | Cliente | Prestadora |
|---|---|---|
| Acesso | ✅ | ✅ |
| Abertura | ✅ (8 de 12; RT impossível) | ✅ (2 de 3 OS para não cadastrado; RT impossível) |
| Tratamento | ✅ status e notificações | ◐ aceitar e pedir informações ✅ · **recusar ❌ não testado** |
| Inspeção | ◐ acompanha o status · **"sem mexer nos dados técnicos" ❌ não verificado** | ✅ |
| Entrega | ❌ bloqueado (BUG-15) | ◐ sincronizar ✅ · revisar e concluir ❌ |
| Encerramento | ❌ bloqueado | ✅ isolamento conferido |

**Seção 3 · Regras do roteiro**

| Regra | Situação |
|---|---|
| Relatório só pelo app de campo | ✅ |
| Obrigatórios, anexos, fotos, salvamento e envio | ✅ |
| **Dados chegam completos ao portal depois da sincronização** | ❌ **não verificável**: o relatório não sai da prestadora. O envio foi confirmado só na API |
| Sem internet no meio e reconexão | ✅ |
| Cada cliente e cada prestadora só veem o que é seu | ✅ |

**Seção 6 · Cobertura exploratória**: registrada na seção 08 do relatório, com as lacunas. Não exercitados: sessão expirada, link de recuperação vencido, exclusão de item em uso, edição depois do encerramento, clique duplo em Salvar, filtros de período e exportação.

## Passo 5 · Critérios de conclusão (seção 10)

| Critério | Situação |
|---|---|
| 15 OS com percurso ou impedimento registrado | ✅ |
| 15 relatórios pelo app de campo ou impedimento com evidência | ✅ 10 preenchidos e 5 impedidos (RT) |
| Cobertura exploratória registrada | ✅ |

O relatório final agora tem a seção **10 · Critérios de conclusão**.

## Passo 6 · Termo de Participação

| Ponto | Situação |
|---|---|
| Sigilo de telas e dados (cláusula 4) | ✅ Tudo é local. Nada publicado. O PDF tem "confidencial" no rodapé |
| Não compartilhar login | ✅ Senhas só no `.env.local` (fora do painel e do relatório). Tokens e códigos aparecem como `***` nos logs |
| Dados de exemplo ou anonimizados (cláusula 5) | ✅ Empresas e pessoas fictícias. ⚠ Os CNPJs foram gerados com dígito válido e podem coincidir com empresas reais |
| E-mails | ✅ Aliases do Gmail do testador, autorizados por ele |
| Relatar pelo WhatsApp (cláusula 3) | Fora desta entrega: é tarefa do testador |

## Passo 7 · O que mudou e o que continua pendente

**Corrigido nesta revisão:**
1. Severidade só nos bugs; os não-bugs passam a ter prioridade sugerida (painel, PDF e CSV).
2. Frequência em todos os bugs e ganho em todas as melhorias.
3. Frequências do BUG-06 e do BUG-07 (3 de 4) e o texto do TRA-08.
4. Nova evidência: lista dos e-mails com links (BUG-19, INC-24). Prints antes e depois no CT-27.
5. Todos os achados ligados a um cenário.
6. O relatório ganhou a seção 10 e as lacunas de cobertura: portal sem conferência, "Rejeitar", dados técnicos do cliente e uso no celular.

**Executado em 18/11, depois da revisão:**
1. ✅ **Rejeitar** (CT-37, SOL-2026-0005): justificativa com mínimo de 3 caracteres; o cliente vê o status, o motivo e "Reopen request". Recebe notificação crítica no portal, mas nenhum e-mail (somado ao INC-24).
2. ✅ **Clique duplo em Salvar** (CT-38): portal e app geram 1 POST e 1 registro. Sem duplicação.
3. ✅ **Recuperação de senha** (CT-39):
   - **Portal:** funciona, com ressalvas (INC-28).
   - **App:** **BUG-23 (crítico)**. A senha antiga cai na hora e a temporária não entra, porque falta a tela de troca. Conta do Responsável Técnico bloqueada.
   - **App:** **BUG-24 (alto)**. A senha temporária vai em texto no e-mail, e basta saber o e-mail de alguém para trocar a senha dele.
4. ✅ **Celular** no app web e no portal (CT-40): sem rolagem lateral. O app corta botões e tabelas (INC-29). No portal, o login fica 2 telas abaixo (MEL-08).

Também corrigido: o log de API deixava passar o campo `newPassword`. O filtro de mascaramento foi ajustado e o arquivo limpo. Nenhuma senha ficou nas evidências.

**Reavaliação do fluxo da OS, tela a tela (18/11, com os usuários já existentes):**

Montei o fluxo completo da OS em 25 telas, documentado em `relatorio/fluxo-os-por-tela.md` e na seção 11 do PDF: 21 testadas, 3 bloqueadas (BUG-15) e 1 parcial. As lacunas que ainda faltavam dentro das telas de criação e tratamento foram testadas:

| Tela | Teste | Resultado |
|---|---|---|
| Solicitação · etapa 1 | Data desejada no passado | **BUG-25**: aceita sem aviso |
| Solicitação · etapa 1 | Descrição com 5.238 caracteres | **BUG-26**: a API recusa acima de 4.096 e a tela só diz "Não foi possível enviar" |
| Solicitação · etapa 3 | Anexos PDF + PNG | ✅ Chegam à prestadora · INC-30: a revisão não lista os anexos e o tipo de OS vem pré-selecionado |
| Solicitação rejeitada | Reabrir pelo cliente | ✅ Volta para a fila, com histórico · TRA-15: "CANCELAR \| REOPEN" |
| Nova Ordem | Prazo no passado, término antes do início, sem descrição | **BUG-27**: a API bloqueia (correto), mas a tela não mostra o motivo; descrição obrigatória sem asterisco |
| Nova Inspeção | Etapa 1 vazia | "Próximo" habilitado e sem mensagem (registrado no CT-43) |
| Campo · RDO | Criar, sincronizar e ver no web | ✅ Funciona · INC-31: aceita RDO vazio |
| Auditoria (prestadora) | Conteúdo do log | INC-32: mostra e-mail e IP dos usuários do cliente; ações em inglês |

As 2 solicitações extras (a SOL-2026-0005 da P1, reaberta, e a SOL-2026-0005 da P2, com anexos) foram rejeitadas de propósito, para não se misturarem às 15 OS.

**Notificações e lacunas finais (18/11):**

- **Notificações evidenciadas:**
  - sino do app da P1 (14 itens) e da P2 (11), com prints de todas as páginas;
  - central do portal do C1 e do C2 em cada prestadora, e do Operator;
  - Gmail até 18/11.

  O resultado está na matriz `relatorio/matriz-notificacoes.md` (seção 12 do PDF): 21 eventos, 9 com e-mail, 7 com aviso no sistema e 6 sem aviso nenhum.
- **Novos achados:**
  - INC-34: o cancelamento não avisa a prestadora; o Operator não recebe nada; a execução da OS não avisa ninguém;
  - INC-33: o detalhe da OS no portal mostra técnica vazia, nenhuma pendência, datas sem hora e prazo 15/12 contra 14/12 no app;
  - TRA-16: o diálogo de cancelamento mistura idiomas.
- **Testes que passaram:**
  - o cliente cancela uma solicitação e a prestadora a vê como "Cancelada";
  - os filtros e a busca de OS funcionam;
  - **o cliente não tem campo editável no detalhe da OS**, então este pendente foi resolvido.
- **Fluxo por tela:** agora tem 30 passos (cancelar, filtros, as 2 centrais de notificação e os e-mails).

Números atuais: 94 achados (27 bugs: 2 críticos, 7 altos, 15 médios, 3 baixos), 49 cenários, PDF com 46 páginas.

**Rastreio chave → valor e limites dos campos (18/11):**

- **Rastreio:** 21 campos da OS-02 acompanhados do portal até a API, a fila, a OS, o app de campo e o detalhe no portal (`relatorio/chave-valor-campos.md`, seção 13 do PDF). Resultado: 9 chegam certos, 5 parcialmente e 7 errados, perdidos ou não verificáveis.
  - **BUG-28:** Extensão, motivo e WPS não chegam ao inspetor.
  - **INC-35:** a revisão do cliente omite campos.
- **Corte na digitação:** testados 35 campos de texto em 6 formulários. Só o cadastro da prestadora tem limite em todos os campos; o restante aceita 4.999 caracteres (INC-36).
- **Limites da API:** TAG 100, Ativo 512, Área 256, Norma 256, Descrição 4.096. Acima disso a recusa é genérica (BUG-26, revisto); no limite, tudo chega inteiro à prestadora (SOL-2026-0007, rejeitada depois).
- **Backoffice:** sem acesso. A chegada ao servidor está comprovada só pela resposta da API.

**Caracteres especiais e campos numéricos (18/11):**

- **Caracteres especiais (CT-53) — passou.** Acentos, emoji, aspas, japonês, árabe, `<b>`, `<img onerror>`, `<script>` e texto tipo SQL chegam idênticos no campo, no payload, na fila e no portal. O HTML é exibido como texto e nenhum `alert()` executou, então não há XSS.
- **Campos numéricos do campo (CT-54) — falhou (BUG-29).**
  - **Espessura:** aceita 1e9 e 99999999999, e o -5 fica inválido sem mensagem.
  - **Diâmetro e Temperatura:** são campos de texto e aceitam "abc".
  - Com valores inválidos, o relatório pode ser salvo. Nada foi sincronizado.
- **Observação (INC-37):** em 18/11 o app de campo levou 36 s para abrir. Performance está fora do escopo, então fica só como registro.

Números atuais: 99 achados (29 bugs: 2 críticos, 7 altos, 17 médios, 3 baixos), 54 cenários, PDF com 51 páginas.

**Idiomas por sistema × papel × tópico (18/11):**

Matriz em `relatorio/idiomas-por-papel.md` e na seção 14 do PDF: 21 linhas cobrindo 13 telas do app × 3 idiomas, 13 do portal × 3, 6 do Operator e 5 do app de campo × 2. Há um print e o texto de cada tela em `evidencias/i18n/`.

- **App web (Prestadora):** EN e ES bem traduzidos. A troca de idioma é salva no perfil.
- **Portal:** traduzido em EN e ES, mas **não salva a escolha** (BUG-30). Isso explica o Cliente 1 preso em inglês.
- **App de campo:** segue o idioma do usuário. Dois títulos continuam em PT (TRA-18) e o espanhol mistura tú e usted (TRA-19).
- **Notificações:** ficam sempre em PT, no app e no portal (TRA-17).
- Os idiomas foram restaurados ao estado anterior (P2 em pt-br, C2 em pt-br, Operator em en).

Números atuais: 103 achados (30 bugs: 2 críticos, 7 altos, 18 médios, 3 baixos), 57 cenários, PDF com 53 páginas.

**Continua pendente:**
1. ~~Conferir que o cliente não consegue editar dados técnicos~~ ✅ verificado no detalhe da OS (CT-48). A conferência no laudo depende do BUG-15. Depende de o relatório chegar ao portal (BUG-15).
2. Sessão expirada, token de recuperação vencido (1 hora) e editar, buscar e excluir cadastros.
3. Ciclo completo depois que o Backoffice cadastrar os tipos de equipamento, habilitar RT e ajustar o plano. Pedir também o desbloqueio da conta do Responsável Técnico da P1.
4. Apagar a pasta `C:\c\` criada por engano (2 prints de conferência). A remoção foi bloqueada pela trava de segurança e fica a seu cargo.

Números atuais: 91 achados (27 bugs: 2 críticos, 7 altos, 15 médios, 3 baixos), 45 cenários, PDF com 43 páginas (inclui a seção 11, o fluxo por tela).

## Reteste do BUG-15 e PDFs das 15 OS (28/11/2026)

O cliente não reproduziu o BUG-15. Detalhes em `relatorio/avaliacao-bug15-e-pdfs.md` e na seção 15 do PDF.

**BUG-15 reproduzido de novo, agora com a resposta da API:**
- `GET /EquipmentType?contractId=…` devolve `[]` nas duas prestadoras;
- os tipos são do Backoffice, por contrato;
- contas com contrato configurado não mostram o problema.

**Bloqueios oficiais (`/lifecycle`) das 10 inspeções:**
- 8 inspeções têm só o equipamento;
- OS-14 e OS-15 têm também a referência normativa, que não tem campo em nenhuma tela (novo **BUG-31**);
- a espessura era falha do nosso script, mas o sistema aceita salvar o campo obrigatório vazio (BUG-16 reescrito);
- a espessura foi preenchida nas 10 e deixou de bloquear.

**PDFs:**

| Documento | Resultado |
|---|---|
| PDF da Ordem de Serviço | Gerado em 10 de 15 OS e conferido campo a campo |
| PDF do relatório de inspeção | 0 de 15: no portal fica desabilitado até o envio para análise, que o BUG-15 impede |

**Achados novos:**
- BUG-31, BUG-32 e BUG-33;
- TRA-20 e DIG-10;
- INC-38, INC-39 e INC-40.

**Achados atualizados:** BUG-15, BUG-16, BUG-17 e BUG-10.

**Totais:** 111 achados, 33 bugs e 61 cenários (CT-58 a CT-61). O PDF do relatório passou para 61 páginas.

### Algum outro perfil faz o cadastro? (28/11)

Não. Conferi os perfis da prestadora e o código do app e do portal:
- o Administrador é o maior perfil da prestadora, e as contas de teste já são administradoras;
- o Responsável Técnico vê Configurações "Somente leitura";
- `POST /EquipmentType` não é chamado por nenhuma tela;
- as técnicas são só lidas.

Só o Backoffice (SUPER_ADMIN, `backoffice-dev.inspemax.com`) faz esses cadastros.

O app-dev redireciona o usuário do Backoffice para `backoffice.inspemax.com`, que não existe (BUG-34, novo). Registrado como CT-62.

**Totais:** 112 achados, 34 bugs e 62 cenários.
