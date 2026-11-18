// Portal: central de notificações do cliente em cada prestadora (prints + texto). Uso: node scripts/notif-portal.mjs <cliente: 1|2|1op> <prestadora 1|2> [<prestadora>]
import { abrir, URLS } from './lib.mjs';
import { loginPortal, escolherPrestadora } from './lib-portal.mjs';
import fs from 'node:fs';
const [c, ...ps] = process.argv.slice(2);
const PREST = { 1: 'QA Runbox Prestadora Um Ltda', 2: 'QA Runbox Prestadora Dois Ltda' };
const dir = `evidencias/notificacoes/portal-c${c}`;
const { page, snap, fim } = await abrir(dir);
await loginPortal(page, snap, c);
for (const [k, p] of ps.entries()) {
  if (k > 0) { await page.goto(`${URLS.portal}/selecionar-prestadora`, { waitUntil: 'networkidle' }).catch(() => {}); await page.waitForTimeout(2000); }
  await escolherPrestadora(page, snap, PREST[p]);
  await page.goto(`${URLS.portal}/notificacoes`, { waitUntil: 'networkidle' }); await page.waitForTimeout(2500);
  await snap(`prestadora${p}-notificacoes`);
  const t = await page.locator('main').innerText();
  fs.writeFileSync(`${dir}/prestadora${p}.txt`, t);
  const l = t.split('\n').map(s => s.trim()).filter(Boolean);
  const itens = []; for (let i = 0; i < l.length; i++) if (/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/.test(l[i])) itens.push(`${l[i]} | ${l[i - 2] || ''} | ${l[i - 1] || ''}`);
  console.log(`== Cliente ${c} · Prestadora ${p} · ${(t.match(/Total notifications \d+|Total de notificações \d+/) || [''])[0]} · ${itens.length} itens\n${itens.join('\n')}`);
}
await fim();
