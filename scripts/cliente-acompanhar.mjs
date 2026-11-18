// Cliente acompanha OS, relatórios e notificações no portal. Uso: node scripts/cliente-acompanhar.mjs <cliente> <prestadora>
import { abrir, URLS } from './lib.mjs';
import { loginPortal, escolherPrestadora } from './lib-portal.mjs';
const [c, p] = process.argv.slice(2);
const PREST = { 1: 'QA Runbox Prestadora Um Ltda', 2: 'QA Runbox Prestadora Dois Ltda' };
const { page, snap, fim } = await abrir(`evidencias/os/cliente${c}-acompanha-p${p}`);
await loginPortal(page, snap, c);
await escolherPrestadora(page, snap, PREST[p]);
const main = page.locator('main');
for (const r of ['os', 'notificacoes', 'relatorios', 'dashboard']) {
  await page.goto(`${URLS.portal}/${r}`, { waitUntil: 'networkidle' }); await page.waitForTimeout(2500);
  const d = await snap(r);
  console.log(`== ${r}: ${(await main.innerText()).replace(/\s+/g, ' ').slice(0, 700)} | erros=${JSON.stringify(d.erros ?? []).slice(0, 200)}`);
}
await page.goto(`${URLS.portal}/os`, { waitUntil: 'networkidle' }); await page.waitForTimeout(2500);
const linha = main.getByText(/OS-2026-0001/).first();
if (await linha.count()) { await linha.click(); await page.waitForTimeout(3000); await snap('os-detalhe'); console.log('== detalhe:', (await main.innerText()).replace(/\s+/g, ' ').slice(0, 1200)); }
await fim();
