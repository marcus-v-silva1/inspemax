// Menu ⋮ da inspeção (modal de planejamento): lista as opções e tenta baixar o PDF do relatório, se houver. Somente leitura.
// Uso: node scripts/sonda-pdf-inspecao.mjs <n> <OS-2026-xxxx> <rótulo>
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
const [n, os, rot = os] = process.argv.slice(2);
const dir = `evidencias/pdf/inspecao-p${n}-${rot}`;
const { page, ctx, snap, fim } = await abrir(dir);
const resp = [];
page.on('response', r => { const u = r.url().replace(/.*inspemax\.com/, ''); if (/pdf|report|print/i.test(u) && !/assets/.test(u)) resp.push(`${r.status()} ${r.headers()['content-type'] || ''} ${u}`); });
await loginApp(page, snap, n);
await page.goto(`${URLS.app}/ordens-servico/consultar`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
await page.getByText(os).first().click(); await page.waitForTimeout(3000);
await page.locator('[data-testid^="provider-inspection-report-"]').first().dispatchEvent('click'); await page.waitForTimeout(5000);
const m = page.locator('ion-modal').last();
// alerta (ícone ⚠) e menu ⋮ do cabeçalho do modal
const alerta = m.locator('[aria-label*="pend" i], [aria-label*="alert" i], [aria-label*="aviso" i]').first();
if (await alerta.count()) { await alerta.click(); await page.waitForTimeout(1500); await snap('alerta'); console.log('ALERTA:', (await page.locator('ion-popover, [role=dialog], [role=menu]').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 600)); await page.keyboard.press('Escape'); }
const btns = await m.locator('ion-button, button').evaluateAll(bs => bs.filter(b => b.offsetParent !== null).map(b => b.getAttribute('aria-label') || b.innerText.trim()));
console.log('BOTÕES DO MODAL:', JSON.stringify(btns));
const tres = m.locator('[aria-label="Ações"], [aria-label*="mais" i], [aria-label*="menu" i]').first();
if (await tres.count()) {
  await tres.click(); await page.waitForTimeout(1500); await snap('menu-inspecao');
  const txt = await page.locator('body').innerText();
  const i = txt.lastIndexOf('EDITAR'); console.log('MENU (trecho):', txt.slice(Math.max(0, i - 50), i + 500).replace(/\s+/g, ' '));
  const imp = page.getByText(/Imprimir|PDF|Relatório/i).last();
  if (await imp.count()) {
    const [dl, pop] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }).catch(() => null), ctx.waitForEvent('page', { timeout: 15000 }).catch(() => null), imp.click()]);
    await page.waitForTimeout(4000);
    if (dl) { await dl.saveAs(`${dir}/${dl.suggestedFilename()}`); console.log('DOWNLOAD', dl.suggestedFilename()); }
    if (pop) console.log('NOVA ABA', pop.url().slice(0, 120));
    await snap('apos-pdf');
  }
} else console.log('sem menu ⋮ no modal');
console.log('RESPOSTAS:', JSON.stringify(resp));
await fim();
