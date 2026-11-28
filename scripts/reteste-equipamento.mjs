// Reteste BUG-15: abre "Novo Equipamento", espera a lista "Tipo *" carregar e registra as respostas GET da API.
// Uso: node scripts/reteste-equipamento.mjs <n>   (não salva nada)
import fs from 'node:fs';
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
const n = process.argv[2];
const dir = `evidencias/reteste-bug15/p${n}`;
const { page, snap, fim } = await abrir(dir);
const gets = [];
page.on('response', async r => {
  if (r.request().method() !== 'GET' || !/api-dev/.test(r.url())) return;
  const body = await r.text().catch(() => '');
  gets.push({ t: Date.now(), status: r.status(), url: r.url().replace(/.*inspemax\.com/, ''), body: body.slice(0, 1500) });
});
await loginApp(page, snap, n);
const t0 = Date.now();
await page.goto(`${URLS.app}/equipamentos`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(6000);
await page.locator('ion-button, button').filter({ hasText: /Novo Equipamento/i }).first().click();
const tClick = Date.now(); await page.waitForTimeout(1000);
const m = page.locator('ion-modal').last();
await m.locator('app-select ion-select').first().click();
const opcoes = [];
for (const ms of [900, 3000, 8000]) {
  await page.waitForTimeout(ms - (opcoes.at(-1)?.ms || 0));
  const txt = await page.locator('ion-popover').last().locator('ion-item, ion-radio').allInnerTexts().catch(() => []);
  opcoes.push({ ms, n: txt.length, txt: txt.map(s => s.trim()) });
  await snap(`tipo-aberto-${ms}ms`);
}
fs.writeFileSync(`${dir}/gets.json`, JSON.stringify(gets.map(g => ({ ...g, t: g.t - t0 })), null, 1));
console.log('OPÇÕES:', JSON.stringify(opcoes));
console.log('GETs após clicar em Novo Equipamento:');
for (const g of gets.filter(g => g.t >= tClick - 200)) console.log(g.status, g.url, '→', g.body.replace(/\s+/g, ' ').slice(0, 300));
console.log('GETs com type/tipo:'); for (const g of gets.filter(g => /type|tipo|categor/i.test(g.url))) console.log(g.status, g.url, '→', g.body.slice(0, 400));
await fim();
