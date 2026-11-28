// Lê o formulário "Nova Ordem" (sem salvar): rótulos, opções de cada select, inputs com placeholder/maxlength/tipo.
// Uso: node scripts/sonda-nova-ordem.mjs <n>
import fs from 'node:fs';
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
const n = process.argv[2] || '1', dir = `evidencias/os/sonda-nova-ordem-p${n}`;
const { page, snap, fim } = await abrir(dir);
await loginApp(page, snap, n);
await page.goto(`${URLS.app}/ordens-servico/consultar`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
await page.locator('ion-button').filter({ hasText: /Nova Ordem/i }).first().click(); await page.waitForTimeout(4000);
const m = page.locator('ion-modal').last();
const selects = {};
for (const rot of await m.locator('app-select h3').allInnerTexts()) {
  const r = rot.replace('*', '').trim(); if (!r || selects[r]) continue;
  const s = m.locator('app-select').filter({ has: page.locator('h3', { hasText: r }) }).locator('ion-select').first();
  await s.click().catch(() => {}); await page.waitForTimeout(900);
  selects[r] = (await page.locator('ion-popover').last().locator('ion-item').allInnerTexts().catch(() => [])).map(x => x.trim());
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  if (r === 'Cliente') { // endereço depende do cliente
    await s.click(); await page.waitForTimeout(800); await page.locator('ion-popover').last().locator('ion-item').first().click(); await page.waitForTimeout(1500);
  }
}
const inputs = await m.locator('input, textarea').evaluateAll(es => es.filter(e => e.type !== 'hidden').map(e => ({ tag: e.tagName, type: e.type, ph: e.placeholder, max: e.maxLength, min: e.min, rot: (e.closest('app-input, app-textarea, ion-item, div')?.querySelector('h3, label, ion-label')?.innerText || '').trim().slice(0, 60) })));
await snap('form');
fs.writeFileSync(`${dir}/campos.json`, JSON.stringify({ selects, inputs }, null, 1));
console.log(JSON.stringify({ selects, inputs }, null, 1));
await fim();
