// Seletor de idioma do app logado: ícone de globo no cabeçalho.
import { abrir } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
const { page, snap, fim } = await abrir('evidencias/i18n/probe-app');
await loginApp(page, snap, 2);
console.log('ÍCONES:', JSON.stringify(await page.locator('ion-header ion-icon, header ion-icon').evaluateAll(es => es.map(e => e.getAttribute('name')))));
const g = page.locator('ion-icon[name*=globe], ion-icon[name*=earth], ion-icon[name*=language]').first();
console.log('GLOBO:', await g.count(), await g.evaluate(e => e.parentElement.outerHTML.replace(/_ngcontent-[^ ]+|class="[^"]*"/g, '').slice(0, 500)).catch(() => ''));
await g.evaluate(e => (e.closest('ion-button, button, ion-select, ion-item, [role=button], a') || e.parentElement).click()).catch(() => {});
await page.waitForTimeout(1500); await snap('app-seletor');
console.log('OPÇÕES:', (await page.locator('ion-popover, ion-alert, ion-action-sheet').last().innerText().catch(() => '')).replace(/\s+/g, ' | ').slice(0, 300));
await fim();
