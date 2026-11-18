// Abre o planejamento da inspeção (botão "Continuar planejamento" da inspeção) e lista campos + opções.
// Uso: node scripts/mapear-inspecao.mjs <n> <OS-2026-xxxx>
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
const [n, os] = process.argv.slice(2);
const { page, snap, fim } = await abrir(`evidencias/mapeamento/inspecao-${os}-p${n}`);
await loginApp(page, snap, n);
await page.goto(`${URLS.app}/ordens-servico/consultar`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
await page.getByText(os).first().click(); await page.waitForTimeout(3000);
// o 2º "Continuar planejamento" do painel é o da inspeção
const btns = page.locator('ion-content ion-button').filter({ hasText: /Continuar planejamento/i });
console.log('BOTOES', await btns.count());
await page.locator('[data-testid^="provider-inspection-report-"]').first().dispatchEvent('click'); await page.waitForTimeout(4000);
const m = page.locator('ion-modal').last();
await snap('form');
console.log('TEXTO:', (await m.innerText()).replace(/\s+/g, ' ').slice(0, 1800));
const sels = await m.locator('app-select').all();
for (const s of sels) {
  const rot = (await s.locator('h3').innerText().catch(() => '')).trim();
  await s.locator('ion-select').click().catch(() => {}); await page.waitForTimeout(800);
  const opts = await page.locator('ion-popover').last().locator('ion-item, ion-radio').allInnerTexts().catch(() => []);
  console.log(`SELECT [${rot}] -> ${JSON.stringify(opts.map(o => o.trim()).slice(0, 12))}`);
  await page.keyboard.press('Escape'); await page.waitForTimeout(500);
}
await fim();
