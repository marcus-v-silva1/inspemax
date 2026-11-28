// Gera qa/pdfs.json: para cada uma das 15 OS, o PDF da OS, o PDF do relatório de inspeção e o que falta, a partir das evidências.
import fs from 'node:fs';
const J = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const P = 'evidencias/pdf', R = 'evidencias/reteste-bug15';
const d = J('qa/data.json');
const bl = [...J(`${R}/bloqueios-p1/resultado.json`), ...J(`${R}/bloqueios-p2/resultado.json`)];
const osPdf = [...J(`${P}/os-p1/resultado.json`), ...J(`${P}/os-p2/resultado.json`)];
const cmp = J(`${P}/comparacao-os.json`);
// portal: Cliente c → Prestadora p, OS-2026-000x → ref da matriz
const portalRef = { 'c1-p1': { 'OS-2026-0001': 'OS-02', 'OS-2026-0002': 'OS-03' }, 'c1-p2': { 'OS-2026-0001': 'OS-05', 'OS-2026-0002': 'OS-06' },
  'c2-p1': { 'OS-2026-0003': 'OS-08', 'OS-2026-0004': 'OS-09' }, 'c2-p2': { 'OS-2026-0003': 'OS-11', 'OS-2026-0004': 'OS-12' } };
const portal = {};
for (const [k, m] of Object.entries(portalRef)) for (const r of J(`${P}/portal-${k}/resultado.json`)) portal[m[r.os]] = r;
// campos que batem com a tela/API (datas: o PDF bate com a API; a tela é que diverge, BUG-17)
const okCampos = ['Cliente', 'Projeto', 'Turno', 'Mobilização', 'Hospedagem', 'TAG'];
const linhas = d.os.map(o => {
  const b = bl.find(x => x.ref === o.id), p = osPdf.find(x => x.ref === o.id), pt = portal[o.id];
  if (o.metodo === 'RT') return { os: o.id, origem: o.origem, metodo: 'RT', pdfOs: '— (OS não pôde ser aberta)', conferencia: '—', pdfRelatorio: 'Não existe: técnica RT não habilitada no contrato', bloqueios: 'BUG-11 (Backoffice: habilitar RT)', evidencias: o.evidencias };
  const c = cmp.filter(x => x.ref === o.id && okCampos.includes(x.campo));
  return { os: o.id, origem: o.origem, metodo: o.metodo,
    pdfOs: p?.pdf ? `Gerado (${p.nomeSugerido})` : 'Não gerado',
    conferencia: `${c.filter(x => x.ok).length}/${c.length} campos iguais à tela; datas iguais à API (tela −1 dia, BUG-17); 11 textos de modelo (BUG-32); método em inglês (TRA-20)${/Cliente 1/.test(o.origem) ? '; endereço com os dados inválidos da unidade (BUG-10)' : ''}`,
    pdfRelatorio: pt ? `Não liberado: portal "${pt.baixarPdf?.dica}"` : 'Não liberado: inspeção não sai do planejamento (cliente sem portal)',
    bloqueios: `Inspeção ${b.completude}: ${b.bloqueios.map(x => ({ providerEquipment: 'equipamento (BUG-15)', standardReference: 'referência normativa (BUG-31)' }[x] || x)).join(' + ')}`,
    evidencias: [p?.pdf, ...(pt ? [] : [])].filter(Boolean) };
});
const resumo = { pdfOsGerados: linhas.filter(l => /^Gerado/.test(l.pdfOs)).length, pdfRelatorioGerados: 0, total: linhas.length };
console.assert(linhas.length === 15, 'esperava 15 OS');
fs.writeFileSync('qa/pdfs.json', JSON.stringify({ resumo, linhas }, null, 1));
console.log(JSON.stringify(resumo)); for (const l of linhas) console.log(l.os, '|', l.pdfOs, '|', l.conferencia.split(';')[0], '|', l.bloqueios);
