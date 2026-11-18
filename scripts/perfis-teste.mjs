// Prestadora: tenta cadastrar um 2º usuário (Responsável Técnico) e mapeia "Alterar Perfis Em Massa".
// Uso: node scripts/perfis-teste.mjs <n>
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
const n = process.argv[2];
const { page, snap, fim } = await abrir(`evidencias/perfis/prestadora${n}`);
await loginApp(page, snap, n);
const c = () => page.locator('ion-content').last();
await page.goto(`${URLS.app}/users`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
// Alterar perfis em massa
await page.locator('ion-button, button').filter({ hasText: /Alterar Perfis/i }).first().click().catch(e => console.log('sem botão massa')); await page.waitForTimeout(3000);
await snap('perfis-em-massa');
console.log('MASSA:', (await page.locator('ion-modal').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 1200));
for (const s of await page.locator('ion-modal').last().locator('app-select').all()) {
  const rot = (await s.locator('h3').innerText().catch(() => '')).trim();
  await s.locator('ion-select').click().catch(() => {}); await page.waitForTimeout(900);
  console.log(`SELECT [${rot}] ->`, JSON.stringify([...new Set((await page.locator('ion-popover').last().locator('ion-item').allInnerTexts().catch(() => [])).map(o => o.trim()))]));
  await page.keyboard.press('Escape'); await page.waitForTimeout(500);
}
await page.keyboard.press('Escape'); await page.goto(`${URLS.app}/users`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
// 2º usuário
await page.locator('ion-button, button').filter({ hasText: /Novo Usuário/i }).first().click(); await page.waitForTimeout(3000);
const m = page.locator('ion-modal').last();
const inp = m.locator('ion-input input');
await inp.nth(0).fill(`Testador RT Prestadora ${n}`);
await inp.nth(1).fill(`marvmms+inspemax-p${n}rt@gmail.com`);
await m.locator('ion-select[formcontrolname=roles]').click(); await page.waitForTimeout(1200);
const ov = page.locator('ion-alert, ion-popover, ion-action-sheet').last();
await snap('opcoes-perfil');
console.log('PERFIS:', (await ov.innerText()).replace(/\s+/g, ' | '));
await ov.getByText(/Responsável Técnico/).first().click(); await page.waitForTimeout(500);
const ok = page.locator('ion-alert button').filter({ hasText: /^ok$/i }); if (await ok.count()) await ok.click(); else await page.keyboard.press('Escape');
await page.waitForTimeout(800);
await snap('novo-usuario-preenchido');
await m.locator('ion-button').filter({ hasText: /Cadastrar/i }).last().click(); await page.waitForTimeout(4000);
const d = await snap('novo-usuario-resultado');
const toast = await page.locator('ion-toast').allInnerTexts().catch(() => []);
console.log('RESULTADO:', JSON.stringify(toast), '|', (await m.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300), '|', (await c().innerText()).replace(/\s+/g, ' ').slice(0, 400), '| erros', JSON.stringify(d.erros ?? []).slice(0, 400));
await fim();
