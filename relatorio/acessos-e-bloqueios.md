# Acessos de teste e onde o fluxo trava (28/11/2026)

As senhas **não** estão neste arquivo. Elas ficam em `.env.local`, que não vai para o GitHub. Para ver:

```powershell
Get-Content .env.local | Select-String "_SENHA|_TEMP"
```

## Sites

| Sistema | Endereço | Quem usa |
|---|---|---|
| App web (prestadora) | https://app-dev.inspemax.com/login | Prestadoras 1 e 2, Responsável Técnico |
| App de campo (inspetor) | https://field-dev.inspemax.com/login | Prestadoras 1 e 2 (no celular ou com a janela estreita) |
| Portal do cliente | https://portal-dev.inspemax.com/login | Clientes 1 e 2, Operator do Cliente 1 |
| Backoffice de dev | https://backoffice-dev.inspemax.com | Só a Inspemax (usuário SUPER_ADMIN). **Não temos acesso** |
| API (só leitura pelo DevTools) | https://api-dev.inspemax.com | — |

## Contas

| Conta | Sistema | Login | Senha em `.env.local` | Perfil | Situação |
|---|---|---|---|---|---|
| Prestadora 1 (QA Runbox Prestadora Um Ltda) | App web + campo | marvmms+inspemax-p1@gmail.com | `P1_SENHA` | Administrador | Ativa |
| Prestadora 2 (QA Runbox Prestadora Dois Ltda) | App web + campo | marvmms+inspemax-p2@gmail.com | `P2_SENHA` | Administrador | Ativa |
| Responsável Técnico da Prestadora 1 | App web | marvmms+inspemax-p1rt@gmail.com | `P1rt_SENHA` (temporária: `P1rt_TEMP`) | Responsável Técnico | **Bloqueada** (BUG-23) |
| Cliente 1 (QA Runbox Cliente Um Ltda) | Portal | marvmms+inspemax-c1@gmail.com | `C1_SENHA` | Admin do cliente | Ativa; o portal abre em inglês (TRA-08) |
| Cliente 2 (QA Runbox Cliente Dois Ltda) | Portal | marvmms+inspemax-c2@gmail.com | `C2_SENHA` | Admin do cliente | Ativa |
| Operator do Cliente 1 | Portal | marvmms+inspemax-c1op@gmail.com | `C1op_SENHA` | Operator | Ativa |

O MFA por e-mail nem sempre é pedido. Quando é, o código chega no Gmail.

**Contratos das prestadoras:**
- Prestadora 1: `03b51a85-77d1-46d7-8c2c-c480e132d91f`
- Prestadora 2: `302f845b-060a-4408-8e22-c738156e2c65`

## Onde o fluxo trava: caminho para ver cada bloqueio

| # | Bloqueio | Conta | Caminho para ver | O que aparece | Quem resolve | Afeta |
|---|---|---|---|---|---|---|
| 1 | Sem tipos de equipamento (BUG-15) | Prestadora 1 ou 2 | App web → **Equipamentos** → **Novo Equipamento** → campo **Tipo \*** (DevTools → Rede: `GET /EquipmentType?contractId=…`) | Lista vazia; API devolve `[]` | Inspemax, no Backoffice: cadastrar tipos UT e MT nos 2 contratos | 10 OS UT/MT |
| 2 | Inspeção presa no planejamento | Prestadora 1 ou 2 | App web → **Ordens de Serviço** → abrir a OS → clicar na inspeção → ícone ⚠ (e `GET /api/v2/inspections/<id>/lifecycle`) | "Pendências para avançar o fluxo: 1 Equipamento"; menu ⋮ só tem "Cancelar" | Consequência do #1 | 10 OS |
| 3 | Configuração só leitura | Qualquer perfil | App web → **Configurações** → Geral | "Estas configurações são administradas pela equipe Inspemax no Backoffice"; "Técnicas ativas: MT, PT, UT" (sem RT) | Inspemax, no Backoffice | Explica #1 e #4 |
| 4 | RT não habilitada (BUG-11) | Cliente 1 ou 2 | Portal → **Solicitar OS** → etapa de técnica | Só MT, PT e UT | Inspemax, no Backoffice: habilitar RT nas 2 prestadoras | OS-01, 04, 07, 10, 13 |
| 5 | Referência normativa sem campo (BUG-31) | Prestadora 1 ou 2 | App web → **Ordens de Serviço** → **OS-2026-0005** → inspeção → ⚠ (e ⋮ → **Editar**: não há campo de norma) | Pendências: Equipamento + Referência normativa | Desenvolvimento (correção) | OS-14, OS-15 |
| 6 | PDF do relatório não liberado | Cliente 1 ou 2 | Portal → **Minhas OS** → abrir a OS → cartão da inspeção → ícone de download | Botão desabilitado: "O PDF estará disponível quando o relatório for enviado para análise" | Consequência de #1 e #5 | 15 PDFs |
| 7 | Responsável Técnico sem acesso (BUG-23) | p1rt | App web → login | Senha temporária não entra | Inspemax (desbloquear) ou correção | Etapa de análise técnica |
| 8 | Backoffice redireciona para endereço inexistente (BUG-34) | Usuário do Backoffice | Login em app-dev com SUPER_ADMIN | Vai para backoffice.inspemax.com (não resolve) | Desenvolvimento | Equipe Inspemax em dev |

## O que já funciona para conferir

| O que | Conta | Caminho |
|---|---|---|
| PDF da Ordem de Serviço | Prestadora 1 ou 2 | App web → Ordens de Serviço → abrir a OS → ⋮ → **Imprimir / PDF** |
| Relatório de campo preenchido e sincronizado | Prestadora 1 ou 2 | App de campo → **Inspeções** → abrir a INS-2026-000x-1 |
| Acompanhamento pelo cliente | Cliente 1 ou 2 | Portal → **Minhas OS** → abrir a OS |
