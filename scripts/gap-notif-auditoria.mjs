// Prestadora 1: notificações (sino) e log de auditoria — conferem os eventos das OS e a origem das falhas registradas.
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
const { page, snap, fim } = await abrir('evidencias/gaps/notificacoes-auditoria-p1');
await loginApp(page, snap, 1);
await page.locator('ion-header ion-button, ion-header button').filter({ has: page.locator('ion-icon[name*=notif], ion-icon[name*=bell]') }).first().click()
  .catch(async () => page.locator('[class*=notif], [aria-label*=otific]').first().click().catch(() => {}));
await page.waitForTimeout(2500);
await snap('notificacoes');
const pop = page.locator('ion-popover, ion-modal, [class*=notif]').last();
console.log('NOTIFICAÇÕES:', (await pop.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 900));
await page.keyboard.press('Escape');
await page.goto(`${URLS.app}/auditoria`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
await snap('auditoria');
const t = (await page.locator('ion-content').last().innerText()).replace(/\s+/g, ' ');
const falhou = (t.match(/Falhou/g) || []).length, suc = (t.match(/Sucesso|Sucedido|OK/g) || []).length;
console.log(`AUDITORIA: ${falhou} 'Falhou' e ${suc} sucesso na 1ª página | ${t.slice(t.indexOf('Data/hora'), t.indexOf('Data/hora') + 700)}`);
// abre a 1ª linha 'Falhou' para ver o detalhe
const linha = page.getByText('Falhou').first();
if (await linha.count()) { await linha.click().catch(() => {}); await page.waitForTimeout(2500); await snap('auditoria-detalhe');
  console.log('DETALHE:', (await page.locator('ion-modal, [role=dialog]').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 600)); }
await fim();
