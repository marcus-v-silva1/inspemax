// Menu ⋮ da OS: lê o formulário "Editar" (sem salvar) e baixa o "Imprimir / PDF". Somente leitura.
// Uso: node scripts/sonda-norma.mjs <n> <OS-2026-xxxx> <rótulo>
import fs from 'node:fs';
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
const [n, os, rot = os] = process.argv.slice(2);
const dir = `evidencias/pdf/os-p${n}-${rot}`;
const { page, ctx, snap, fim } = await abrir(dir);
const pdfs = [];
page.on('response', async r => {
  const ct = r.headers()['content-type'] || '';
  if (/pdf|octet-stream/.test(ct) || /pdf|print|report/i.test(r.url().replace(/.*inspemax\.com/, ''))) pdfs.push({ status: r.status(), ct, url: r.url().replace(/.*inspemax\.com/, '') });
});
await loginApp(page, snap, n);
await page.goto(`${URLS.app}/ordens-servico/consultar`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
await page.getByText(os).first().click(); await page.waitForTimeout(4000);
const menu = () => page.locator('[aria-label="Ações"]:visible').last().click().then(() => page.waitForTimeout(1500));
// 1) Editar
await menu(); await snap('menu');
await page.getByText('Editar', { exact: true }).last().click(); await page.waitForTimeout(4000);
await snap('editar');
const m = page.locator('ion-modal').last();
console.log('EDITAR:', (await m.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 3000));
await page.keyboard.press('Escape'); await page.waitForTimeout(1500);
await page.goto(`${URLS.app}/ordens-servico/consultar`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
await page.getByText(os).first().click(); await page.waitForTimeout(4000);
// 2) Imprimir / PDF: pode abrir aba, baixar arquivo ou chamar window.print
await page.evaluate(() => { window.__print = 0; window.print = () => { window.__print++; }; });
await menu();
const [pop, dl] = await Promise.all([
  ctx.waitForEvent('page', { timeout: 15000 }).catch(() => null),
  page.waitForEvent('download', { timeout: 15000 }).catch(() => null),
  page.getByText('Imprimir / PDF', { exact: true }).last().click(),
]);
await page.waitForTimeout(5000);
if (dl) { const f = `${dir}/${dl.suggestedFilename()}`; await dl.saveAs(f); console.log('DOWNLOAD', f); }
if (pop) { await pop.waitForLoadState().catch(() => {}); console.log('NOVA ABA', pop.url().slice(0, 150)); await pop.screenshot({ path: `${dir}/nova-aba.png`, fullPage: true }).catch(() => {});
  if (!/^blob:|\.pdf/.test(pop.url())) await pop.pdf({ path: `${dir}/nova-aba.pdf` }).catch(e => console.log('pdf aba', e.message)); }
console.log('window.print chamado:', await page.evaluate(() => window.__print).catch(() => '?'));
await snap('apos-imprimir');
console.log('RESPOSTAS PDF/print:', JSON.stringify(pdfs));
await fim();
