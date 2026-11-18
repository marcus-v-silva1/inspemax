// Prestadora abre SOL-2026-0001 e lista as ações do menu ⋮ (sem executar). Uso: node scripts/mapear-acoes.mjs <n>
import { abrir, URLS } from './lib.mjs';
import { loginApp, resumo } from './lib-app.mjs';
const n = process.argv[2];
const { page, snap, fim } = await abrir(`evidencias/mapeamento/acoes-p${n}`);
await loginApp(page, snap, n);
await page.goto(`${URLS.app}/solicitacoes-os`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
await page.getByText('SOL-2026-0001').first().click(); await page.waitForTimeout(4000);
await page.getByText('⋮').last().click(); await page.waitForTimeout(1500);
const d = await snap('menu-acoes');
const itens = await page.locator('ion-popover, [role=menu], .dropdown-menu, ion-action-sheet, .menu').last().innerText().catch(() => '');
console.log('MENU:', itens.replace(/\s+/g, ' | '));
await fim();
