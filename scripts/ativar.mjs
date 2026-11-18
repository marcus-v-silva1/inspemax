// Ativa a conta de cliente pelo convite do e-mail. Uso: node scripts/ativar.mjs <n> [--mapear]
import { abrir, URLS } from './lib.mjs';
import fs from 'node:fs';

const env = Object.fromEntries(fs.readFileSync('.env.local', 'utf8').split('\n').filter(l => l.includes('=')).map(l => l.split(/=(.*)/s).slice(0, 2)));
const [n, flag] = process.argv.slice(2);
const { page, snap, fim } = await abrir(`evidencias/ativacao/cliente${n}`);
await page.goto(`${URLS.portal}/ativar-empresa#token=${env[`C${n}_TOKEN`]}`, { waitUntil: 'networkidle' });
const d = await snap('abertura');
console.log(d.texto, '\n', JSON.stringify(d.campos));
if (flag !== '--mapear') {
  const senhas = page.locator('input[type=password]');
  const botao = page.getByRole('button', { name: /ativar|confirmar|criar|salvar|definir/i }).first();
  const preencher = async (a, b) => { await senhas.nth(0).fill(a); if (await senhas.count() > 1) await senhas.nth(1).fill(b); };
  await botao.click().catch(e => console.log(e.message)); await snap('envio-vazio');
  await preencher('123', '123'); await botao.click().catch(() => {}); await snap('senha-fraca');
  await preencher(env[`C${n}_SENHA`], env[`C${n}_SENHA`] + 'x'); await botao.click().catch(() => {}); await snap('senhas-diferentes');
  // aceite de termos, se houver
  for (const cb of await page.locator('input[type=checkbox]').all()) await cb.check().catch(() => {});
  await preencher(env[`C${n}_SENHA`], env[`C${n}_SENHA`]);
  console.log('layout', await botao.evaluate(b => ({ rect: b.getBoundingClientRect().toJSON(), innerH: innerHeight, scrollH: document.scrollingElement.scrollHeight,
    overflow: getComputedStyle(document.body).overflow, html: getComputedStyle(document.documentElement).overflow })));
  await botao.click({ timeout: 8000 }).catch(async e => {
    console.log('clique falhou (fora da viewport) -> Enter no campo de confirmação');
    await snap('botao-inacessivel');
    await senhas.nth(1).press('Enter');
  });
  await page.waitForTimeout(6000);
  const r = await snap('resultado');
  console.log('RESULTADO', r.url, '\n', r.texto.slice(0, 1200));
}
await fim();
