// App: após "Esqueci a senha" (senha temporária por e-mail), testa a senha antiga, entra com a temporária e faz a troca obrigatória.
import { abrir, URLS } from './lib.mjs';
import { env } from './lib-portal.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';
const e = env();
const email = 'marvmms+inspemax-p1rt@gmail.com';
const nova = 'Qa!' + crypto.randomBytes(9).toString('base64url') + '9c';
const { page, snap, fim } = await abrir('evidencias/recuperacao-senha/3-app-troca');
const entrar = async (senha, nome) => {
  await page.goto(`${URLS.app}/login`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(4000);
  await page.locator('input[type=email]:not([disabled])').first().fill(email);
  await page.locator('input[type=password]:not([disabled])').first().fill(senha);
  await page.locator('input[type=password]:not([disabled])').first().press('Enter'); await page.waitForTimeout(6000);
  await snap(nome);
  console.log(`${nome}: ${page.url()} | ${(await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 260)}`);
};
await entrar(e.P1rt_SENHA, 'senha-antiga');
if (!page.url().includes('/login')) { await page.context().clearCookies(); await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); }
await entrar(e.P1rt_TEMP, 'senha-temporaria');
const pw = page.locator('input[type=password]:not([disabled])');
const n = await pw.count();
console.log('CAMPOS DE SENHA NA TROCA:', n);
if (n >= 2) {
  // a 1ª pode ser a senha atual (temporária)
  const labels = await pw.evaluateAll(es => es.map(x => (x.closest('ion-item, label, div')?.innerText || x.placeholder || '').split('\n')[0]));
  console.log('ROTULOS:', JSON.stringify(labels));
  for (let i = 0; i < n; i++) await pw.nth(i).fill(/atual|current|temporária/i.test(labels[i]) ? e.P1rt_TEMP : nova);
  await snap('troca-preenchida');
  await pw.last().press('Enter'); await page.waitForTimeout(6000);
  await snap('troca-resultado');
  console.log('TROCA:', page.url(), (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 260));
  let s = fs.readFileSync('.env.local', 'utf8'); s = s.replace(/^P1rt_SENHA=.*$/m, `P1rt_SENHA=${nova}`); fs.writeFileSync('.env.local', s);
  await page.context().clearCookies(); await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await entrar(nova, 'senha-nova');
}
await fim();
