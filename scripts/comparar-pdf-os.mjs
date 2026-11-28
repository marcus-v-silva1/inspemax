// Compara campo a campo o PDF da OS (texto extraído para .txt) com a tela da OS no app web (resultado.json do baixar-pdf-os).
// Saída: evidencias/pdf/comparacao-os.json e tabela no console.
import fs from 'node:fs';
const linhas = [];
const depois = (t, rot, n = 1) => { const a = t.split('\n'); const i = a.findIndex(l => l.trim() === rot); return i < 0 ? null : a.slice(i + 1, i + 1 + n).join(' ').trim(); };
const marcado = (t, rot, opcoes) => { const a = t.split('\n'); const i = a.findIndex(l => l.trim() === rot); if (i < 0) return null;
  const bloco = a.slice(i + 1, i + 4).join(' ').replace(/\s+/g, ' '); // o glifo de "marcado" sai como \u0000 (fonte sem o caractere)
  return opcoes.filter(o => new RegExp(`\\u0000\\s*${o.split(' ')[0]}`).test(bloco)).join(',') || '(nenhum)'; };
const norm = s => (s || '').replace(/\s+/g, ' ').trim();
for (const n of [1, 2]) {
  const res = JSON.parse(fs.readFileSync(`evidencias/pdf/os-p${n}/resultado.json`, 'utf8'));
  for (const r of res) {
    const pdf = fs.readFileSync(r.pdf.replace(/\.pdf$/, '.txt'), 'utf8'), tela = r.tela;
    const card = tela.match(new RegExp(`${r.os}\\n(\\d{2}/\\d{2}/\\d{4})\\n([^\\n]+)\\n([^\\n]+)`)) || [];
    const t = (rot) => depois(tela, rot);
    const c = (campo, naTela, noPdf) => linhas.push({ ref: r.ref, campo, tela: norm(naTela), pdf: norm(noPdf), ok: norm(naTela).toLowerCase() === norm(noPdf).toLowerCase() });
    c('Cliente', t('Cliente'), depois(pdf, 'RAZÃO SOCIAL / CLIENTE'));
    c('Projeto', t('Projeto'), depois(pdf, 'NOME DA OBRA / PROJETO'));
    c('Data início prevista', t('Data Início Prevista'), depois(pdf, 'DATA INÍCIO PREVISTA'));
    c('Data término prevista', t('Data Término Prevista'), depois(pdf, 'DATA TÉRMINO PREVISTA'));
    c('Turno', t('Turno'), depois(pdf, 'TURNO'));
    c('Mobilização', t('Mobilização'), depois(pdf, 'MOBILIZAÇÃO'));
    c('Hospedagem', t('Hospedagem'), depois(pdf, 'HOSPEDAGEM'));
    c('Status', card[2], marcado(pdf, 'STATUS', ['Aberta', 'Em andamento', 'Concluída']));
    c('Prioridade', card[3], marcado(pdf, 'PRIORIDADE', ['Normal', 'Urgente', 'Emergência']));
    const esc = pdf.split('\n').find(l => /^01 (Ultrasound|Magnetic|Ultrassom|Partículas|UT|MT)/.test(l)) || '';
    c('Método END', (tela.match(/Técnicas END\n([^\n]+)/) || [])[1] || r.ref, esc.split(' ').slice(1, 3).join(' '));
    c('TAG', depois(tela, 'TAG', 2).split(' ').pop(), (pdf.match(/TAG-OS-\d+/) || [])[0]);
    c('Contrato / PO', '(sem campo de contrato na OS)', depois(pdf, 'CONTRATO / PO'));
    c('Equipamentos a mobilizar', '(nenhum equipamento: BUG-15)', depois(pdf, 'EQUIPAMENTOS A MOBILIZAR'));
    c('Nome do arquivo', `${r.os}.pdf`, r.nomeSugerido);
  }
}
fs.writeFileSync('evidencias/pdf/comparacao-os.json', JSON.stringify(linhas, null, 1));
const dif = linhas.filter(l => !l.ok);
for (const l of dif) console.log(`${l.ref} · ${l.campo}: tela="${l.tela}" | pdf="${l.pdf}"`);
console.log(`\n${linhas.length} comparações, ${dif.length} divergentes`);
