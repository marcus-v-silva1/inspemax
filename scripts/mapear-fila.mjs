// Prestadora abre a Fila de OS e a primeira solicitação (só leitura). Uso: node scripts/mapear-fila.mjs <n>
import { abrir, URLS } from './lib.mjs';
import { loginApp, resumo } from './lib-app.mjs';
const n = process.argv[2];
const { page, snap, fim } = await abrir(`evidencias/mapeamento/fila-p${n}`);
await loginApp(page, snap, n);
await page.goto(`${URLS.app}/solicitacoes-os`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
await resumo(page, snap, 'fila');
await page.getByText('SOL-2026-0001').first().click(); await page.waitForTimeout(4000);
await resumo(page, snap, 'solicitacao-0001');
await fim();
