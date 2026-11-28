// Baixa o PDF da Ordem de Serviço (menu ⋮ → Imprimir / PDF) de cada OS da prestadora e salva o texto da tela da OS para comparar.
// Uso: node scripts/baixar-pdf-os.mjs <n> <OS-2026-xxxx:OS-yy> [...]
import fs from 'node:fs';
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
const [n, ...pares] = process.argv.slice(2);
const dir = `evidencias/pdf/os-p${n}`;
const { page, snap, fim } = await abrir(dir);
await loginApp(page, snap, n);
const out = [];
for (const par of pares) {
  const [os, ref] = par.split(':');
  await page.goto(`${URLS.app}/ordens-servico/consultar`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
  await page.getByText(os).first().click(); await page.waitForTimeout(4000);
  const tela = await snap(`${ref}-tela`);
  await page.locator('[aria-label="Ações"]:visible').last().click(); await page.waitForTimeout(1500);
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }).catch(() => null), page.getByText('Imprimir / PDF', { exact: true }).last().click()]);
  const f = dl ? `${dir}/${ref}-${dl.suggestedFilename()}` : null;
  if (dl) await dl.saveAs(f);
  console.log(ref, os, f ? `PDF ${f} (nome sugerido: ${dl.suggestedFilename()})` : 'SEM PDF');
  out.push({ ref, os, pdf: f, nomeSugerido: dl?.suggestedFilename(), tela: tela?.texto?.slice(0, 6000) });
  await page.keyboard.press('Escape');
}
fs.writeFileSync(`${dir}/resultado.json`, JSON.stringify(out, null, 1));
await fim();
