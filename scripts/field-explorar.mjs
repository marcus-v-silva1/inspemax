// App de campo: abre uma OS e a inspeção, lista telas/botões (sem preencher). Uso: node scripts/field-explorar.mjs <n> <OS-2026-xxxx> [clique1] [clique2]...
import { abrir, URLS } from './lib.mjs';
import { env } from './lib-portal.mjs';
import { resumo } from './lib-app.mjs';
const [n, os, ...cliques] = process.argv.slice(2);
const { page, snap, fim } = await abrir(`evidencias/field/explorar-${os}`, { mobile: true, state: `.auth/field-p${n}.json` });
await page.goto(`${URLS.field}/tabs/home`, { waitUntil: 'networkidle' }); await page.waitForTimeout(4000);
if (page.url().includes('/login')) {
  await page.locator('input[type=email]').fill(`marvmms+inspemax-p${n}@gmail.com`);
  await page.locator('input[type=password]').fill(env()[`P${n}_SENHA`]);
  await page.getByRole('button', { name: /entrar/i }).last().click(); await page.waitForTimeout(7000);
}
await page.getByText(`#${os}`).first().click(); await page.waitForTimeout(4000);
await resumo(page, snap, 'os');
for (const [i, c] of cliques.entries()) {
  await page.getByText(new RegExp(c, 'i')).first().click(); await page.waitForTimeout(4000);
  await resumo(page, snap, `clique${i + 1}`);
}
await fim();
