// App de campo: abre a aba Sincronizar, dispara "Sincronizar agora" e registra o resultado. Uso: node scripts/field-sync.mjs <n> <nome>
import { abrir, URLS } from './lib.mjs';
const [n, nome] = process.argv.slice(2);
const { page, snap, fim } = await abrir(`evidencias/field/sync-${nome}`, { mobile: true, state: `.auth/field-p${n}.json` });
const pg = () => page.locator('ion-router-outlet .ion-page:not(.ion-page-hidden)').last();
await page.goto(`${URLS.field}/tabs/sync`, { waitUntil: 'networkidle' }); await page.waitForTimeout(4000);
await snap('antes');
console.log('ANTES:', (await pg().innerText()).replace(/\s+/g, ' ').slice(0, 400));
await pg().locator('ion-button').filter({ hasText: /Sincronizar agora/i }).first().click(); await page.waitForTimeout(15000);
await snap('depois');
console.log('DEPOIS:', (await pg().innerText()).replace(/\s+/g, ' ').slice(0, 900));
await fim();
