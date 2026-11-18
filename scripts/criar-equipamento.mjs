// Cadastra equipamentos da prestadora (UT e MT), testando salvar vazio no primeiro.
// Uso: node scripts/criar-equipamento.mjs <n>
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
const n = process.argv[2];
const { page, snap, fim } = await abrir(`evidencias/cadastros/equipamentos-p${n}`);
await loginApp(page, snap, n);
const EQUIP = [
  { id: `UT-QA-P${n}`, tipo: /ultra|ut\b|transdutor/i, modelo: 'Epoch 650', serie: `SN-UT-${n}001`, fab: 'Olympus' },
  { id: `MT-QA-P${n}`, tipo: /yoke|magn|mt\b|partícula/i, modelo: 'Y-7', serie: `SN-MT-${n}001`, fab: 'Magnaflux' },
];
for (const [k, e] of EQUIP.entries()) {
  await page.goto(`${URLS.app}/equipamentos`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
  await page.locator('ion-button, button').filter({ hasText: /Novo Equipamento/i }).first().click(); await page.waitForTimeout(3000);
  const m = page.locator('ion-modal').last();
  const salvar = m.locator('ion-button, button').filter({ hasText: /salvar|criar|cadastrar/i }).last();
  if (k === 0) {
    console.log('SALVAR VAZIO desabilitado?', await salvar.isDisabled().catch(() => '?'));
    await salvar.click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(1200);
    await snap('salvar-vazio');
    console.log('VAZIO:', (await m.innerText()).replace(/\s+/g, ' ').slice(0, 500));
  }
  const inp = m.locator('ion-input input');
  const vals = [e.id, e.modelo, e.serie, e.fab, `REF-${e.id}`, `PAT-${e.id}`];
  for (let i = 0; i < Math.min(6, await inp.count()); i++) await inp.nth(i).fill(vals[i]);
  const val = m.locator('ion-input input[type=date]'); if (await val.count()) await val.fill('2027-06-30');
  await m.locator('app-select ion-select').first().click(); await page.waitForTimeout(900);
  const pop = page.locator('ion-popover').last();
  await snap(`${e.id}-tipo-aberto`);
  console.log('OVERLAYS', await page.locator('ion-popover, ion-alert, ion-action-sheet, ion-select-popover').count(), (await page.locator('ion-popover, ion-alert').last().innerText().catch(()=>'')).slice(0,200));
  const opts = await pop.locator('ion-item, ion-radio').allInnerTexts();
  if (!opts.length) { console.log('SEM TIPOS'); break; }
  console.log('TIPOS:', JSON.stringify(opts.map(o => o.trim())));
  const idx = Math.max(0, opts.findIndex(o => e.tipo.test(o)));
  await pop.locator('ion-item, ion-radio').nth(idx).click(); await page.waitForTimeout(600);
  await snap(`${e.id}-preenchido`);
  await salvar.click(); await page.waitForTimeout(4000);
  await snap(`${e.id}-salvo`);
  console.log('SALVO', e.id, 'tipo=', opts[idx]?.trim(), '|', (await page.locator('ion-content').last().innerText()).replace(/\s+/g, ' ').slice(0, 300));
}
await fim();
