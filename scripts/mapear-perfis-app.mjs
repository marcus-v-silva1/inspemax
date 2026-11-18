// Mapeia perfis da prestadora: Configurações (perfis/permissões) e o formulário Novo Usuário (opções de perfil).
// Uso: node scripts/mapear-perfis-app.mjs <n>
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
const n = process.argv[2];
const { page, snap, fim } = await abrir(`evidencias/mapeamento/perfis-app-p${n}`);
await loginApp(page, snap, n);
const c = () => page.locator('ion-content').last();
await page.goto(`${URLS.app}/settings`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
await snap('configuracoes');
console.log('CONFIG:', (await c().innerText()).replace(/\s+/g, ' ').slice(0, 2500));
// abas/seções de configurações
const abas = [...new Set((await c().locator('ion-segment-button, [role=tab], ion-item, button').allInnerTexts()).map(t => t.trim()).filter(t => t && t.length < 40))];
console.log('ABAS:', JSON.stringify(abas));
for (const a of abas.filter(t => /perfi|permiss|papé|role|usuár/i.test(t)).slice(0, 4)) {
  await c().getByText(a, { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(2500);
  await snap(`aba-${a.replace(/\W+/g, '_')}`);
  console.log(`ABA ${a}:`, (await c().innerText()).replace(/\s+/g, ' ').slice(0, 1500));
}
await page.goto(`${URLS.app}/users`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
await page.locator('ion-button, button').filter({ hasText: /Novo Usuário/i }).first().click(); await page.waitForTimeout(3000);
const m = page.locator('ion-modal').last();
await snap('novo-usuario');
console.log('NOVO USUARIO:', (await m.innerText()).replace(/\s+/g, ' ').slice(0, 1200));
for (const s of await m.locator('app-select').all()) {
  const rot = (await s.locator('h3').innerText().catch(() => '')).trim();
  await s.locator('ion-select').click().catch(() => {}); await page.waitForTimeout(900);
  const opts = await page.locator('ion-popover').last().locator('ion-item').allInnerTexts().catch(() => []);
  console.log(`SELECT [${rot}] -> ${JSON.stringify([...new Set(opts.map(o => o.trim()))])}`);
  await page.keyboard.press('Escape'); await page.waitForTimeout(500);
}
await snap('novo-usuario-opcoes');
await fim();
