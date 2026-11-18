// Recuperação de senha. Fase 1 (pedir): solicita a redefinição no portal (Operator C1) e no app (RT P1) e testa e-mail inexistente.
// Fase 2 (redefinir): abre os links do e-mail (RESET_PORTAL / RESET_APP no .env.local), define nova senha, entra e tenta reutilizar o link.
// Uso: node scripts/recuperar.mjs pedir | redefinir
import { abrir, URLS } from './lib.mjs';
import { env } from './lib-portal.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';
const fase = process.argv[2];
const dir = 'evidencias/recuperacao-senha';
const txt = async (page) => (await page.locator('body').innerText()).replace(/\s+/g, ' ');

if (fase === 'pedir') {
  const { page, snap, fim } = await abrir(`${dir}/1-pedir`);
  for (const [sis, url, email] of [['portal', `${URLS.portal}/forgot-password`, 'marvmms+inspemax-c1op@gmail.com'], ['portal-inexistente', `${URLS.portal}/forgot-password`, 'naoexiste-qa-runbox@example.com'],
    ['app', `${URLS.app}/forgot-password`, 'marvmms+inspemax-p1rt@gmail.com'], ['app-inexistente', `${URLS.app}/forgot-password`, 'naoexiste-qa-runbox@example.com']]) {
    await page.goto(url, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(4000);
    const inp = page.locator('input[type=email]:not([disabled])').last();
    await inp.fill(email);
    await page.getByRole('button', { name: /enviar|send/i }).last().click().catch(() => inp.press('Enter'));
    await page.waitForTimeout(4000);
    await snap(sis);
    const t = await txt(page);
    console.log(`${sis.toUpperCase()}: ${t.slice(0, 300)}`);
  }
  await fim();
}
if (fase === 'redefinir') {
  const e = env();
  const novas = {};
  const { page, snap, fim } = await abrir(`${dir}/2-redefinir`);
  for (const [sis, link] of [['portal', e.RESET_PORTAL], ['app', e.RESET_APP]]) {
    if (!link) { console.log('SEM LINK', sis); continue; }
    const nova = 'Qa!' + crypto.randomBytes(9).toString('base64url') + '9b';
    await page.goto(link, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(4000);
    await snap(`${sis}-abertura`);
    console.log(`${sis.toUpperCase()} ABERTURA: ${(await txt(page)).slice(0, 250)}`);
    const pw = page.locator('input[type=password]:not([disabled])');
    for (let i = 0; i < await pw.count(); i++) await pw.nth(i).fill(nova);
    await snap(`${sis}-preenchido`);
    await pw.last().press('Enter'); await page.waitForTimeout(5000);
    await snap(`${sis}-resultado`);
    console.log(`${sis.toUpperCase()} RESULTADO: ${page.url()} | ${(await txt(page)).slice(0, 250)}`);
    novas[sis] = nova;
    // reuso do mesmo link
    await page.goto(link, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(4000);
    const pw2 = page.locator('input[type=password]:not([disabled])');
    if (await pw2.count()) { for (let i = 0; i < await pw2.count(); i++) await pw2.nth(i).fill(nova + 'x'); await pw2.last().press('Enter'); await page.waitForTimeout(4000); }
    await snap(`${sis}-reuso-link`);
    console.log(`${sis.toUpperCase()} REUSO: ${(await txt(page)).slice(0, 250)}`);
  }
  // grava as senhas novas
  let s = fs.readFileSync('.env.local', 'utf8');
  if (novas.portal) s = s.replace(/^C1op_SENHA=.*$/m, `C1op_SENHA=${novas.portal}`);
  if (novas.app) s = s.replace(/^P1rt_SENHA=.*$/m, `P1rt_SENHA=${novas.app}`);
  fs.writeFileSync('.env.local', s);
  // login com a senha nova
  for (const [sis, url, email, senha] of [['portal', `${URLS.portal}/login`, 'marvmms+inspemax-c1op@gmail.com', novas.portal], ['app', `${URLS.app}/login`, 'marvmms+inspemax-p1rt@gmail.com', novas.app]]) {
    if (!senha) continue;
    await page.goto(url, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(4000);
    await page.locator('input[type=email]:not([disabled])').first().fill(email);
    await page.locator('input[type=password]:not([disabled])').first().fill(senha);
    await page.locator('input[type=password]:not([disabled])').first().press('Enter'); await page.waitForTimeout(6000);
    await snap(`${sis}-login-senha-nova`);
    console.log(`${sis.toUpperCase()} LOGIN NOVA: ${page.url()} | ${(await txt(page)).slice(0, 160)}`);
  }
  await fim();
}
