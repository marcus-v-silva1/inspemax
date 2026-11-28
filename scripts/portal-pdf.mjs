// Cliente no portal: abre cada OS, lista botões/links de PDF ou relatório e tenta baixar. Somente leitura.
// Uso: node scripts/portal-pdf.mjs <cliente> <prestadora> <OS-2026-xxxx> [...]
import fs from 'node:fs';
import { abrir, URLS } from './lib.mjs';
import { loginPortal, escolherPrestadora } from './lib-portal.mjs';
const [c, p, ...oss] = process.argv.slice(2);
const PREST = { 1: 'QA Runbox Prestadora Um Ltda', 2: 'QA Runbox Prestadora Dois Ltda' };
const dir = `evidencias/pdf/portal-c${c}-p${p}`;
const { page, ctx, snap, fim } = await abrir(dir);
const resp = [];
page.on('response', r => { const u = r.url().replace(/.*inspemax\.com/, ''); if (/pdf|report/i.test(u) && !/assets/.test(u)) resp.push(`${r.status()} ${r.headers()['content-type'] || ''} ${u}`); });
await loginPortal(page, snap, c);
await escolherPrestadora(page, snap, PREST[p]);
const main = page.locator('main');
const out = [];
for (const os of oss) {
  await page.goto(`${URLS.portal}/os`, { waitUntil: 'networkidle' }); await page.waitForTimeout(2500);
  const lista = await snap(`${os}-lista`);
  // em EN/ES o portal troca o prefixo do número (OS- → WO-/OT-); procura pelo número
  const num = new RegExp(`[A-Z]{2}-${os.slice(3)}`);
  if (!(await main.getByText(num).count())) { console.log(JSON.stringify({ os, naLista: false, url: page.url() })); continue; }
  const exibido = (await main.getByText(num).first().innerText()).trim();
  await main.getByText(num).first().click(); await page.waitForTimeout(3500);
  await snap(`${os}-detalhe`);
  const acoes = await main.locator('button, a').evaluateAll(es => es.filter(e => e.offsetParent !== null).map(e => (e.innerText || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ')).filter(Boolean));
  // o botão fica no rodapé rolável do diálogo da OS, fora do <main>
  const alvo = main.locator('[data-testid^="portal-inspection-download"]').first();
  let pdf = null, aba = null, estado = null;
  if (await alvo.count()) estado = await alvo.evaluate(e => ({ desabilitado: e.disabled, dica: e.title, testid: e.dataset.testid }));
  const ap = main.locator('button').filter({ hasText: /Aprovar|Approve|Aprobar/i }).first();
  const aprovarEstado = (await ap.count()) ? await ap.evaluate(e => ({ desabilitado: e.disabled, dica: e.title })) : null;
  if (await alvo.count()) await alvo.scrollIntoViewIfNeeded().then(() => snap(`${os}-rodape`));
  if (await alvo.count() && !estado.desabilitado) {
    const [dl, pop] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }).catch(() => null), ctx.waitForEvent('page', { timeout: 30000 }).catch(() => null), alvo.click()]);
    if (dl) { pdf = `${dir}/${os}-${dl.suggestedFilename()}`; await dl.saveAs(pdf); }
    if (pop) aba = pop.url().slice(0, 120);
    await page.waitForTimeout(3000); await snap(`${os}-apos-pdf`);
  }
  const r = { os, exibido, baixarPdf: estado, aprovarEAssinar: aprovarEstado, pdf, aba }; console.log(JSON.stringify(r)); out.push(r);
}
console.log('RESPOSTAS', JSON.stringify(resp));
fs.writeFileSync(`${dir}/resultado.json`, JSON.stringify(out, null, 1));
await fim();
