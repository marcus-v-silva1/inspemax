// Abre o convite da prestadora (e-mail "Seu acesso ao Inspemax está liberado") e define a senha.
// Uso: node scripts/ativar-prestadora.mjs <n> [--mapear]
import { abrir, URLS } from './lib.mjs';
import fs from 'node:fs';
const env = Object.fromEntries(fs.readFileSync('.env.local', 'utf8').split('\n').filter(l => l.includes('=')).map(l => l.split(/=(.*)/s).slice(0, 2)));
const [n, flag] = process.argv.slice(2);
const { page, snap, fim } = await abrir(`evidencias/ativacao/prestadora${n}`);
await page.goto(`${URLS.app}/provider-invitation/${env[`P${n}_CONVITE`]}`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(5000);
const d = await snap('abertura');
console.log(d.url, '\n', d.texto, '\n', JSON.stringify(d.campos));
if (flag !== '--mapear') {
  const senhas = page.locator('input[type=password]');
  const botao = page.getByRole('button', { name: /definir|criar|ativar|salvar|confirmar|aceitar|continuar|set|create|accept/i }).first();
  const preencher = async (a, b) => { await senhas.nth(0).fill(a); if (await senhas.count() > 1) await senhas.nth(1).fill(b); };
  await botao.click({ timeout: 8000 }).catch(e => console.log('vazio:', e.message.split('\n')[0])); await snap('envio-vazio');
  await preencher('123', '123'); await botao.click({ timeout: 8000 }).catch(() => {}); await snap('senha-fraca');
  await preencher(env[`P${n}_SENHA`], env[`P${n}_SENHA`] + 'x'); await botao.click({ timeout: 8000 }).catch(() => {}); await snap('senhas-diferentes');
  for (const cb of await page.locator('input[type=checkbox]').all()) await cb.check().catch(() => {});
  await preencher(env[`P${n}_SENHA`], env[`P${n}_SENHA`]);
  await botao.click({ timeout: 8000 }).catch(async () => { console.log('botão inacessível -> Enter'); await senhas.last().press('Enter'); });
  await page.waitForTimeout(6000);
  const r = await snap('resultado');
  console.log('RESULTADO', r.url, '\n', r.texto.slice(0, 1200));
}
await fim();
