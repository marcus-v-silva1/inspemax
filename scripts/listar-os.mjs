// Lista as OS da prestadora vistas na tela (número + projeto). Uso: node scripts/listar-os.mjs <n>
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
const n = process.argv[2] || '1';
const { page, snap, fim } = await abrir(`evidencias/os/lista-p${n}`);
await loginApp(page, snap, n);
await page.goto(`${URLS.app}/ordens-servico/consultar`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(7000);
const t = (await page.locator('ion-content').last().innerText()).replace(/\s+/g, ' ');
console.log([...t.matchAll(/(OS-2026-\d{4})|\[QA Runbox\] OS-\d+[^·]{0,30}/g)].map(x => x[0]).join('\n'));
await snap('lista'); await fim();
