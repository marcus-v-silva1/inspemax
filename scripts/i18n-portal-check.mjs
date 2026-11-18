// Portal (Cliente 2): troca o idioma e confere na mesma tela, após navegar pelo menu (SPA) e após recarregar. Volta para pt-br no fim.
import { abrir, URLS } from './lib.mjs';
import { loginPortal, escolherPrestadora } from './lib-portal.mjs';
const { page, snap, fim } = await abrir('evidencias/i18n/portal-c2-troca');
await loginPortal(page, snap, 2); await escolherPrestadora(page, snap, 'QA Runbox Prestadora Um Ltda');
const sel = () => page.locator('select').filter({ has: page.locator('option[value=en]') }).first();
const menu = async () => (await page.locator('nav, aside').first().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 110);
const titulo = async () => (await page.locator('main h1, main h2, header h1').first().innerText().catch(() => '')).trim();
let reqs = [];
page.on('request', r => { if (r.method() !== 'GET' && /api-dev/.test(r.url())) reqs.push(`${r.method()} ${r.url().replace(/.*api-dev\.inspemax\.com/, '')} ${(r.postData() || '').slice(0, 80)}`); });
for (const lang of ['en', 'es']) {
  reqs = [];
  await page.goto(`${URLS.portal}/dashboard`, { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
  await sel().selectOption(lang); await page.waitForTimeout(3000);
  await snap(`${lang}-1-mesma-tela`);
  console.log(`${lang} · mesma tela: seletor=${await sel().inputValue()} · título="${await titulo()}" · menu: ${await menu()}`);
  console.log(`${lang} · chamadas ao trocar: ${JSON.stringify(reqs)}`);
  await page.locator('nav a, aside a').filter({ hasText: /Minhas Solicitações|My requests|Mis solicitudes/i }).first().click(); await page.waitForTimeout(3000);
  await snap(`${lang}-2-apos-menu`);
  console.log(`${lang} · após clicar no menu: seletor=${await sel().inputValue()} · título="${await titulo()}" · menu: ${await menu()}`);
  await page.reload({ waitUntil: 'networkidle' }); await page.waitForTimeout(2500);
  await snap(`${lang}-3-apos-recarregar`);
  console.log(`${lang} · após recarregar: seletor=${await sel().inputValue()} · título="${await titulo()}" · menu: ${await menu()}`);
}
await sel().selectOption('pt-br'); await page.waitForTimeout(2500); console.log('restaurado:', await sel().inputValue());
await fim();
