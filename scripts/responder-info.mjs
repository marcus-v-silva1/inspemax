// Cliente vê o pedido de informação e responde. Uso: node scripts/responder-info.mjs <cliente> <prestadora> <SOL-…> <OS-xx>
import { abrir, URLS } from './lib.mjs';
import { loginPortal, escolherPrestadora } from './lib-portal.mjs';
const [c, p, prot, os] = process.argv.slice(2);
const PREST = { 1: 'QA Runbox Prestadora Um Ltda', 2: 'QA Runbox Prestadora Dois Ltda' };
const { page, snap, fim } = await abrir(`evidencias/os/${os}-resposta-c${c}`);
await loginPortal(page, snap, c);
await escolherPrestadora(page, snap, PREST[p]);
await page.goto(`${URLS.portal}/minhas-os`, { waitUntil: 'networkidle' }); await page.waitForTimeout(2000);
const main = page.locator('main');
await snap('lista');
console.log('LISTA:', (await main.innerText()).replace(/\s+/g, ' ').slice(0, 600));
await main.getByText(prot).first().click(); await page.waitForTimeout(3000);
await snap('detalhe');
console.log('DETALHE:', (await main.innerText()).replace(/\s+/g, ' ').slice(0, 1500));
const botoes = await main.locator('button, a').evaluateAll(es => es.map(e => e.innerText.trim()).filter(Boolean));
console.log('BOTOES:', JSON.stringify(botoes));
const resp = main.getByRole('button', { name: /respond|reply|answer|responder|complementar|editar|edit|corrigir|resubmit|reenviar/i }).first();
if (await resp.count()) {
  await resp.click(); await page.waitForTimeout(2000);
  await snap('form-resposta');
  console.log('FORM:', (await page.locator('main, [role=dialog]').last().innerText()).replace(/\s+/g, ' ').slice(0, 800));
}
await fim();
