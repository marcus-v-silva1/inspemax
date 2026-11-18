// Login do cliente com MFA por e-mail. Preenche e-mail/senha, espera o código aparecer em
// .auth/codigo-c<n>.txt (lido do Gmail), conclui o login e salva a sessão. Uso: node scripts/login-mfa.mjs <n>
import { abrir, URLS } from './lib.mjs';
import fs from 'node:fs';
const env = Object.fromEntries(fs.readFileSync('.env.local', 'utf8').split('\n').filter(l => l.includes('=')).map(l => l.split(/=(.*)/s).slice(0, 2)));
const n = process.argv[2];
const arqCodigo = `.auth/codigo-c${n}.txt`;
fs.rmSync(arqCodigo, { force: true });
const { page, snap, fim } = await abrir(`evidencias/login/cliente${n}-mfa`, { state: `.auth/cliente${n}.json` });
await page.goto(`${URLS.portal}/login`, { waitUntil: 'networkidle' });
await page.locator('input[type=email]').fill(`marvmms+inspemax-c${n}@gmail.com`);
await page.locator('input[type=password]').fill(env[`C${n}_SENHA`]);
await page.getByRole('button', { name: /acessar portal/i }).click();
await page.waitForTimeout(3000);
const d = await snap('pede-codigo');
console.log('CAMPOS', JSON.stringify(d.campos));
console.log('AGUARDANDO_CODIGO', new Date().toISOString());
const t0 = Date.now();
while (!fs.existsSync(arqCodigo)) { if (Date.now() - t0 > 600000) throw new Error('sem código em 10 min'); await new Promise(r => setTimeout(r, 1000)); }
const codigo = fs.readFileSync(arqCodigo, 'utf8').trim();
fs.rmSync(arqCodigo);
const campoCodigo = page.locator('input:not([type=email]):not([type=password]):not([type=hidden]):not([type=checkbox])').last();
await campoCodigo.fill(codigo);
await snap('codigo-preenchido');
await page.getByRole('button', { name: /acessar portal/i }).click();
await page.waitForTimeout(6000);
const r = await snap('apos-codigo');
console.log('RESULTADO', r.url, r.texto.replace(/\s+/g, ' ').slice(0, 1500));
await fim();
