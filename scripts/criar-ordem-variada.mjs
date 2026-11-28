// Cria uma OS pelo "Nova Ordem" com uma variação de campos diferente das OS-01..15 (teste de campos), abre a OS criada e baixa o PDF.
// Uso: node scripts/criar-ordem-variada.mjs <OS-16|OS-17|OS-18|OS-19|OS-20>
import fs from 'node:fs';
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';

const LONGO = (base, n) => (base + ' ').repeat(Math.ceil(n / (base.length + 1))).slice(0, n);
const V = {
  // Prestadora abre OS para cliente CADASTRADO (nas OS-01..15 só cliente avulso), em inglês, prazo = início = término
  'OS-16': { n: 1, desc: 'P1 → Cliente 1 cadastrado · Inglês · mesmo dia · Urgente · EPI múltiplo · Responsável RT',
    s: { Cliente: /Cliente Um/, Idioma: /Inglês/, EPI: [/Capacete/, /Óculos/, /Luvas/], Tipo: /^Preventiva/, Turno: /Noturno/, Hospedagem: /Não/, 'Mobilização': /Aéreo/, Prioridade: /Urgente/, 'Responsável': /RT/ },
    d: ['2026-12-01', '2026-12-01', '2026-12-01'],
    t: { 'Nome do projeto': '[QA Runbox] OS-16 · Parada geral 2026 – Unidade 3', 'TAG do equipamento': 'TAG-16-V101', componente: 'Vaso de pressão V-101', 'isométrico': 'ISO-16-0001-R2', WPS: 'WPS-16/EPS-04',
      'Descreva os detalhes': '[QA Runbox] OS-16: prestadora abrindo OS para cliente já cadastrado, relatório em inglês, tudo no mesmo dia.', 'Revise ou complemente': 'Observação OS-16: acesso pela portaria 2.' } },
  // Caracteres especiais, acentos, HTML/script, emoji, aspas → vazam/quebram tela e PDF?
  'OS-17': { n: 2, desc: 'P2 → Cliente 2 cadastrado · Espanhol · caracteres especiais/HTML/emoji',
    s: { Cliente: /Cliente Dois/, Idioma: /Português/, EPI: [/Máscara/], Tipo: /^Corretiva$/, Turno: /Integral/, Hospedagem: /Sim/, 'Mobilização': /Fretado/, Prioridade: /Alta/, 'Responsável': /./ },
    d: ['2026-12-20', '2026-12-10', '2026-12-12'],
    t: { 'Informe o modelo da máscara': 'PFF2 <3M> 8822 “ç”', 'Nome do projeto': '[QA Runbox] OS-17 · Ação & Reação "Ñandú" <b>negrito</b> 🔧', 'TAG do equipamento': 'TAG/Ç-17#ñ', componente: "Junta 'soldada' Ø 6\" — 90°", 'isométrico': 'ISO_17\\A', WPS: 'WPS-17 (rev. ß)',
      'Descreva os detalhes': '[QA Runbox] OS-17 <script>alert("xss")</script> <img src=x onerror=alert(1)> Linha com acentos: ação, coração, pão, ü, €, ±, ≤, µm, ºC.', 'Revise ou complemente': '<i>itálico?</i> & 50% → ok ✔' } },
  // Textos muito longos (nenhum campo tem maxlength) → truncamento/layout no PDF
  'OS-18': { n: 1, desc: 'P1 → avulso · textos muito longos · Baixa · Melhoria · EPI Não Aplicável',
    s: { Cliente: /Avulso/, Idioma: /Português/, EPI: [/Não Aplicável/], Tipo: /Melhoria/, Turno: /Diurno/, Hospedagem: /Não/, 'Mobilização': /Cliente fornece/, Prioridade: /Baixa/, 'Responsável': /Um/ },
    d: ['2027-01-29', '2027-01-04', '2027-01-29'],
    t: { 'Nome do projeto': '[QA Runbox] OS-18 ' + LONGO('Projeto de nome extremamente longo', 200 - 18), 'TAG do equipamento': 'TAG-18-' + LONGO('ABCDEFGHIJ', 93), componente: LONGO('Componente longo', 200), 'isométrico': 'ISO-18-' + '9'.repeat(80), WPS: 'WPS-18-' + 'X'.repeat(80),
      'Descreva os detalhes': '[QA Runbox] OS-18 ' + LONGO('Descrição muito longa para testar quebra de linha e paginação no PDF.', 2000 - 18), 'Revise ou complemente': LONGO('Observação longa.', 1500) } },
  // Só os obrigatórios: opcionais vazios → como saem na tela e no PDF
  'OS-19': { n: 2, desc: 'P2 → avulso · só campos obrigatórios · Outros/Outros',
    s: { Cliente: /Avulso/, Idioma: /Português/, EPI: [/^Outros/], Tipo: /^Outros/, Turno: /Diurno/, Hospedagem: /Não/, 'Mobilização': /Veículo/, Prioridade: /Normal/, 'Responsável': /./ },
    d: ['2026-12-31', '2026-12-30', '2026-12-31'],
    t: { 'Nome do projeto': '[QA Runbox] OS-19 · mínimo', 'Informe o EPI': 'Cinto paraquedista', 'Informe o tipo': 'Vistoria', 'Descreva os detalhes': 'OS-19 mínima' } },
  // Espaços nas pontas, quebras de linha e virada de ano
  'OS-20': { n: 1, desc: 'P1 → Cliente 2 cadastrado · espaços nas pontas · multilinha · virada de ano · Periódica',
    s: { Cliente: /Cliente Dois/, Idioma: /Português/, EPI: [/Botina/, /Protetor/], Tipo: /Periódica/, Turno: /Integral/, Hospedagem: /Sim/, 'Mobilização': /Veículo/, Prioridade: /Alta/, 'Responsável': /Um/ },
    d: ['2027-01-01', '2026-12-28', '2027-01-03'],
    t: { 'Nome do projeto': '   [QA Runbox] OS-20 · espaços nas pontas   ', 'TAG do equipamento': '  TAG-20  ', componente: 'Linha 20\"-P-1001', 'isométrico': 'ISO 20 0001', WPS: 'WPS-20',
      'Descreva os detalhes': '[QA Runbox] OS-20\nItem 1: inspecionar soldas\nItem 2: medir espessura\n\n- marcador\n- outro marcador', 'Revise ou complemente': 'Linha A\nLinha B' } },
  // Negativos (o sistema recusa; nenhuma OS é criada): evidência das validações
  'NEG-descricao': { n: 2, desc: 'Sem descrição (campo sem asterisco)',
    s: { Cliente: /Avulso/, Idioma: /Português/, EPI: [/Capacete/], Tipo: /Preventiva/, Turno: /Diurno/, Hospedagem: /Não/, 'Mobilização': /Veículo/, Prioridade: /Normal/, 'Responsável': /./ },
    d: ['2026-12-31', '2026-12-30', '2026-12-31'], t: { 'Nome do projeto': '[QA Runbox] NEG sem descrição (não deve ser criada)' } },
  'NEG-limites': { n: 1, desc: 'Acima dos limites: projeto 252, TAG 120, descrição 3000',
    s: { Cliente: /Avulso/, Idioma: /Português/, EPI: [/Capacete/], Tipo: /Preventiva/, Turno: /Diurno/, Hospedagem: /Não/, 'Mobilização': /Veículo/, Prioridade: /Normal/, 'Responsável': /Um/ },
    d: ['2026-12-31', '2026-12-30', '2026-12-31'],
    t: { 'Nome do projeto': '[QA Runbox] NEG ' + LONGO('limite', 252 - 16), 'TAG do equipamento': LONGO('TAG', 120), 'Descreva os detalhes': LONGO('Descrição', 3000) } },
  'NEG-mascara': { n: 2, desc: 'Máscara Respiratória sem modelo',
    s: { Cliente: /Avulso/, Idioma: /Português/, EPI: [/Máscara/], Tipo: /Preventiva/, Turno: /Diurno/, Hospedagem: /Não/, 'Mobilização': /Veículo/, Prioridade: /Normal/, 'Responsável': /./ },
    d: ['2026-12-31', '2026-12-30', '2026-12-31'], t: { 'Nome do projeto': '[QA Runbox] NEG máscara sem modelo (não deve ser criada)', 'Descreva os detalhes': 'NEG' } },
};
const ref = process.argv[2], v = V[ref];
if (!v) throw new Error('variação desconhecida: ' + ref);
const dir = `evidencias/os/${ref}-variada-p${v.n}`;
const { page, snap, fim } = await abrir(dir);
await loginApp(page, snap, v.n);
let post = null;
page.on('request', r => { if (r.method() === 'POST' && /\/api\/ServiceOrder$/.test(r.url())) { let q; try { q = r.postDataJSON(); } catch { q = (r.postData() || '').slice(0, 20000); } post = { req: q }; } });
page.on('response', async r => { if (r.request().method() === 'POST' && /\/api\/ServiceOrder$/.test(r.url())) Object.assign(post ||= {}, { status: r.status(), res: await r.json().catch(() => null) }); });
await page.goto(`${URLS.app}/ordens-servico/consultar`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
await page.locator('ion-button').filter({ hasText: /Nova Ordem/i }).first().click(); await page.waitForTimeout(4000);
const m = page.locator('ion-modal').last();
const log = [];
async function sel(rot, res) {
  const s = m.locator('app-select').filter({ has: page.locator('h3', { hasText: rot }) }).locator('ion-select').first();
  if (!(await s.count())) return log.push(`sem select ${rot}`);
  await s.click(); await page.waitForTimeout(900);
  const pop = page.locator('ion-popover').last(), it = pop.locator('ion-item'), tx = (await it.allInnerTexts()).map(x => x.trim());
  for (const re of [].concat(res)) {
    const i = tx.findIndex(x => re.test(x));
    if (i < 0) { log.push(`${rot}: opção ${re} não existe (${tx.join(' | ')})`); continue; }
    await it.nth(i).click(); await page.waitForTimeout(400);
  }
  if (await pop.isVisible().catch(() => false)) await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
}
async function txt(ph, val) {
  const i = m.locator(`input[placeholder*="${ph}" i], textarea[placeholder*="${ph}" i]`).first();
  if (!(await i.count())) return log.push(`sem campo ${ph}`);
  await i.fill(val);
  const lido = await i.inputValue(); if (lido !== val) log.push(`${ph}: digitado ${val.length} car., campo ficou com ${lido.length}`);
}
await sel('Cliente', v.s.Cliente); await page.waitForTimeout(1500); await sel('Endereço', /./);
for (const [r, re] of Object.entries(v.s)) if (r !== 'Cliente') await sel(r, re);
const datas = m.locator('input[type=date]');
for (let i = 0; i < Math.min(3, await datas.count()); i++) await datas.nth(i).fill(v.d[i]);
for (const [ph, val] of Object.entries(v.t)) await txt(ph, val);
await snap('preenchido');
await m.locator('ion-button').filter({ hasText: /Criar Ordem|salvar|criar/i }).last().click(); await page.waitForTimeout(1200);
const toast = await page.locator('ion-toast').evaluateAll(ts => ts.map(t => (t.shadowRoot?.textContent || t.message || '').trim()).filter(Boolean)).catch(() => []);
await page.waitForTimeout(4800);
const aposSalvar = await snap('apos-salvar');
const invalidos = await m.locator('.ng-invalid[formcontrolname]').evaluateAll(es => es.map(e => e.getAttribute('formcontrolname')));
const erros = await m.locator('ion-note[color=danger], ion-text[color=danger], [class*=error]').evaluateAll(es => es.filter(e => e.offsetParent && e.innerText.trim().length > 2).map(e => e.innerText.trim().slice(0, 100))).catch(() => []);
const num = post?.res && JSON.stringify(post.res).match(/OS-\d{4}-\d{4}/)?.[0];
console.log(ref, v.desc, '→', post?.status, num || 'sem número', erros.length ? 'ERROS: ' + erros.join(' / ') : '', invalidos.length ? 'INVÁLIDOS: ' + invalidos.join(',') : '', toast.length ? 'TOAST: ' + toast.join(' / ') : 'sem toast');
let pdf = null, tela = null;
if (num) {
  await page.goto(`${URLS.app}/ordens-servico/consultar`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
  await snap('lista');
  await page.getByText(num).first().click(); await page.waitForTimeout(4500);
  tela = (await snap('detalhe'))?.texto;
  await page.locator('[aria-label="Ações"]:visible').last().click(); await page.waitForTimeout(1500);
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }).catch(() => null), page.getByText('Imprimir / PDF', { exact: true }).last().click()]);
  if (dl) { pdf = `evidencias/pdf/PDFs-das-OS/P${v.n}-${ref}_${num}.pdf`; fs.mkdirSync('evidencias/pdf/PDFs-das-OS', { recursive: true }); await dl.saveAs(pdf); await dl.saveAs(`${dir}/${ref}-${dl.suggestedFilename()}`); }
  console.log('PDF:', pdf || 'não baixou');
}
// segredo nunca vai para o arquivo: só o corpo da OS
fs.writeFileSync(`${dir}/resultado.json`, JSON.stringify({ ref, desc: v.desc, digitado: { selects: Object.fromEntries(Object.entries(v.s).map(([k, x]) => [k, String(x)])), datas: v.d, textos: v.t }, log, erros, invalidos, toast, post, numero: num, pdf, tela: tela?.slice(0, 8000) }, null, 1));
if (log.length) console.log('LOG:', log.join(' ; '));
await fim();
