// Lote 22 (28/11): reteste do BUG-15 com prova da API, bloqueios oficiais das 10 inspeções, PDFs da OS e da inspeção.
import fs from 'node:fs';
const f = 'qa/data.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
const put = (col, item) => { const i = d[col].findIndex(x => x.id === item.id); i >= 0 ? (d[col][i] = item) : d[col].push(item); };
const get = id => d.achados.find(a => a.id === id);
const ev = (...l) => { for (const p of l) if (!fs.existsSync(p)) throw new Error('evidência inexistente: ' + p); return l; };
const R = 'evidencias/reteste-bug15', P = 'evidencias/pdf';

// BUG-15: reescrito com o passo a passo que reproduz e a prova da API
put('achados', { ...get('BUG-15'),
  ambiente: 'app-dev v0.1.320 · /equipamentos · contratos 03b51a85-77d1-46d7-8c2c-c480e132d91f (Prestadora 1) e 302f845b-060a-4408-8e22-c738156e2c65 (Prestadora 2) · reteste 28/11/2026',
  titulo: 'Prestadora criada pelo cadastro público não tem tipos de equipamento: não cadastra equipamento e nenhuma inspeção sai do planejamento',
  passos: [
    'Usar uma prestadora criada pelo cadastro público do app (Plano Gratuito). Com um contrato configurado no Backoffice com tipos de equipamento o problema NÃO aparece: é o que explica não reproduzir',
    'Equipamentos → Novo Equipamento → abrir "Tipo *" e esperar 8 s',
    'No DevTools (Rede), ver a chamada GET /EquipmentType?contractId=<contrato da prestadora>',
    'Configurações → Geral: "Estas configurações são administradas pela equipe Inspemax no Backoffice" (a prestadora não tem onde cadastrar tipos)',
    'Abrir a inspeção: GET /api/v2/inspections/<id>/lifecycle'],
  esperado: 'Contrato novo já vem com os tipos de equipamento das técnicas ativas (UT, MT, PT), ou a prestadora consegue cadastrá-los; a inspeção sai do planejamento',
  obtido: "GET /EquipmentType?contractId=… devolve 200 com [] nas duas prestadoras (lista vazia em 0,9 s, 3 s e 8 s). Sem tipo não há equipamento (GET /Equipment → []) e o /lifecycle de cada inspeção fica 'PLANNING' com o único bloqueio providerEquipment (14 de 15 itens) e a única ação CANCEL. Por isso nenhuma inspeção vai para análise e o PDF do relatório nunca é liberado ao cliente (botão 'Baixar PDF' desabilitado)",
  frequencia: 'Sempre: 2 de 2 prestadoras, 10 de 10 inspeções (reteste 28/11 com a resposta da API registrada)',
  sugestao: 'Popular os tipos de equipamento ao criar o contrato (ou ao ativar a técnica) e permitir que a prestadora cadastre tipos; no mínimo, avisar na tela de equipamentos que não há tipos configurados',
  evidencias: ev(`${R}/p1/04-tipo-aberto-8000ms.png`, `${R}/p1/gets.json`, `${R}/p2/04-tipo-aberto-8000ms.png`, `${R}/p2/gets.json`,
    'evidencias/mapeamento/app-prestadora1/13-Configurac_o_es.png', `${R}/sonda-p1-OS-02-depois/gets.json`, `${R}/bloqueios-p1/resultado.json`, `${R}/bloqueios-p2/resultado.json`) });

// BUG-16: correção honesta — a espessura vazia foi falha do nosso script; o bug é aceitar o obrigatório vazio
put('achados', { ...get('BUG-16'),
  titulo: "Planejamento da inspeção salva com 'Espessura (mm) *' vazia: o obrigatório não é exigido",
  obtido: "Na 1ª rodada o nosso script não preencheu a espessura (procurava o campo pelo seletor errado) e o sistema deixou avançar e salvar mesmo assim: PATCH 200 com clearFields ['providerEquipmentId','thickness']. A pendência só aparece depois, no app de campo e no /lifecycle (thickness). Reteste 28/11: com 12.7 preenchido, o PATCH não limpa mais thickness e o bloqueio some nas 10 inspeções",
  frequencia: '10 de 10 na 1ª rodada; corrigido nos dados em 28/11',
  evidencias: ev(...(get('BUG-16').evidencias || []), `${R}/sonda-p1-OS-02/gets.json`, `${R}/sonda-p1-OS-02-depois/gets.json`) });

// BUG-17 e BUG-10: impacto no PDF
put('achados', { ...get('BUG-17'),
  obtido: get('BUG-17').obtido + ". Reteste 28/11: o PDF da OS imprime o valor gravado (18/11, igual à API '2026-11-18T00:00:00Z' e ao que foi digitado), mas a tela da OS no app mostra 17/11 e o portal '17/11/2026, 21:00' — o mesmo documento diverge da tela nas 10 OS",
  evidencias: ev(...get('BUG-17').evidencias, `${P}/os-p2/OS-06-OS-OS-2026-0002.pdf`, `${P}/os-p2/02-OS-05-tela.png`, `${P}/portal-c2-p1/04-OS-2026-0003-rodape.png`) });
put('achados', { ...get('BUG-10'),
  obtido: get('BUG-10').obtido + ". Impacto confirmado em 28/11: o PDF da OS do Cliente 1 sai com 'Planta QA Cliente 1, Planta QA Cliente 1 - Planta QA Cliente 1 - Belém/PA - CEP: QA-C1-U1' e o portal mostra 'Unit time zone: Planta QA Cliente 1'",
  evidencias: ev(...get('BUG-10').evidencias, `${P}/os-p1/OS-02-OS-OS-2026-0001.pdf`) });

// novos
put('achados', { id: 'BUG-31', tipo: 'Bug', severidade: 'ALTA', area: 'Planejamento', perfil: 'Prestadora 1 / 2', os: 'OS-14, OS-15', ambiente: 'app-dev v0.1.320 · Nova Ordem, Editar OS, planejamento da inspeção · field-dev',
  titulo: "OS aberta pela prestadora (Nova Ordem) exige 'Referência normativa', mas nenhuma tela permite informá-la",
  passos: ['Nova Ordem para cliente não cadastrado → criar inspeção UT/MT → planejar as 4 etapas', 'Procurar o campo de norma em Nova Ordem, OS ⋮ → Editar e nas 4 etapas do planejamento', 'No app de campo, preencher "Normas aplicáveis (uma por linha) *" e sincronizar', 'Ler GET /api/v2/inspections/<id>/lifecycle'],
  esperado: 'Campo de referência normativa na Nova Ordem ou no planejamento (nas OS que vêm de solicitação ela vem do campo "Norma" do cliente)',
  obtido: "Nenhuma das telas tem o campo. O /lifecycle das 2 inspeções fica com os bloqueios standardReference e providerEquipment (13 de 15). Preencher as normas no app de campo não resolve: a pendência 'Referência normativa · Planejamento da prestadora' continua. Mesmo com equipamento, OS-14 e OS-15 nunca chegariam ao PDF",
  frequencia: '2 de 2 OS abertas pela prestadora',
  evidencias: ev(`${P}/os-p1-OS-14/03-editar.png`, `${R}/bloqueios-p1/06-OS-14.png`, `${R}/bloqueios-p1/resultado.json`, `${R}/bloqueios-p2/resultado.json`, 'evidencias/field/relatorio-OS-14/04-etapa-4.png') });
put('achados', { id: 'BUG-32', tipo: 'Bug', severidade: 'MÉDIA', area: 'Documentos (PDF)', perfil: 'Prestadora 1 / 2', os: 'OS-02, 03, 05, 06, 08, 09, 11, 12, 14, 15', ambiente: 'app-dev · OS ⋮ → Imprimir / PDF (GET /api/ServiceOrder/<id>/pdf)',
  titulo: 'PDF da Ordem de Serviço sai com textos de modelo não preenchidos',
  passos: ['Abrir a OS → ⋮ → Imprimir / PDF', 'Ler cabeçalho, item 5.1 e assinaturas'],
  esperado: 'Documento pronto para assinatura: logotipo da prestadora, equipamentos reais, hash e data/hora da assinatura digital (ou campos em branco)',
  obtido: "11 trechos de modelo em todos os 10 PDFs: '[ personalizável · Documento técnico e operacional · Uso interno · Confidencial ]', caixa 'Logotipo / Logo da empresa', 'EQUIPAMENTOS A MOBILIZAR: [Aparelho UT / projetor Ir-192 / kit LP / kit RX — listar principais]' e, nas 3 assinaturas, 'Hash: [código automático] · Data/Hora: [DD/MM/AAAA HH:MM:SS]'. O rodapé diz que o documento 'deve ser assinado pelo Gestor e pelo Cliente'",
  frequencia: '10 de 10 PDFs', evidencias: ev(`${P}/os-p1/OS-02-OS-OS-2026-0001.pdf`, `${P}/os-p2/OS-06-OS-OS-2026-0002.pdf`, `${P}/comparacao-os.json`) });
put('achados', { id: 'BUG-33', tipo: 'Bug', severidade: 'BAIXA', area: 'Documentos (PDF)', perfil: 'Prestadora 1 / 2', ambiente: 'app-dev · PDF da OS',
  titulo: "Caixas de seleção do PDF da OS: a marcada sai como caractere inválido e o status 'Planejada' não marca nenhuma opção",
  passos: ['Baixar o PDF de uma OS Planejada e de uma Em andamento', 'Ver PRIORIDADE e STATUS'],
  esperado: 'Caixa marcada legível e o status real da OS refletido (ou a lista de status do sistema)',
  obtido: "A opção marcada aparece como '▯?' (o caractere não existe na fonte; no texto extraído vira \\u0000). O PDF só tem Aberta / Em andamento / Concluída: nas 8 OS 'Planejada' nenhuma caixa é marcada; 'Em planejamento' vira 'Aberta'",
  frequencia: '10 de 10 (glifo); 8 de 10 (status)', evidencias: ev(`${P}/os-p2/OS-06-OS-OS-2026-0002.pdf`, `${P}/os-p1/OS-14-OS-OS-2026-0005.pdf`) });
put('achados', { id: 'TRA-20', tipo: 'Tradução', prioridade: 'MÉDIA', area: 'Documentos (PDF)', perfil: 'Prestadora / Cliente', ambiente: 'PDF da OS e portal (detalhe da OS)',
  titulo: "Método END sai como nome interno em inglês: 'Ultrasound' e 'MagneticParticle'",
  passos: ['Baixar o PDF de uma OS UT e de uma MT (idioma do relatório: Português)', 'Portal → Minhas OS → detalhe → Inspeções'],
  esperado: "'Ultrassom (UT)' / 'Partículas Magnéticas (MT)', como no app",
  obtido: "PDF: '01 Ultrasound' e '01 MagneticParticle' (sem espaço, nome do enum). Portal: 'Área de testes QA (Ultrasound)'",
  evidencias: ev(`${P}/os-p2/OS-06-OS-OS-2026-0002.pdf`, `${P}/portal-c2-p1/04-OS-2026-0003-rodape.png`) });
put('achados', { id: 'DIG-10', tipo: 'Digitação', prioridade: 'BAIXA', area: 'Documentos (PDF)', perfil: 'Prestadora', ambiente: 'app-dev · Imprimir / PDF',
  titulo: "Nome do arquivo do PDF repete o prefixo: 'OS-OS-2026-0001.pdf'", passos: ['OS ⋮ → Imprimir / PDF'], esperado: "'OS-2026-0001.pdf'", obtido: "'OS-OS-2026-0001.pdf' nos 10 downloads (no rodapé também: 'OS OS-2026-0005')",
  evidencias: ev(`${P}/os-p1/resultado.json`, `${P}/os-p2/resultado.json`) });
put('achados', { id: 'INC-38', tipo: 'Inconsistência', prioridade: 'MÉDIA', area: 'Documentos (PDF)', perfil: 'Prestadora 1 / 2', ambiente: 'app-dev · PDF da OS',
  titulo: 'PDF da OS: cargos inventados, numeração quebrada, seção vazia e campos trocados',
  passos: ['Baixar o PDF de qualquer OS', 'Comparar com a tela da OS'],
  esperado: 'Cargos reais (ou em branco), seções na ordem, sem blocos vazios, descrição do serviço = descrição da OS',
  obtido: "Inspetor sai como 'Gestor / Coordenador · Inspemax' e o mesmo usuário como 'Engenheiro Responsável' na aprovação; o REGISTRO é o e-mail. '5.1 Mobilização e Logística' fica dentro da seção 04; a seção 05 é só um título e a página 2 abre com um bloco cinza vazio. 'DESCRIÇÃO DO SERVIÇO / ATIVIDADE' repete o componente ('Área de testes QA'). CNPJ sem máscara (57390214000139). Telefone e contato na obra em branco (não há onde informar)",
  frequencia: '10 de 10', evidencias: ev(`${P}/os-p2/OS-06-OS-OS-2026-0002.pdf`, `${P}/os-p1/OS-14-OS-OS-2026-0005.pdf`) });
put('achados', { id: 'INC-39', tipo: 'Inconsistência', prioridade: 'MÉDIA', area: 'Portal', perfil: 'Cliente 1 (portal em inglês)', ambiente: 'portal-dev v0.0.287 · My work orders',
  titulo: "Portal em inglês troca o número do documento: OS-2026-0001 vira 'WO-2026-0001'",
  passos: ['Portal em English → My work orders'], esperado: 'O número do documento é o mesmo em qualquer idioma (é a chave que cliente e prestadora usam para conversar)',
  obtido: "Lista e detalhe mostram WO-2026-0001 / WO-2026-0002; a prestadora, o PDF e os e-mails usam OS-2026-0001. Na mesma lista: 'Technique: Área de testes QA' (o componente no lugar da técnica) e 'Planned start 2026-11-18T00:00:00Z'",
  evidencias: ev(`${P}/portal-c1-p1/03-OS-2026-0001-lista.png`, `${P}/portal-c1-p1/04-OS-2026-0001-detalhe.png`) });
put('achados', { id: 'INC-40', tipo: 'Inconsistência', prioridade: 'MÉDIA', area: 'Portal', perfil: 'Cliente 1 / 2', ambiente: 'portal-dev · Minhas OS → detalhe',
  titulo: "Cliente vê 'Pronta para executar · Nenhuma pendência' enquanto a inspeção está travada, e não tem acesso ao PDF da OS que deveria assinar",
  passos: ['Portal → Minhas OS → abrir OS-2026-0003 (Cliente 2 → Prestadora 1)', 'Comparar com o /lifecycle da inspeção no app'],
  esperado: 'Jornada coerente com a inspeção (ou "aguardando planejamento da prestadora") e o PDF da OS disponível ao cliente, já que o documento diz que precisa da assinatura dele',
  obtido: "Jornada 'Pronta para executar 43% · Principal pendência: Nenhuma pendência neste estágio' com a inspeção 'Em planejamento' bloqueada por equipamento. As únicas ações são 'Baixar PDF' (do relatório, desabilitado) e 'Aprovar e assinar' (desabilitado); o PDF da Ordem de Serviço só existe no app da prestadora",
  frequencia: '8 de 8 OS no portal', evidencias: ev(`${P}/portal-c2-p1/03-OS-2026-0003-detalhe.png`, `${P}/portal-c2-p1/04-OS-2026-0003-rodape.png`) });

// cenários
const cen = [
  { id: 'CT-58', area: 'Cadastros', titulo: 'Reteste do BUG-15 com a resposta da API (2 prestadoras, lista de tipos aberta por 8 s)', perfil: 'Prestadora (admin)', resultado: 'Reproduzido: GET /EquipmentType?contractId=… → [] nas duas; Configurações diz que é administrado no Backoffice', achados: ['BUG-15'], evidencias: ev(`${R}/p1/04-tipo-aberto-8000ms.png`, `${R}/p2/gets.json`) },
  { id: 'CT-59', area: 'Planejamento', titulo: 'Bloqueios oficiais (/lifecycle) das 10 inspeções depois de completar a espessura', perfil: 'Prestadora 1 / 2', resultado: '8 inspeções: só providerEquipment (14/15). OS-14 e OS-15: providerEquipment + standardReference (13/15). Ação permitida: só CANCEL', achados: ['BUG-15', 'BUG-16', 'BUG-31'], evidencias: ev(`${R}/bloqueios-p1/resultado.json`, `${R}/bloqueios-p2/resultado.json`, `${R}/sonda-p1-OS-02-depois/03-planejamento-etapa1.png`) },
  { id: 'CT-60', area: 'Documentos (PDF)', titulo: 'PDF da Ordem de Serviço das 10 OS: baixado e comparado campo a campo com a tela', perfil: 'Prestadora 1 / 2', resultado: '10 de 10 baixados. Cliente, projeto, turno, mobilização, hospedagem, TAG, norma e contrato batem; datas batem com a API e divergem da tela (BUG-17); textos de modelo, método em inglês, caixas e cargos com problema', achados: ['BUG-32', 'BUG-33', 'TRA-20', 'DIG-10', 'INC-38', 'BUG-17', 'BUG-10'], evidencias: ev(`${P}/os-p1/OS-02-OS-OS-2026-0001.pdf`, `${P}/os-p2/OS-06-OS-OS-2026-0002.pdf`, `${P}/comparacao-os.json`) },
  { id: 'CT-61', area: 'Documentos (PDF)', titulo: 'PDF do relatório de inspeção: app (menu da inspeção) e portal (8 OS, PT e EN)', perfil: 'Prestadora / Cliente', resultado: "Não gerado: no app o menu da inspeção só tem 'Cancelar'; no portal 'Baixar PDF' fica desabilitado ('disponível quando o relatório for enviado para análise') e 'Aprovar e assinar' também. Depende do BUG-15 (e do BUG-31 nas OS-14/15, do BUG-11 nas 5 de RT)", achados: ['BUG-15', 'BUG-31', 'BUG-11', 'INC-40', 'INC-39'], evidencias: ev(`${P}/inspecao-p1-OS-02/03-menu-inspecao.png`, `${P}/portal-c2-p1/04-OS-2026-0003-rodape.png`, `${P}/portal-c1-p1/05-OS-2026-0001-rodape.png`) },
];
for (const c of cen) put('cenarios', c);

// matriz: estado real (lifecycle) e PDF de cada OS
const pdfOs = { 'OS-02': 'os-p1/OS-02-OS-OS-2026-0001.pdf', 'OS-03': 'os-p1/OS-03-OS-OS-2026-0002.pdf', 'OS-08': 'os-p1/OS-08-OS-OS-2026-0003.pdf', 'OS-09': 'os-p1/OS-09-OS-OS-2026-0004.pdf', 'OS-14': 'os-p1/OS-14-OS-OS-2026-0005.pdf',
  'OS-05': 'os-p2/OS-05-OS-OS-2026-0001.pdf', 'OS-06': 'os-p2/OS-06-OS-OS-2026-0002.pdf', 'OS-11': 'os-p2/OS-11-OS-OS-2026-0003.pdf', 'OS-12': 'os-p2/OS-12-OS-OS-2026-0004.pdf', 'OS-15': 'os-p2/OS-15-OS-OS-2026-0005.pdf' };
const bl = [...JSON.parse(fs.readFileSync(`${R}/bloqueios-p1/resultado.json`)), ...JSON.parse(fs.readFileSync(`${R}/bloqueios-p2/resultado.json`))];
const ST = { IN_PROGRESS: 'Em andamento', PLANNED: 'Planejada', PLANNING: 'Em planejamento' };
for (const o of d.os) {
  const b = bl.find(x => x.ref === o.id);
  if (b) {
    o.status = `OS ${ST[b.osStatus]} · inspeção Em planejamento (${b.completude}) · ${o.status.split('·').slice(1).join('·').trim()}`;
    o.etapas = o.etapas.replace(/ · Entrega ✗.*$/, '') + ' · PDF da OS ✓ · PDF do relatório ✗ · Entrega ✗';
    o.impedimento = b.bloqueios.includes('standardReference')
      ? 'Bloqueios oficiais da inspeção: equipamento (BUG-15) e referência normativa sem campo para preencher (BUG-31). PDF do relatório não é gerado'
      : 'Único bloqueio oficial da inspeção: equipamento (BUG-15). PDF do relatório só é liberado após envio para análise';
    o.evidencias = [...new Set([...o.evidencias, `${P}/${pdfOs[o.id]}`])];
  } else if (o.metodo === 'RT') o.etapas = o.etapas.replace(/$/, ' · PDF ✗');
}
fs.writeFileSync(f, JSON.stringify(d, null, 2));
console.log(d.achados.length, 'achados', d.achados.filter(a => a.tipo === 'Bug').length, 'bugs', d.cenarios.length, 'cenários');
