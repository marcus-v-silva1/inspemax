// App de campo: abre a inspeção pela URL e percorre as etapas do relatório listando campos (sem preencher).
// Uso: node scripts/field-mapear-relatorio.mjs <n> <inspectionId> <nome>
import { abrir, URLS } from './lib.mjs';
import { env } from './lib-portal.mjs';
const [n, id, nome] = process.argv.slice(2);
const { page, snap, fim } = await abrir(`evidencias/field/relatorio-mapa-${nome}`, { mobile: true, state: `.auth/field-p${n}.json` });
await page.goto(`${URLS.field}/tabs/home`, { waitUntil: 'networkidle' }); await page.waitForTimeout(4000);
if (page.url().includes('/login')) {
  await page.locator('input[type=email]').fill(`marvmms+inspemax-p${n}@gmail.com`);
  await page.locator('input[type=password]').fill(env()[`P${n}_SENHA`]);
  await page.getByRole('button', { name: /entrar/i }).last().click(); await page.waitForTimeout(7000);
}
await page.goto(`${URLS.field}/tabs/inspections/${id}`, { waitUntil: 'networkidle' }); await page.waitForTimeout(5000);
const vis = () => page.locator('ion-router-outlet .ion-page:not(.ion-page-hidden) ion-content').last();
for (let i = 1; i <= 9; i++) {
  const c = vis();
  await snap(`etapa-${i}`);
  const t = (await c.innerText()).replace(/\s+/g, ' ');
  const campos = await c.locator('ion-input, ion-textarea, ion-select, ion-checkbox, ion-toggle, ion-radio-group, input[type=file], ion-datetime-button, ion-segment').evaluateAll(es =>
    es.map(e => (e.getAttribute('label') || e.closest('ion-item')?.querySelector('ion-label')?.innerText || e.getAttribute('placeholder') || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 40)));
  const botoes = await page.locator('ion-router-outlet .ion-page:not(.ion-page-hidden)').last().locator('ion-button').allInnerTexts();
  const k = t.indexOf('ETAPA');
  console.log(`== ETAPA ${i}: ${t.slice(Math.max(0, k), Math.max(0, k) + 900)}\nCAMPOS: ${JSON.stringify(campos)}\nBOTOES: ${JSON.stringify([...new Set(botoes.map(b => b.trim()).filter(Boolean))])}`);
  const prox = page.locator('ion-router-outlet .ion-page:not(.ion-page-hidden)').last().locator('ion-button').filter({ hasText: /^\s*(Próxim|Avançar|Continuar)/i }).last();
  if (!(await prox.count())) break;
  await prox.click(); await page.waitForTimeout(2500);
}
await fim();
