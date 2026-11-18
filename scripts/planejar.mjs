// Completa o planejamento de OS no app (EPI, Turno, Hospedagem, Mobilização, desenho, WPS) e salva.
// Uso: node scripts/planejar.mjs <n> <OS-2026-xxxx:OS-yy> [...] [--sonda]
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
import fs from 'node:fs';
const [n, ...args] = process.argv.slice(2);
const sonda = args.includes('--sonda');
const pares = args.filter(a => !a.startsWith('--'));
const dir = `evidencias/os/planejamento-p${n}`;
const { page, snap, fim } = await abrir(dir);
await loginApp(page, snap, n);

// abre o ion-select cujo rótulo (texto antes dele no formulário) contém `rot` e escolhe a 1ª opção
async function escolher(modal, rot) {
  const sel = modal.locator('app-select').filter({ has: page.locator('h3', { hasText: rot }) }).locator('ion-select').first();
  if (!(await sel.count())) return console.log('select não achado', rot);
  await sel.click(); await page.waitForTimeout(900);
  const pop = page.locator('ion-popover').last();
  if (sonda) { await snap('sonda-' + rot); console.log('OVERLAY', rot, (await pop.innerText().catch(() => '')).replace(/\s+/g, ' | ').slice(0, 300)); }
  await pop.locator('ion-item, ion-radio, ion-checkbox').first().click(); await page.waitForTimeout(500);
  if (await pop.isVisible().catch(() => false)) await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
}

const out = [];
for (const par of pares) {
  const [os, ref] = par.split(':');
  await page.goto(`${URLS.app}/ordens-servico/consultar`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
  await page.getByText(os).first().click(); await page.waitForTimeout(3000);
  await page.locator('ion-content ion-button').filter({ hasText: 'Continuar Planejamento' }).first().click({ force: true }); await page.waitForTimeout(4000);
  const modal = page.locator('ion-modal').last();
  await snap(`${ref}-form`);
  for (const r of ['EPI', 'Turno', 'Hospedagem', 'Mobilização']) await escolher(modal, r);
  if (sonda) break;
  const txt = modal.locator('input[placeholder*="desenho isom" i]'); if (await txt.count()) await txt.fill(`ISO-${ref}`);
  const wps = modal.locator('input[placeholder*="WPS" i]'); if (await wps.count()) await wps.fill(`WPS-QA-${ref}`);
  await snap(`${ref}-preenchido`);
  await modal.locator('ion-button').filter({ hasText: /continuar planejamento|salvar/i }).last().click(); await page.waitForTimeout(5000);
  const d = await snap(`${ref}-salvo`);
  const t = (await page.locator('ion-content').last().innerText()).replace(/\s+/g, ' ');
  const i = t.indexOf(os);
  out.push({ os, ref, trecho: t.slice(i, i + 220), erros: d.erros });
  console.log('PLANO', os, ref, t.slice(i, i + 220));
}
fs.writeFileSync(`${dir}/resultado.json`, JSON.stringify(out, null, 1));
await fim();
