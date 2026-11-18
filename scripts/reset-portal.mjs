// Portal: "Já tenho um código" com o token do e-mail, nova senha, login com ela e reuso do token.
import { abrir, URLS } from './lib.mjs';
import { env } from './lib-portal.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';
const e = env();
const nova = 'Qa!' + crypto.randomBytes(9).toString('base64url') + '9d';
const { page, snap, fim } = await abrir('evidencias/recuperacao-senha/5-portal-token');
const t = async () => (await page.locator('body').innerText()).replace(/\s+/g, ' ');
const usarToken = async (nome, senha) => {
  await page.goto(`${URLS.portal}/forgot-password`, { waitUntil: 'networkidle' });
  // o link só aparece depois de um envio: usa um e-mail inexistente para não gerar outro token
  await page.locator('input[type=email]').fill('naoexiste-qa-runbox@example.com'); await page.locator('input[type=email]').press('Enter'); await page.waitForTimeout(4000);
  await page.getByText(/Já tenho um código/i).click(); await page.waitForTimeout(2000);
  await snap(`${nome}-form`);
  console.log(`${nome} FORM: ${page.url()} | ${(await t()).slice(0, 300)}`);
  const txt = page.locator('input:not([type=password]):not([type=hidden]):not([type=email])').first();
  if (await txt.count()) await txt.fill(e.C1op_RESET);
  const em = page.locator('input[type=email]'); if (await em.count()) await em.fill('marvmms+inspemax-c1op@gmail.com');
  const pw = page.locator('input[type=password]'); for (let i = 0; i < await pw.count(); i++) await pw.nth(i).fill(senha);
  await snap(`${nome}-preenchido`);
  await pw.last().press('Enter'); await page.waitForTimeout(5000);
  await snap(`${nome}-resultado`);
  console.log(`${nome} RESULTADO: ${page.url()} | ${(await t()).slice(0, 300)}`);
};
await usarToken('uso1', nova);
let s = fs.readFileSync('.env.local', 'utf8'); s = s.replace(/^C1op_SENHA=.*$/m, `C1op_SENHA=${nova}`); fs.writeFileSync('.env.local', s);
await usarToken('reuso', nova + 'x');
await page.goto(`${URLS.portal}/login`, { waitUntil: 'networkidle' });
await page.locator('input[type=email]').fill('marvmms+inspemax-c1op@gmail.com');
await page.locator('input[type=password]').fill(nova); await page.locator('input[type=password]').press('Enter'); await page.waitForTimeout(6000);
await snap('login-senha-nova');
console.log(`LOGIN NOVA: ${page.url()} | ${(await t()).slice(0, 200)}`);
await fim();
