// Troca o idioma do usuário no app web (seletor do cabeçalho). Uso: node scripts/idioma-app.mjs <n> <pt|en|es>
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
const [n, lang] = process.argv.slice(2);
const NOMES = { pt: /Português/, en: /English/, es: /Español/ };
const { page, snap, fim } = await abrir(`evidencias/i18n/idioma-app-p${n}-${lang}`);
const reqs = []; page.on('request', r => { if (r.method() !== 'GET' && /api-dev/.test(r.url())) reqs.push(`${r.method()} ${r.url().replace(/.*inspemax\.com/, '')} ${(r.postData() || '').slice(0, 80)}`); });
await loginApp(page, snap, n);
await page.locator('[data-testid=provider-language-switcher]').click(); await page.waitForTimeout(1000);
await page.locator('ion-popover').last().getByText(NOMES[lang]).first().click(); await page.waitForTimeout(3000);
await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
await snap('apos-recarregar');
console.log(`idioma ${lang}: chamadas ${JSON.stringify(reqs.filter(r => !/login/i.test(r)))} · menu após recarregar: ${(await page.locator('ion-menu, ion-split-pane').first().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 90)}`);
await fim();
