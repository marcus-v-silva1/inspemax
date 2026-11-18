// App de campo: login, aceite dos termos (1ª vez) e lista de OS/inspeções. Uso: node scripts/field-home.mjs <n>
import { abrir, URLS } from './lib.mjs';
import { env } from './lib-portal.mjs';
import { resumo } from './lib-app.mjs';
const n = process.argv[2];
const { page, snap, fim } = await abrir(`evidencias/field/home-p${n}`, { mobile: true, state: `.auth/field-p${n}.json` }); // mesmo aparelho entre execuções
await page.goto(`${URLS.field}/login`, { waitUntil: 'networkidle' }); await page.waitForTimeout(2000);
await page.locator('input[type=email]').fill(`marvmms+inspemax-p${n}@gmail.com`);
await page.locator('input[type=password]').fill(env()[`P${n}_SENHA`]);
await page.getByRole('button', { name: /entrar/i }).last().click(); await page.waitForTimeout(7000);
await resumo(page, snap, 'apos-login');
const vincular = page.getByText(/vincular este dispositivo/i);
if (await vincular.count()) { await vincular.click(); await page.waitForTimeout(6000); await resumo(page, snap, 'apos-vincular'); }
if (page.url().includes('/terms')) {
  for (const cb of await page.locator('ion-checkbox, input[type=checkbox]').all()) await cb.click().catch(() => {});
  await page.getByText('Aceitar e continuar').click(); await page.waitForTimeout(6000);
  await resumo(page, snap, 'apos-termos');
}
if (/replace|substitu|outro dispositivo/i.test(await page.locator('body').innerText())) await resumo(page, snap, 'aviso-dispositivo');
await page.waitForTimeout(4000);
await resumo(page, snap, 'home');
await fim();
