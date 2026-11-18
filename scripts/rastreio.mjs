// Rastreio chave → valor da OS-02 por todas as telas, usando as evidências já salvas (texto de cada tela + payload da API).
// Para cada campo digitado pelo cliente (ou pela prestadora), procura o valor em cada etapa e registra o rótulo que aparece antes dele.
// Uso: node scripts/rastreio.mjs  → qa/rastreio-os02.json
import fs from 'node:fs';
const txt = p => JSON.parse(fs.readFileSync(p, 'utf8')).texto.replace(/\s+/g, ' ');
const log = p => fs.readFileSync(p, 'utf8');
const ETAPAS = [
  ['Portal · revisão (cliente)', txt('evidencias/os/solicitacoes-c1-p1/08-OS-02-etapa4-revisao.json')],
  ['API · payload do rascunho', (log('evidencias/os/solicitacoes-c1-p1/api.log').split('\n').find(l => l.includes('drafts') && l.includes('TAG-OS-02')) || '')],
  ['App · Fila de OS (prestadora)', txt('evidencias/mapeamento/fila-p1/03-solicitacao-0001.json')],
  ['App · OS-2026-0001', txt('evidencias/os/OS-02-app-apos-campo/02-os.json')],
  ['Campo · inspeção etapa 1', txt('evidencias/field/relatorio-mapa-OS-02/01-etapa-1.json')],
  ['Portal · detalhe da OS (cliente)', txt('evidencias/gaps/portal-os-detalhe-e-cancelar-c1/03-os-detalhe.json')],
];
// campo, quem preencheu, valor digitado, variantes aceitas na leitura
const CAMPOS = [
  ['Asset tag / TAG', 'Cliente', 'TAG-OS-02'],
  ['Asset / Component (ativo)', 'Cliente', 'Vaso de pressão OS-02'],
  ['Area / Sector (área)', 'Cliente', 'Área de testes QA'],
  ['Descrição / motivo', 'Cliente', '[QA Runbox] OS-02 · UT · Cliente 1 → Prestadora 1. Inspeção de solda circunferencial.'],
  ['Técnica', 'Cliente', 'UT', ['Ultrasound', 'Ultrassom']],
  ['Norma / código', 'Cliente', 'ASME V Art. 4'],
  ['Extensão da inspeção', 'Cliente', '100% das soldas'],
  ['Data desejada', 'Cliente', '2026-12-15', ['15/12/2026']],
  ['Unidade / planta', 'Cliente', 'Planta QA Cliente 1'],
  ['Desenho isométrico', 'Prestadora', 'ISO-OS-02'],
  ['WPS/EPS', 'Prestadora', 'WPS-QA-OS-02'],
  ['Prazo (aceite: 15/12 17:00)', 'Prestadora', '15/12/2026', ['2026-12-15T', '14/12/2026']],
];
const rotulo = (t, i) => { const antes = t.slice(Math.max(0, i - 40), i).trim(); const m = antes.match(/([A-Za-zÀ-ú"'/ ]{3,30})[:"]?\s*$/); return (m ? m[1] : antes.slice(-25)).trim().replace(/^[,:" ]+|[,:" ]+$/g, ''); };
const linhas = CAMPOS.map(([campo, quem, valor, alt = []]) => {
  const r = { campo, quem, valor };
  for (const [et, t] of ETAPAS) {
    let i = t.indexOf(valor), achado = valor;
    if (i < 0) for (const a of alt) { const j = t.indexOf(a); if (j >= 0) { i = j; achado = a; break; } }
    r[et] = i < 0 ? '— (não aparece)' : `${achado === valor ? '✓' : '≈ ' + achado} · rótulo: "${rotulo(t, i)}"`;
  }
  return r;
});
fs.writeFileSync('qa/rastreio-os02.json', JSON.stringify({ etapas: ETAPAS.map(e => e[0]), linhas }, null, 1));
for (const l of linhas) console.log(`\n${l.campo} = "${l.valor.slice(0, 40)}" (${l.quem})\n` + ETAPAS.map(([et]) => `   ${et}: ${l[et]}`).join('\n'));
