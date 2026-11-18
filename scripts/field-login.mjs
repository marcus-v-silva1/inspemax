// Login no app de campo (field-dev) com a conta da prestadora, em tela de celular. Uso: node scripts/field-login.mjs <n>
import { abrir, URLS } from './lib.mjs';
import { env } from './lib-portal.mjs';
import { resumo } from './lib-app.mjs';
const n = process.argv[2];
const { page, snap, fim } = await abrir(`evidencias/field/login-p${n}`, { mobile: true });
await page.goto(`${URLS.field}/login`, { waitUntil: 'networkidle' }); await page.waitForTimeout(2000);
await page.locator('input[type=email]').fill(`marvmms+inspemax-p${n}@gmail.com`);
await page.locator('input[type=password]').fill('senha-errada-123');
await page.getByRole('button', { name: /entrar/i }).last().click(); await page.waitForTimeout(3000);
await resumo(page, snap, 'senha-errada');
await page.locator('input[type=password]').fill(env()[`P${n}_SENHA`]);
await page.getByRole('button', { name: /entrar/i }).last().click(); await page.waitForTimeout(7000);
await resumo(page, snap, 'apos-login');
await fim();
