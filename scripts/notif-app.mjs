// App web: abre o sino de notificações da prestadora, rola a lista inteira (prints por parte) e salva o texto.
// Uso: node scripts/notif-app.mjs <n>
import { abrir } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
import fs from 'node:fs';
const n = process.argv[2];
const dir = `evidencias/notificacoes/app-p${n}`;
const { page, snap, fim } = await abrir(dir);
await loginApp(page, snap, n);
const sino = page.locator('ion-icon[name*=notification], ion-icon[name*=bell]').first();
console.log('SINO encontrado:', await sino.count(), '| badge:', (await page.locator('ion-badge, .badge').first().innerText().catch(() => '?')).trim());
await sino.evaluate(e => (e.closest('ion-button, button, a, [role=button]') || e).click());
await page.waitForTimeout(3000);
console.log('URL', page.url());
const c = page.locator('ion-content').last();
const altura = await c.evaluate(async e => (await e.getScrollElement?.())?.scrollHeight || e.scrollHeight);
for (let y = 0, k = 1; y < altura && k <= 8; y += 650, k++) {
  await c.evaluate((e, y) => e.scrollToPoint?.(0, y), y).catch(() => {});
  await page.waitForTimeout(600); await snap(`lista-${k}`);
}
let bruto = await c.innerText();
// demais páginas da lista
for (let pg = 2; pg <= 5; pg++) {
  const b = c.locator('button, ion-button, a, li').filter({ hasText: new RegExp(`^\\s*${pg}\\s*$`) }).last();
  if (!(await b.count())) break;
  await b.dispatchEvent('click'); await page.waitForTimeout(2500); await c.evaluate(e => e.scrollToBottom?.()).catch(() => {}); await page.waitForTimeout(500); await snap(`pagina-${pg}`);
  bruto += '\n' + await c.innerText();
}
fs.writeFileSync(`${dir}/notificacoes.txt`, bruto);
// um item por linha: título · texto · data
const linhas = bruto.split('\n').map(s => s.trim()).filter(Boolean);
const itens = [];
for (let i = 0; i < linhas.length; i++) if (/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/.test(linhas[i])) itens.push(`${linhas[i]} | ${linhas[i - 1]} | ${linhas[i + 1] || ''}`);
console.log(`ITENS (${itens.length}):\n` + itens.join('\n'));
await fim();
