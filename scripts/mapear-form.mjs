// Abre uma rota do app, clica num botão e lista os campos do formulário (app-select/ion-input com rótulo h3/label).
// Uso: node scripts/mapear-form.mjs <n> <rota> <texto-botão> [nome]
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
const [n, rota, botao, nome = rota.replace(/\W+/g, '_')] = process.argv.slice(2);
const { page, snap, fim } = await abrir(`evidencias/mapeamento/form-${nome}-p${n}`);
await loginApp(page, snap, n);
await page.goto(`${URLS.app}/${rota}`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
await page.locator('ion-button, button, a, [role=button]').filter({ hasText: new RegExp(botao, 'i') }).first().click(); await page.waitForTimeout(4000);
const root = page.locator('ion-modal').last().or(page.locator('ion-content').last()).last();
await snap('form');
console.log('TEXTO:', (await root.innerText()).replace(/\s+/g, ' ').slice(0, 1500));
const campos = await root.locator('app-select, ion-input, ion-textarea, ion-select, ion-toggle, ion-checkbox, input[type=file]').evaluateAll(es => es.map(e => {
  const rot = (e.querySelector('h3')?.innerText || e.getAttribute('label') || e.closest('ion-col, ion-item, div')?.querySelector('h3, label, ion-label')?.innerText || '').trim().replace(/\s+/g, ' ');
  return [e.tagName, e.getAttribute('formcontrolname') || '', rot.slice(0, 40), e.getAttribute('type') || ''];
}));
console.log('CAMPOS:', JSON.stringify(campos));
await fim();
