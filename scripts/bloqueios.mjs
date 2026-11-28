// Lê o /lifecycle oficial (OS e inspeção) de cada OS da prestadora. Somente leitura.
// Uso: node scripts/bloqueios.mjs <n> <OS-2026-xxxx:OS-yy> [...]
import fs from 'node:fs';
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
const [n, ...pares] = process.argv.slice(2);
const dir = `evidencias/reteste-bug15/bloqueios-p${n}`;
const { page, snap, fim } = await abrir(dir);
let vistos = [];
page.on('response', async r => { if (/\/lifecycle$/.test(r.url()) && r.request().method() === 'GET') { const j = await r.json().catch(() => null); if (j) vistos.push(j); } });
await loginApp(page, snap, n);
const out = [];
for (const par of pares) {
  const [os, ref] = par.split(':');
  vistos = [];
  await page.goto(`${URLS.app}/ordens-servico/consultar`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
  await page.getByText(os).first().click(); await page.waitForTimeout(3000);
  await page.locator('[data-testid^="provider-inspection-report-"]').first().dispatchEvent('click'); await page.waitForTimeout(5000);
  await snap(`${ref}`);
  const ins = vistos.filter(v => v.entity === 'INSPECTION').at(-1), o = vistos.filter(v => v.entity !== 'INSPECTION').at(-1);
  const r = { ref, os, osStatus: o?.status, osBloqueios: o?.blockers?.map(b => b.code + ':' + (b.field || b.labelKey)), inspecao: ins?.status,
    completude: ins ? `${ins.completeness.completed}/${ins.completeness.required}` : null, bloqueios: ins?.blockers?.map(b => b.field || b.code), acoes: ins?.allowedActions?.map(a => a.code) };
  console.log(JSON.stringify(r)); out.push(r);
  await page.keyboard.press('Escape');
}
fs.writeFileSync(`${dir}/resultado.json`, JSON.stringify(out, null, 1));
await fim();
