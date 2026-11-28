// Lote 24 (28/11): 5 OS novas (OS-16..20) pelo "Nova Ordem", cada uma testando campos diferentes, + 3 envios recusados (NEG-*).
import fs from 'node:fs';
const f = 'qa/data.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
const put = (col, item) => { const i = d[col].findIndex(x => x.id === item.id); i >= 0 ? (d[col][i] = item) : d[col].push(item); };
const ev = (...l) => { for (const p of l) if (!fs.existsSync(p)) throw new Error('evidência inexistente: ' + p); return l; };
const O = r => `evidencias/os/${r}`, PDF = 'evidencias/pdf/PDFs-das-OS';
const A = 'app-dev v0.1.320 · Ordens de Serviço → Nova Ordem';

put('achados', { id: 'BUG-35', tipo: 'Bug', severidade: 'MÉDIA', area: 'Documentos (PDF)', perfil: 'Prestadora 1 / 2', os: 'OS-16, 17, 18, 19, 20', ambiente: `${A} · PDF da OS · lista de OS`,
  titulo: 'Prioridade muda de nível entre o formulário, a lista e o PDF da OS (Urgente vira "Alta" na lista e "Emergência" no PDF)',
  passos: ['Criar uma OS com cada prioridade: Baixa (OS-18), Normal (OS-19), Alta (OS-17, OS-20) e Urgente (OS-16)', 'Ver a lista de Ordens de Serviço', 'OS ⋮ → Imprimir / PDF e ver o campo PRIORIDADE'],
  esperado: 'A mesma prioridade escolhida em todo lugar. O PDF deveria ter as mesmas 4 opções do formulário (Baixa / Normal / Alta / Urgente)',
  obtido: 'A API grava certo (LOW, NORMAL, HIGH, URGENT). A lista mostra Urgente como "Alta" e Normal como "Média" (INC-17). O PDF só tem 3 caixas (Normal / Urgente / Emergência) e desloca: Baixa → Normal, Normal → Normal, Alta → Urgente, Urgente → Emergência. Baixa e Normal ficam iguais no documento que vai para o cliente',
  frequencia: 'Sempre (5/5)', evidencias: ev(`${PDF}/P1-OS-16_OS-2026-0006.pdf`, `${PDF}/P2-OS-17_OS-2026-0007.pdf`, `${PDF}/P1-OS-18_OS-2026-0008.pdf`, `${PDF}/P2-OS-19_OS-2026-0006.pdf`, `${O('OS-16-variada-p1')}/04-lista.png`, `${O('OS-16-variada-p1')}/resultado.json`) });

put('achados', { id: 'BUG-36', tipo: 'Bug', severidade: 'MÉDIA', area: 'Solicitações e OS', perfil: 'Prestadora 2', ambiente: A,
  titulo: 'Descrição é obrigatória na API, mas o formulário Nova Ordem não marca o campo e deixa enviar; a mensagem sai em inglês',
  passos: ['Nova Ordem → preencher todos os campos com * e deixar "Descrição" vazia', 'Clicar em Criar Ordem de Serviço'],
  esperado: 'Campo "Descrição *" marcado como obrigatório e validado na tela antes do envio, como os outros',
  obtido: 'O campo aparece sem asterisco. O envio vai para a API e volta 400 ("The Description field is required." / "A descrição é obrigatória."). O aviso na tela mostra a frase em inglês, com a interface em português, seguida de "Erro ao criar ordem de serviço. Tente novamente."',
  frequencia: 'Sempre (2/2)', evidencias: ev(`${O('NEG-descricao-variada-p2')}/02-preenchido.png`, `${O('NEG-descricao-variada-p2')}/03-apos-salvar.png`, `${O('NEG-descricao-variada-p2')}/resultado.json`) });

put('achados', { id: 'BUG-37', tipo: 'Bug', severidade: 'BAIXA', area: 'Solicitações e OS', perfil: 'Prestadora 1', ambiente: A,
  titulo: 'Limites de tamanho diferentes entre a tela e a API: projeto 252 × 200; TAG (100) e descrição (2000) só validados no servidor, um erro por vez',
  passos: ['Nova Ordem → nome do projeto com 252 caracteres, TAG com 120 e descrição com 3000', 'Criar Ordem de Serviço', 'Corrigir o erro mostrado e enviar de novo'],
  esperado: 'Mesmos limites na tela e na API, com maxlength/contador nos campos e todos os erros mostrados de uma vez',
  obtido: 'Nenhum campo tem maxlength. A tela barra o projeto acima de 252 caracteres ("não pode ter mais de 252"), mas a API aceita só 200 ("não pode ultrapassar 200"). TAG > 100 e descrição > 2000 passam pela tela e a API devolve 400 com os 3 erros; o aviso mostra só o primeiro, então o usuário corrige e erra de novo (3 tentativas até salvar). Na OS-18 tudo no limite exato (200/100/2000) foi aceito e o PDF quebrou as linhas certo (2 páginas)',
  frequencia: 'Sempre', evidencias: ev(`${O('NEG-limites-variada-p1')}/02-preenchido.png`, `${O('NEG-limites-variada-p1')}/03-apos-salvar.png`, `${O('NEG-limites-variada-p1')}/resultado.json`, `${PDF}/P1-OS-18_OS-2026-0008.pdf`) });

put('achados', { id: 'TRA-21', tipo: 'Tradução', prioridade: 'MÉDIA', area: 'Solicitações e OS', perfil: 'Prestadora 2', ambiente: A,
  titulo: 'Validação do modelo da máscara mostra a chave interna: "serviceOrder.modal.validation.respiratoryMaskModel.required"',
  passos: ['Nova Ordem → EPI: Máscara Respiratória', 'Deixar "modelo da máscara" vazio e clicar em Criar Ordem de Serviço'],
  esperado: 'Mensagem em português, ex.: "Informe o modelo da máscara"', obtido: 'O aviso mostra a chave de tradução crua',
  evidencias: ev(`${O('NEG-mascara-variada-p2')}/03-apos-salvar.png`, `${O('NEG-mascara-variada-p2')}/resultado.json`) });

put('achados', { id: 'TRA-22', tipo: 'Tradução', prioridade: 'BAIXA', area: 'Documentos (PDF)', perfil: 'Prestadora 1', os: 'OS-16', ambiente: 'PDF da OS com idioma do relatório = Inglês',
  titulo: 'PDF da OS em inglês mantém textos em português: "[Aparelho UT / projetor Ir-192 / kit LP / kit RX — listar principais]" e "CEP:" no endereço',
  passos: ['Criar OS com Idioma do relatório = Inglês (OS-16)', 'OS ⋮ → Imprimir / PDF'],
  esperado: 'Documento inteiro em inglês (ZIP code)', obtido: 'Títulos e rótulos em inglês, mas o texto de modelo de equipamentos e o "CEP:" do endereço ficam em português',
  evidencias: ev(`${PDF}/P1-OS-16_OS-2026-0006.pdf`) });

put('achados', { id: 'INC-41', tipo: 'Inconsistência', prioridade: 'MÉDIA', area: 'Documentos (PDF)', perfil: 'Prestadora 1 / 2', os: 'OS-16 a OS-20', ambiente: `${A} · PDF da OS`,
  titulo: 'TAG, componente, desenho isométrico e WPS digitados na Nova Ordem não aparecem no PDF da OS',
  passos: ['Nova Ordem → preencher TAG, Componente, Nº do desenho isométrico e Nº WPS/EPS (OS-16, 17, 18, 20)', 'Antes de criar inspeção: OS ⋮ → Imprimir / PDF'],
  esperado: 'Os dados técnicos informados na OS impressos no escopo (seção 03)',
  obtido: 'A API guarda os 4 campos, mas a seção 03 sai vazia: o PDF só lista o escopo das inspeções. Desenho isométrico e WPS não aparecem em nenhum PDF',
  evidencias: ev(`${PDF}/P2-OS-17_OS-2026-0007.pdf`, `${O('OS-17-variada-p2')}/resultado.json`) });

put('achados', { id: 'INC-42', tipo: 'Inconsistência', prioridade: 'MÉDIA', area: 'Documentos (PDF)', perfil: 'Prestadora 1', os: 'OS-16, OS-17', ambiente: 'PDF da OS',
  titulo: 'No PDF, o "Contato responsável" do CLIENTE é o usuário responsável da prestadora',
  passos: ['Nova Ordem para o Cliente 1 com Responsável = Testador RT Prestadora 1 (OS-16)', 'Imprimir / PDF → seção 01 Dados do cliente'],
  esperado: 'Contato do cliente (cadastro do cliente) ou campo vazio', obtido: 'Seção 01 traz "Testador RT Prestadora 1" e o e-mail dele como contato do cliente; na OS-17 é o "Testador Prestadora Dois". Mesmo padrão dos cargos inventados do INC-38',
  evidencias: ev(`${PDF}/P1-OS-16_OS-2026-0006.pdf`, `${PDF}/P2-OS-17_OS-2026-0007.pdf`) });

put('achados', { id: 'INC-43', tipo: 'Inconsistência', prioridade: 'BAIXA', area: 'Solicitações e OS', perfil: 'Prestadora 1', os: 'OS-20', ambiente: A,
  titulo: 'Espaços no início e no fim dos campos são gravados (projeto e TAG); emoji e "✔" somem no PDF',
  passos: ['Nova Ordem com projeto "   [QA Runbox] OS-20 …   " e TAG "  TAG-20  "', 'Ver resposta da API e o PDF', 'OS-17: projeto com 🔧 e observação com ✔'],
  esperado: 'Texto aparado (trim) antes de gravar; caracteres mantidos no PDF',
  obtido: 'A API grava "   [QA Runbox] OS-20 · espaços nas pontas   " e "  TAG-20  " e o PDF imprime o recuo. No PDF da OS-17 o emoji e o ✔ não aparecem no texto extraído do PDF (acentos, €, ±, ≤, µ e → aparecem); conferir visualmente',
  evidencias: ev(`${O('OS-20-variada-p1')}/resultado.json`, `${PDF}/P1-OS-20_OS-2026-0007.pdf`, `${PDF}/P2-OS-17_OS-2026-0007.pdf`) });

const OS = [
  ['OS-16', 'Prestadora 1 → Cliente 1 (cadastrado)', 'OS-2026-0006 (P1)', 'Inglês · prazo = início = término (01/12) · Urgente · 3 EPIs · Noturno · Aéreo · Responsável = RT', 'OS-16-variada-p1', 'P1-OS-16_OS-2026-0006.pdf'],
  ['OS-17', 'Prestadora 2 → Cliente 2 (cadastrado)', 'OS-2026-0007 (P2)', 'Caracteres especiais, HTML/script, emoji, aspas · Máscara com modelo · Alta · Integral · Fretado', 'OS-17-variada-p2', 'P2-OS-17_OS-2026-0007.pdf'],
  ['OS-18', 'Prestadora 1 → não cadastrado', 'OS-2026-0008 (P1)', 'Textos no limite (projeto 200, TAG 100, descrição 2000, observação 1500) · Baixa · Melhoria · EPI Não Aplicável · jan/2027', 'OS-18-variada-p1', 'P1-OS-18_OS-2026-0008.pdf'],
  ['OS-19', 'Prestadora 2 → não cadastrado', 'OS-2026-0006 (P2)', 'Só obrigatórios · EPI Outros (Cinto paraquedista) · Tipo Outros · Normal', 'OS-19-variada-p2', 'P2-OS-19_OS-2026-0006.pdf'],
  ['OS-20', 'Prestadora 1 → Cliente 2 (cadastrado)', 'OS-2026-0007 (P1)', 'Espaços nas pontas · descrição em várias linhas · virada de ano (28/12 → 03/01) · Periódica · Alta', 'OS-20-variada-p1', 'P1-OS-20_OS-2026-0007.pdf'],
];
for (const [id, origem, num, varia, dir, pdf] of OS) put('os', { id, origem, metodo: '— (sem inspeção)', status: `OS Em planejamento · ${num}`,
  etapas: `Nova Ordem ✓ (${varia}) · PDF da OS ✓ · Inspeção ✗ · PDF do relatório ✗`,
  impedimento: 'Criada para teste de campos da OS. Sem inspeção: criar uma inspeção cai no mesmo bloqueio de equipamento (BUG-15)',
  evidencias: ev(`${O(dir)}/02-preenchido.png`, `${O(dir)}/05-detalhe.png`, `${PDF}/${pdf}`) });

put('cenarios', { id: 'CT-63', area: 'Solicitações e OS', titulo: 'Nova Ordem: 5 OS com combinações de campos diferentes das OS-01..15 (cliente cadastrado, idioma, prioridades, EPIs, limites, caracteres especiais, só obrigatórios, datas)', perfil: 'Prestadora 1 / 2',
  resultado: '5/5 criadas (OS-16..20) e PDF gerado. HTML/script digitado sai como texto (sem execução) na tela e no PDF; textos no limite quebram certo no PDF; datas no mesmo dia (1 dia) e na virada de ano (7 dias) calculadas certo. Achados: prioridade deslocada (BUG-35), dados técnicos fora do PDF (INC-41), contato do cliente errado (INC-42), sem trim (INC-43), textos em PT no PDF inglês (TRA-22)',
  achados: ['BUG-35', 'INC-41', 'INC-42', 'INC-43', 'TRA-22', 'BUG-17'], evidencias: ev(...OS.map(o => `${PDF}/${o[5]}`)) });
put('cenarios', { id: 'CT-64', area: 'Solicitações e OS', titulo: 'Nova Ordem: validações recusadas (sem descrição, acima dos limites, máscara sem modelo)', perfil: 'Prestadora 1 / 2',
  resultado: 'As 3 recusadas, nenhuma OS criada. Descrição obrigatória só na API, com aviso em inglês (BUG-36); limites diferentes entre tela e API e um erro por vez (BUG-37); chave de tradução crua na máscara (TRA-21)',
  achados: ['BUG-36', 'BUG-37', 'TRA-21'], evidencias: ev(`${O('NEG-descricao-variada-p2')}/03-apos-salvar.png`, `${O('NEG-limites-variada-p1')}/03-apos-salvar.png`, `${O('NEG-mascara-variada-p2')}/03-apos-salvar.png`) });

fs.writeFileSync(f, JSON.stringify(d, null, 2));
console.log(d.achados.length, 'achados', d.achados.filter(a => a.tipo === 'Bug').length, 'bugs', d.cenarios.length, 'cenários', d.os.length, 'OS');
