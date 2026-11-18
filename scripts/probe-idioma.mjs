// Descobre o seletor de idioma do app logado (cabeçalho) e do portal. Só leitura.
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
import { loginPortal, escolherPrestadora } from './lib-portal.mjs';
{ const { page, snap, fim } = await abrir('evidencias/i18n/probe-app');
  await loginApp(page, snap, 2);
  const cand = page.locator('ion-header *').filter({ hasText: /^\s*BR\s*$/ }).first();
  console.log('APP header BR:', await cand.count(), await cand.evaluate(e => e.outerHTML.slice(0, 300)).catch(() => ''));
  await cand.evaluate(e => (e.closest('ion-button, button, ion-select, [role=button], div') || e).click()).catch(() => {});
  await page.waitForTimeout(1500); await snap('app-seletor');
  console.log('APP opções:', (await page.locator('ion-popover, ion-alert, ion-action-sheet, ion-modal').last().innerText().catch(() => '')).replace(/\s+/g, ' | ').slice(0, 300));
  await fim(); }
{ const { page, snap, fim } = await abrir('evidencias/i18n/probe-portal');
  await loginPortal(page, snap, 2); await escolherPrestadora(page, snap, 'QA Runbox Prestadora Um Ltda');
  const sels = await page.locator('select').evaluateAll(es => es.map(e => ({ nome: e.name, valor: e.value, opts: [...e.options].map(o => o.value + '=' + o.text) })));
  console.log('PORTAL selects:', JSON.stringify(sels).slice(0, 500));
  await fim(); }
