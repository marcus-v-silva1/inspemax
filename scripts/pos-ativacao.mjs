// Reuso do convite já usado, rolagem da página de ativação e primeiro login dos clientes.
import { abrir, URLS } from './lib.mjs';
import fs from 'node:fs';
const env = Object.fromEntries(fs.readFileSync('.env.local', 'utf8').split('\n').filter(l => l.includes('=')).map(l => l.split(/=(.*)/s).slice(0, 2)));

{ // reuso do token
  const { page, snap, fim } = await abrir('evidencias/ativacao/reuso-convite');
  await page.goto(`${URLS.portal}/ativar-empresa#token=${env.C1_TOKEN}`, { waitUntil: 'networkidle' });
  const d = await snap('token-ja-usado');
  console.log('REUSO:', d.texto.replace(/\s+/g, ' ').slice(0, 500));
  const y0 = await page.evaluate(() => scrollY); await page.mouse.wheel(0, 1500); await page.waitForTimeout(500);
  console.log('ROLAGEM', { antes: y0, depois: await page.evaluate(() => scrollY), docH: await page.evaluate(() => document.documentElement.scrollHeight) });
  await fim();
}
for (const n of [1, 2]) {
  const { page, snap, fim } = await abrir(`evidencias/login/cliente${n}`, { state: `.auth/cliente${n}.json` });
  await page.goto(`${URLS.portal}/login`, { waitUntil: 'networkidle' });
  await page.locator('input[type=email]').fill(`marvmms+inspemax-c${n}@gmail.com`);
  await page.locator('input[type=password]').fill('senha-errada-123');
  await page.getByRole('button', { name: /acessar portal/i }).click(); await page.waitForTimeout(3000);
  await snap('senha-errada');
  await page.locator('input[type=password]').fill(env[`C${n}_SENHA`]);
  await page.getByRole('button', { name: /acessar portal/i }).click(); await page.waitForTimeout(6000);
  let d = await snap('apos-login');
  console.log(`LOGIN C${n}:`, d.url, d.texto.replace(/\s+/g, ' ').slice(0, 700));
  await fim();
}
