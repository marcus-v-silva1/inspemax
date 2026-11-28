# BUG-15 e os 15 PDFs das inspeções: avaliação detalhada (reteste de 28/11/2026)

## 1. O cliente não reproduziu o BUG-15: por quê

O bug existe, mas **depende da conta usada**. Os tipos de equipamento são lidos **por contrato**:

```
GET /EquipmentType?contractId=<contrato da prestadora>
```

- As duas prestadoras de teste foram criadas pelo **cadastro público do app** (Plano Gratuito). Os contratos delas vieram **sem nenhum tipo de equipamento**.
- A prestadora **não tem tela** para cadastrar tipos. Em Configurações → Geral: *"Estas configurações são administradas pela equipe Inspemax no Backoffice."*
- Com um contrato configurado no Backoffice, a lista "Tipo *" aparece preenchida e o problema **não acontece**. É o caso das contas internas da Inspemax.

A primeira evidência era fraca: o print foi tirado 0,9 s depois de abrir a lista e não registrou a resposta da API. O reteste corrigiu as duas coisas.

### Passo a passo que reproduz

1. Entrar no app com uma prestadora criada pelo cadastro público. As nossas:
   - `marvmms+inspemax-p1@gmail.com`, contrato `03b51a85-77d1-46d7-8c2c-c480e132d91f`;
   - `marvmms+inspemax-p2@gmail.com`, contrato `302f845b-060a-4408-8e22-c738156e2c65`.
2. Abrir o DevTools na aba Rede.
3. Ir em Equipamentos → Novo Equipamento → abrir "Tipo *" e esperar 8 s. A lista fica vazia.
4. Na aba Rede, a chamada `GET /EquipmentType?contractId=…` volta com **200 e `[]`**.
5. Abrir qualquer inspeção. A chamada `GET /api/v2/inspections/<id>/lifecycle` mostra:
   - `"status": "PLANNING"`
   - `"blockers": [{ "field": "providerEquipment", ... }]`
   - `"allowedActions": [{ "code": "CANCEL" }]`

**Resultado do reteste:** reproduzido nas 2 prestadoras, com a lista conferida em 0,9 s, 3 s e 8 s.

**Evidências:**
- `evidencias/reteste-bug15/p1/` e `p2/`: os prints da lista e o `gets.json` com as respostas da API;
- `evidencias/reteste-bug15/sonda-p1-OS-02-depois/gets.json`: o `/lifecycle` da inspeção;
- `evidencias/mapeamento/app-prestadora1/13-Configurac_o_es.png`: a tela de Configurações.

**Pedido à Inspemax:** cadastrar tipos de equipamento UT e MT nos dois contratos acima. Correção definitiva: criar os tipos ao criar o contrato, ou ao ativar a técnica, ou permitir que a prestadora os cadastre.

## 2. Também corrigido no reteste: a espessura

Na primeira rodada, as inspeções tinham **dois** bloqueios, a espessura e o equipamento.

A espessura vazia foi **falha do nosso script**: ele procurava o campo por um seletor errado. Mesmo assim, o sistema aceitou salvar o planejamento com o campo obrigatório "Espessura (mm) *" vazio. Isso continua sendo o BUG-16.

Em 28/11 preenchemos a espessura (12.7) nas 10 inspeções. Esse bloqueio sumiu em todas.

## 3. Onde fica o PDF de cada documento

| Documento | Onde | Quando fica disponível |
|---|---|---|
| PDF da **Ordem de Serviço** | App da prestadora → OS → ⋮ → Imprimir / PDF (`GET /api/ServiceOrder/<id>/pdf`) | Sempre, em qualquer estágio |
| PDF do **relatório de inspeção** | Portal do cliente → Minhas OS → detalhe → cartão da inspeção → "Baixar PDF" | Só quando o relatório é enviado para análise. Antes disso, o botão fica desabilitado com a dica *"O PDF estará disponível quando o relatório for enviado para análise."* |

## 4. As 15 OS: o que falta para cada PDF

Estado lido da API (`/lifecycle`) em 28/11:

| OS | Origem → destino | Téc. | PDF da OS | PDF do relatório | O que falta |
|---|---|---|---|---|---|
| OS-01, 04, 07, 10, 13 | Clientes 1/2 e Prestadora 1 → Prestadoras 1/2 e cliente não cadastrado | RT | — | — | A OS não pode ser aberta: RT não está habilitada no contrato (BUG-11, Backoffice) |
| OS-02, 03, 05, 06, 08, 09, 11, 12 | Clientes 1/2 → Prestadoras 1/2 | UT/MT | ✓ gerado | ✗ desabilitado no portal | Inspeção com 14 de 15 itens: **só o equipamento** (BUG-15) |
| OS-14, 15 | Prestadoras 1/2 → cliente não cadastrado | UT/MT | ✓ gerado | ✗ (cliente sem portal) | Inspeção com 13 de 15 itens: equipamento (BUG-15) + **referência normativa** (BUG-31) |

**Totais:**
- PDF da OS: **10 de 15**.
- PDF do relatório de inspeção: **0 de 15**.
- Com os tipos de equipamento cadastrados, **8** relatórios devem ser liberados.
- Os outros 7 dependem de:
  - BUG-31: as 2 OS abertas pela prestadora;
  - RT habilitada: as 5 OS de radiografia.

### Novo bloqueio: BUG-31

Quando a OS é aberta pela própria prestadora (Nova Ordem), a inspeção exige **referência normativa**, mas **nenhuma tela tem esse campo**:
- Nova Ordem;
- OS ⋮ → Editar;
- as 4 etapas do planejamento.

Preencher "Normas aplicáveis *" no app de campo não resolve: a pendência continua. Nas OS que vêm de solicitação, a norma chega pelo campo "Norma" que o cliente preenche.

## 5. Conferência do PDF da Ordem de Serviço (10 PDFs)

Comparamos 14 campos de cada PDF com a tela da OS e com a API (`evidencias/pdf/comparacao-os.json`).

**Chegam certos:** cliente, projeto/obra, turno, mobilização, hospedagem, TAG, norma, contrato e observações.

**Datas:** o PDF imprime a data gravada (18/11, a mesma que foi digitada e que a API guarda). É a **tela** que mostra 17/11, e o portal mostra "17/11/2026, 21:00". O erro é o BUG-17, de fuso horário. O PDF está certo.

**Problemas encontrados:**

| Achado | O que é | Onde aparece |
|---|---|---|
| BUG-32 | 11 textos de modelo saem impressos: `[ personalizável … ]`, caixa "Logotipo", `[Aparelho UT / projetor Ir-192 / kit LP / kit RX — listar principais]` e `Hash: [código automático] · Data/Hora: [DD/MM/AAAA HH:MM:SS]` nas 3 assinaturas | 10/10 |
| BUG-33 | A caixa marcada sai como caractere inválido. A OS "Planejada" não marca nenhum status, porque o PDF só tem Aberta / Em andamento / Concluída | 10/10 e 8/10 |
| TRA-20 | O método sai como nome interno em inglês: "Ultrasound", "MagneticParticle". No portal também | 10/10 |
| INC-38 | Cargos inventados: o inspetor sai como "Gestor / Coordenador · Inspemax" e o mesmo usuário como "Engenheiro Responsável". Também: item "5.1" dentro da seção 04, seção 05 vazia, bloco cinza vazio na página 2, descrição do serviço igual ao componente e CNPJ sem máscara | 10/10 |
| DIG-10 | O nome do arquivo repete o prefixo: `OS-OS-2026-0001.pdf` | 10/10 |
| BUG-10 (impacto) | O endereço do Cliente 1 sai com "CEP: QA-C1-U1": a unidade aceitou texto livre no CEP | 4/10 |

**Alarmes da comparação automática que foram descartados depois de conferidos:**
- O "CONTRATO / PO 200" das OS-14/15 é o número de contrato que o próprio teste cadastrou.
- O relatório em Português, quando o cliente pediu Inglês, foi escolha do teste no aceite.

## 6. Também visto no portal

- **INC-39:** com o portal em inglês, o número do documento muda de OS-2026-0001 para **WO-2026-0001**.
- **INC-40:** o cliente vê "Pronta para executar · Nenhuma pendência" enquanto a inspeção está travada. Ele também não tem acesso ao PDF da OS, embora o documento diga que precisa da assinatura dele.

## 7. Outro perfil consegue fazer o cadastro? Não

Conferi as três frentes. Evidência: `evidencias/perfis-backoffice/analise-codigo.txt`.

- **Perfis da prestadora.** Administrador, Inspetor, Auditor, Gerente, Responsável Técnico e Assistente Operacional.
  - O maior é o **Administrador**, e as contas P1 e P2 já são administradoras.
  - O Responsável Técnico (`+inspemax-p1rt`, mapeado antes do bloqueio) vê a mesma tela de Equipamentos.
  - O Responsável Técnico também vê Configurações marcada como **"Somente leitura"**.
- **Código do app (210 arquivos).**
  - O serviço tem `createEquipmentType` (`POST /EquipmentType`), mas **nenhuma tela o chama**: a função aparece uma única vez, que é a própria definição.
  - As técnicas END são só lidas (`GET /NdtTechnique`).
  - Não existe nenhuma escrita para técnica, plano ou contrato.
- **Código do portal (67 arquivos).** Nenhuma tela de equipamento ou técnica, só os rótulos da auditoria.

**Quem consegue:** só o **Backoffice da Inspemax**, um sistema separado. O app só trata como Backoffice um usuário cujo token tenha as três coisas:
- `token_type: "platform_access"`;
- papel `SUPER_ADMIN`;
- audiência `inspemax.platform`.

Esse acesso não pode ser criado pelo cadastro. O Backoffice de dev existe e responde em `backoffice-dev.inspemax.com`.

**Achado novo (BUG-34):** depois do login, o app-dev manda o usuário do Backoffice para `backoffice.inspemax.com`. Esse endereço nem resolve no DNS. É o mesmo problema de configuração por ambiente do BUG-19.

**Para seguir, uma destas duas opções:**
- a Inspemax faz o cadastro no Backoffice de dev;
- a Inspemax nos dá um usuário do Backoffice de dev. Com ele, cadastro os tipos UT/MT, habilito RT e continuo o fluxo pelas contas de prestadora que estou testando.

## 8. Para fechar os 15 PDFs

1. **Inspemax (Backoffice):**
   - tipos de equipamento UT e MT nos 2 contratos;
   - RT habilitada nas 2 prestadoras;
   - limite do plano que comporte o Responsável Técnico, se a análise exigir.
2. **Desenvolvimento:** corrigir o BUG-31.
3. **Nós:** com o item 1 feito, cadastrar os equipamentos e rodar de novo o fluxo das 10 OS UT/MT:
   - planejamento;
   - campo;
   - envio para análise;
   - PDF no portal;
   - aprovar e assinar.

   Depois, abrir as 5 de RT e conferir cada PDF de relatório campo a campo, como foi feito com o PDF da OS.
