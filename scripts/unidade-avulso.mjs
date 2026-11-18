// Prestadora adiciona unidade/endereço ao cliente avulso (pré-requisito da Nova Ordem). Uso: node scripts/unidade-avulso.mjs <n>
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
const n = process.argv[2];
const { page, snap, fim } = await abrir(`evidencias/cadastros/unidade-avulso-p${n}`);
await loginApp(page, snap, n);
await page.goto(`${URLS.app}/clientes`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
await page.getByText(`QA Runbox Cliente Avulso P${n} Ltda`).first().click(); await page.waitForTimeout(4000);
await page.getByText(/Unidades e contatos/).first().click(); await page.waitForTimeout(2500);
await page.locator('ion-button, button').filter({ hasText: /Adicionar unidade|Nova unidade/i }).first().click(); await page.waitForTimeout(2500);
const m = page.locator('ion-modal').last().or(page.locator('ion-content').last()).last();
await snap('form-unidade');
console.log('FORM:', (await m.innerText()).replace(/\s+/g, ' ').slice(0, 600));
for (const inp of await m.locator('input:not([type=hidden]):not([type=checkbox]):not([type=radio]), textarea').all()) {
  if (!(await inp.isVisible()) || (await inp.inputValue()) !== '') continue;
  const lab = (await inp.evaluate(e => (e.closest('ion-item, label, ion-col, div')?.innerText || e.placeholder || '').split('\n')[0])).toLowerCase();
  const v = /cep|postal/.test(lab) ? '66010-000' : /número|number/.test(lab) ? '200' : /cidade|city/.test(lab) ? 'Belém' : /estado|uf|state/.test(lab) ? 'PA'
    : /bairro|district/.test(lab) ? 'Centro' : /código|code/.test(lab) ? `AV-P${n}-U1` : /rua|logradouro|street|endereço/.test(lab) ? 'Av. de Teste'
    : /fuso|time zone/.test(lab) ? 'America/Belem' : /complemento/.test(lab) ? 'Galpão 1' : `Planta Avulso P${n}`;
  await inp.fill(v).catch(() => {});
}
for (const s of await m.locator('select').all()) if ((await s.isVisible()) && (await s.inputValue()) === '') await s.selectOption({ index: 1 }).catch(() => {});
await snap('preenchido');
await page.getByRole('button', { name: /^s*Salvars*$/ }).last().click(); await page.waitForTimeout(4000);
await snap('resultado');
console.log('RESULTADO:', (await page.locator('ion-content').last().innerText()).replace(/\s+/g, ' ').slice(0, 500));
await fim();
