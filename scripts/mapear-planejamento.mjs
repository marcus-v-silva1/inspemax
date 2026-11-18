// Abre "Continuar planejamento" de uma OS no app e lista campos/opções (sem salvar). Uso: node scripts/mapear-planejamento.mjs <n> <OS-2026-xxxx>
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
const [n, os] = process.argv.slice(2);
const { page, snap, fim } = await abrir(`evidencias/mapeamento/planejamento-${os}-p${n}`);
await loginApp(page, snap, n);
await page.goto(`${URLS.app}/ordens-servico/consultar`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
await page.getByText(os).first().click(); await page.waitForTimeout(3000);
await page.locator('ion-content ion-button').filter({ hasText: 'Continuar Planejamento' }).first().click({ force: true }); await page.waitForTimeout(5000);
await snap('planejamento');
console.log('URL', page.url());
const area = page.locator('ion-content').last();
console.log('TEXTO:', (await area.innerText()).replace(/\s+/g, ' ').slice(0, 1500));
// opções de cada ion-select
const sels = await area.locator('ion-select').all();
for (const [i, s] of sels.entries()) {
  const lab = await s.evaluate(e => (e.getAttribute('label') || e.closest('ion-item, div')?.querySelector('ion-label, label')?.innerText || '').trim());
  await s.click().catch(() => {}); await page.waitForTimeout(800);
  const opts = await page.locator('ion-alert .alert-radio-label, ion-alert .alert-checkbox-label, ion-popover ion-item, ion-select-popover ion-item, .select-interface-option').allInnerTexts().catch(() => []);
  console.log(`SELECT ${i} [${lab}] -> ${JSON.stringify(opts.slice(0, 15))}`);
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  await page.locator('ion-alert button', { hasText: /cancel/i }).click().catch(() => {});
  await page.waitForTimeout(300);
}
await fim();
