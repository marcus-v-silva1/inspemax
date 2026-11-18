// Login do cliente no portal com MFA: espera o código em .auth/codigo-c<n>.txt (lido do Gmail).
import fs from 'node:fs';
import { URLS } from './lib.mjs';

export const env = () => Object.fromEntries(fs.readFileSync('.env.local', 'utf8').split('\n').filter(l => l.includes('=')).map(l => l.split(/=(.*)/s).slice(0, 2)));

export async function loginPortal(page, snap, n) {
  const arq = `.auth/codigo-c${n}.txt`;
  fs.rmSync(arq, { force: true });
  await page.goto(`${URLS.portal}/login`, { waitUntil: 'networkidle' });
  await page.locator('input[type=email]').fill(`marvmms+inspemax-c${n}@gmail.com`);
  await page.locator('input[type=password]').fill(env()[`C${n}_SENHA`]);
  await page.locator('input[type=password]').press('Enter'); // Enter: no celular o botão fica 2 telas abaixo e o clique falha
  await page.waitForTimeout(4000);
  // o MFA nem sempre é pedido (API devolve mfaRequired:false)
  if (!(await page.locator('input[maxlength="6"], input[name=emailCode]').count())) { console.log('SEM_MFA'); return snap('login-ok-sem-mfa'); }
  console.log('AGUARDANDO_CODIGO', new Date().toISOString());
  const t0 = Date.now();
  while (!fs.existsSync(arq)) { if (Date.now() - t0 > 600000) throw new Error('sem código em 10 min'); await new Promise(r => setTimeout(r, 1000)); }
  const codigo = fs.readFileSync(arq, 'utf8').trim(); fs.rmSync(arq);
  const cod = page.locator('input[maxlength="6"], [formcontrolname=emailCode] input, input[name=emailCode]').first();
  await cod.fill(codigo); await cod.press('Enter');
  await page.waitForTimeout(6000);
  return snap('login-ok');
}

export async function escolherPrestadora(page, snap, nome) {
  await page.getByRole('button', { name: new RegExp(nome) }).first().click();
  await page.waitForTimeout(5000);
  return snap(`prestadora-${nome.split(' ').pop()}`);
}
