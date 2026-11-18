// Login com a senha temporária: mostra os campos da resposta (sem tokens) e o que a tela faz em 20 s.
import { abrir, URLS } from './lib.mjs';
import { env } from './lib-portal.mjs';
const { page, snap, fim } = await abrir('evidencias/recuperacao-senha/4-app-login-temporaria');
page.on('response', async r => {
  if (!/Auth\/login$/.test(r.url())) return;
  const j = await r.json().catch(() => null); if (!j) return;
  const tira = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, /token/i.test(k) ? '***' : (v && typeof v === 'object' && !Array.isArray(v)) ? tira(v) : v]));
  console.log('RESPOSTA:', JSON.stringify(tira(j)).slice(0, 900));
});
await page.goto(`${URLS.app}/login`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(4000);
await page.locator('input[type=email]:not([disabled])').first().fill('marvmms+inspemax-p1rt@gmail.com');
await page.locator('input[type=password]:not([disabled])').first().fill(env().P1rt_TEMP);
await page.getByRole('button', { name: /^\s*Login\s*$/ }).click();
for (const s of [3, 10, 20]) { await page.waitForTimeout(s === 3 ? 3000 : 7000); await snap(`apos-${s}s`); console.log(`${s}s: ${page.url()} | ${(await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 200)}`); }
await fim();
