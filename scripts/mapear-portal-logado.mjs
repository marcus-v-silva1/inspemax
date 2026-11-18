// Cliente entra no portal (MFA), escolhe a Prestadora Um e mapeia menu e formulário de nova solicitação.
// Uso: node scripts/mapear-portal-logado.mjs <n>
import { abrir } from './lib.mjs';
import { loginPortal, escolherPrestadora } from './lib-portal.mjs';
import fs from 'node:fs';
const n = process.argv[2];
const dir = `evidencias/mapeamento/portal-cliente${n}`;
const { page, snap, fim } = await abrir(dir);
await loginPortal(page, snap, n);
let d = await escolherPrestadora(page, snap, 'QA Runbox Prestadora Um Ltda');
console.log('HOME', d.url, '|', d.texto.replace(/\s+/g, ' ').slice(0, 500));
const itens = await page.evaluate(() => [...document.querySelectorAll('nav a, aside a, [role=navigation] a, nav button, aside button')]
  .map(e => ({ t: e.innerText.trim(), h: e.getAttribute('href') })).filter(x => x.t));
console.log('MENU', JSON.stringify(itens));
fs.writeFileSync(`${dir}/menu.json`, JSON.stringify(itens, null, 1));
for (const it of itens.filter(i => i.h && i.h.startsWith('/'))) {
  await page.goto(new URL(it.h, page.url()).href, { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(2000);
  d = await snap(it.h.replace(/\W+/g, '_').replace(/^_/, '') || 'raiz');
  console.log('=====', it.t, d.url, '|', d.texto.replace(/\s+/g, ' ').slice(0, 300));
}
// formulário de nova solicitação
const novo = page.getByRole('button', { name: /nova solicitação|new request|solicitar os|nueva solicitud/i }).or(page.getByRole('link', { name: /nova solicitação|new request|nueva solicitud/i })).first();
if (await novo.count()) {
  await novo.click(); await page.waitForTimeout(3000);
  d = await snap('nova-solicitacao');
  console.log('FORM', d.url, '|', d.texto.replace(/\s+/g, ' ').slice(0, 800));
  console.log('CAMPOS', JSON.stringify(d.campos));
} else console.log('SEM BOTÃO NOVA SOLICITAÇÃO');
await fim();
