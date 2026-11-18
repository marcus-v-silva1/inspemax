// Limite de cada campo de texto: digita 5.000 caracteres e lê quantos ficaram (corte na digitação) + maxlength declarado.
// Nada é salvo: formulários públicos, modais cancelados e solicitação sem envio.
import { abrir, URLS } from './lib.mjs';
import { loginPortal, escolherPrestadora } from './lib-portal.mjs';
import { loginApp } from './lib-app.mjs';
import fs from 'node:fs';
const LONGO = 'X'.repeat(4990) + '-FIM-5000';
const res = [];
async function medir(page, snap, form, raiz) {
  const campos = await raiz.locator('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]):not([type=date]):not([type=datetime-local]):not([type=number]):not([type=search]):not([disabled]), textarea').all();
  for (const el of campos) {
    if (!(await el.isVisible().catch(() => false))) continue;
    const info = await el.evaluate(e => ({ nome: e.name || e.getAttribute('formcontrolname') || e.closest('[formcontrolname]')?.getAttribute('formcontrolname') || '',
      rot: (e.labels?.[0]?.innerText || e.closest('ion-item, app-input, label, .field, .form-group, ion-col, div')?.querySelector('label, h3, ion-label')?.innerText || e.placeholder || '').trim().split('\n')[0].slice(0, 50),
      tipo: e.type, max: e.maxLength }));
    await el.fill(LONGO).catch(() => {});
    const v = await el.inputValue().catch(() => '');
    res.push({ form, campo: info.rot || info.nome, nome: info.nome, tipo: info.tipo, maxlength: info.max > 0 ? info.max : null, aceitou: v.length, cortou: v.length < LONGO.length });
  }
  await snap(form.replace(/\W+/g, '-'));
}
{ // públicos: cadastro do cliente (portal) e da prestadora (app)
  const { page, snap, fim } = await abrir('evidencias/limites/publicos');
  await page.goto(`${URLS.portal}/signup`, { waitUntil: 'networkidle' }); await medir(page, snap, 'Portal · cadastro do cliente', page.locator('form').first());
  await page.goto(`${URLS.app}/login`); await page.waitForTimeout(3000); await page.locator('button[title="Português"]').click().catch(() => {});
  await page.goto(`${URLS.app}/register-company`); await page.waitForTimeout(3000); await medir(page, snap, 'App · cadastro da prestadora', page.locator('form').first());
  await fim();
}
{ // portal logado (Cliente 2): unidade e solicitação, sem salvar
  const { page, snap, fim } = await abrir('evidencias/limites/portal-c2');
  await loginPortal(page, snap, 2); await escolherPrestadora(page, snap, 'QA Runbox Prestadora Um Ltda');
  await page.goto(`${URLS.portal}/unidades-plantas`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /^Nova Unidade \/ Planta$|^New unit \/ plant$/i }).click(); await page.waitForTimeout(1500);
  await medir(page, snap, 'Portal · nova unidade', page.locator('[role=dialog], .modal, dialog').filter({ has: page.locator('input') }).last());
  await page.keyboard.press('Escape');
  await page.goto(`${URLS.portal}/solicitar-os`, { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
  const main = page.locator('main');
  await main.locator('select[name=unitId]').selectOption({ index: 1 });
  await medir(page, snap, 'Portal · solicitação etapa 1', main);
  await main.locator('input[type=date]').fill('2026-12-30');
  // volta a valores curtos para poder avançar
  const t = await main.locator('input[type=text], textarea').all(); for (const [k, el] of t.entries()) await el.fill(['TAG-LIM', 'Ativo limite', 'Área limite', 'Descrição limite'][k] ?? 'x');
  await main.getByRole('button', { name: /next|próximo/i }).first().click(); await page.waitForTimeout(1500);
  await main.getByText(/^UT$/).first().click(); await main.locator('select').first().selectOption({ index: 1 }).catch(() => {});
  await medir(page, snap, 'Portal · solicitação etapa 2', main);
  await main.locator('input[type=text]').first().fill('ASME V'); for (const el of await main.locator('textarea').all()) await el.fill('obs');
  await main.getByRole('button', { name: /next|próximo/i }).first().click(); await page.waitForTimeout(1500);
  await medir(page, snap, 'Portal · solicitação etapa 3', main);
  await fim();
}
{ // app logado (Prestadora 2): Nova Ordem, sem salvar
  const { page, snap, fim } = await abrir('evidencias/limites/app-p2');
  await loginApp(page, snap, 2);
  await page.goto(`${URLS.app}/ordens-servico/consultar`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
  await page.locator('ion-button').filter({ hasText: /Nova Ordem/i }).first().click(); await page.waitForTimeout(4000);
  await medir(page, snap, 'App · Nova Ordem', page.locator('ion-modal').last());
  await fim();
}
fs.writeFileSync('evidencias/limites/resultado.json', JSON.stringify(res, null, 1));
console.log(res.map(r => `${r.form} | ${r.campo} (${r.nome}) | maxlength=${r.maxlength ?? '—'} | aceitou ${r.aceitou}${r.cortou ? ' (cortou)' : ' (sem limite na tela)'}`).join('\n'));
