// Sonda somente-leitura da inspeção no app web: botões (habilitado/desabilitado), pendências, links de PDF/relatório
// e o planejamento salvo (espessura e equipamento). Não clica em nada que avance o fluxo.
// Uso: node scripts/sonda-inspecao.mjs <n> <OS-2026-xxxx> <rótulo>
import fs from 'node:fs';
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
const [n, os, rot] = process.argv.slice(2);
const dir = `evidencias/reteste-bug15/sonda-p${n}-${rot}`;
const { page, snap, fim } = await abrir(dir);
const gets = [];
page.on('response', async r => {
  if (r.request().method() !== 'GET' || !/api-dev/.test(r.url())) return;
  const u = r.url().replace(/.*inspemax\.com/, '');
  if (/inspection|report|pdf|equipment|pending|planning/i.test(u)) gets.push({ status: r.status(), url: u, body: (await r.text().catch(() => '')).slice(0, 2500) });
});
await loginApp(page, snap, n);
await page.goto(`${URLS.app}/ordens-servico/consultar`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(6000);
await page.getByText(os).first().click(); await page.waitForTimeout(4000);
await snap('os');
const botoes = async (loc) => loc.locator('ion-button, button').evaluateAll(bs => bs.filter(b => b.offsetParent !== null).map(b => `${(b.innerText || b.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ')}${b.disabled || b.classList.contains('button-disabled') || b.getAttribute('aria-disabled') === 'true' ? ' [desabilitado]' : ''}`).filter(Boolean));
console.log('BOTÕES OS:', JSON.stringify(await botoes(page.locator('ion-content').last())));
// abre o planejamento da inspeção existente
await page.locator('[data-testid^="provider-inspection-report-"]').first().dispatchEvent('click'); await page.waitForTimeout(5000);
const m = page.locator('ion-modal').last();
await snap('planejamento-etapa1');
const esp = m.locator('[formcontrolname=thickness] input, input[formcontrolname=thickness]').first();
console.log('ESPESSURA salva no planejamento:', JSON.stringify(await esp.inputValue().catch(() => 'campo não encontrado')));
console.log('MODAL:', (await m.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 900));
console.log('BOTÕES MODAL:', JSON.stringify(await botoes(m)));
fs.writeFileSync(`${dir}/gets.json`, JSON.stringify(gets, null, 1));
for (const g of gets) console.log('GET', g.status, g.url, '→', g.body.replace(/\s+/g, ' ').slice(0, 600));
await fim();
