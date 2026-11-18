// App de campo: lista inspeções (TAG -> id) da aba Inspeções. Uso: node scripts/field-ids.mjs <n>
import { abrir, URLS } from './lib.mjs';
import { env } from './lib-portal.mjs';
import fs from 'node:fs';
const n = process.argv[2];
const { page, snap, fim } = await abrir(`evidencias/field/ids-p${n}`, { mobile: true, state: `.auth/field-p${n}.json` });
await page.goto(`${URLS.field}/tabs/home`, { waitUntil: 'networkidle' }); await page.waitForTimeout(4000);
if (page.url().includes('/login')) {
  await page.locator('input[type=email]').fill(`marvmms+inspemax-p${n}@gmail.com`);
  await page.locator('input[type=password]').fill(env()[`P${n}_SENHA`]);
  await page.getByRole('button', { name: /entrar/i }).last().click(); await page.waitForTimeout(7000);
  const v = page.getByText(/vincular este dispositivo/i); if (await v.count()) { await v.click(); await page.waitForTimeout(6000); }
  if (page.url().includes('/terms')) { for (const cb of await page.locator('ion-checkbox').all()) await cb.click(); await page.getByText('Aceitar e continuar').click(); await page.waitForTimeout(6000); }
}
await page.goto(`${URLS.field}/tabs/inspections`, { waitUntil: 'networkidle' }); await page.waitForTimeout(4000);
await snap('lista');
const pg = () => page.locator('ion-router-outlet .ion-page:not(.ion-page-hidden)').last();
const tags = [...new Set(((await pg().innerText()).match(/INS-2026-\d+-\d+/g) || []))];
const ids = {};
for (const t of tags) {
  await page.goto(`${URLS.field}/tabs/inspections`, { waitUntil: 'networkidle' }); await page.waitForTimeout(3000);
  await pg().getByText(t).first().dispatchEvent('click'); await page.waitForTimeout(3000);
  ids[t] = page.url().split('/').pop();
}
console.log('IDS', JSON.stringify(ids));
fs.writeFileSync(`.auth/inspecoes-p${n}.json`, JSON.stringify(ids, null, 1));
await fim();
