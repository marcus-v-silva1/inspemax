// Prestadora aceita solicitações (cria OS + inspeção em planejamento), com evidência.
// Uso: node scripts/aceitar.mjs <prestadora> <SOL-…:OS-xx> [<SOL-…:OS-xx> ...]
import { abrir, URLS } from './lib.mjs';
import { loginApp, resumo } from './lib-app.mjs';
import fs from 'node:fs';
const [n, ...pares] = process.argv.slice(2);
const dir = `evidencias/os/aceite-p${n}`;
const { page, snap, fim } = await abrir(dir);
await loginApp(page, snap, n);
const out = [];
for (const par of pares) {
  const [prot, os] = par.split(':');
  await page.goto(`${URLS.app}/solicitacoes-os`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
  await page.getByText(prot, { exact: true }).first().click(); await page.waitForTimeout(3500);
  await page.getByText('⋮').last().click(); await page.waitForTimeout(800);
  await page.getByText(/^\s*Aceitar\s*$/).last().click(); await page.waitForTimeout(2000);
  const dlg = page.locator('ion-modal, [role=dialog], .modal').last();
  const dts = dlg.locator('input[type=datetime-local]');
  await dts.nth(0).fill('2026-11-18T08:00'); await dts.nth(1).fill('2026-11-18T17:00'); await dts.nth(2).fill('2026-12-15T17:00');
  // idioma do relatório: português
  for (const s of await dlg.locator('select').all()) {
    const opts = await s.locator('option').allInnerTexts();
    const pt = opts.findIndex(o => /Português|Testador Prestadora/.test(o)); if (pt >= 0) await s.selectOption({ index: pt });
  }
  await dlg.locator('textarea').fill(`[QA Runbox] ${os} aceita pela Prestadora ${n}`);
  await snap(`${os}-dialogo`);
  await dlg.getByRole('button', { name: /^\s*Aceitar\s*$/ }).last().click(); await page.waitForTimeout(5000);
  const d = await snap(`${os}-apos-aceite`);
  const area = (await page.locator('ion-content').last().innerText().catch(() => d.texto)).replace(/\s+/g, ' ');
  const m = area.match(/OS[- ]?\d{4}[-\/]?\d*|OS-\d+/);
  out.push({ os, prot, erros: d.erros, trecho: area.slice(area.indexOf(prot), area.indexOf(prot) + 300) });
  console.log('ACEITE', os, prot, JSON.stringify(d.erros), '|', area.slice(Math.max(0, area.indexOf('Jornada')), area.indexOf('Jornada') + 250));
}
fs.writeFileSync(`${dir}/resultado.json`, JSON.stringify(out, null, 1));
await fim();
