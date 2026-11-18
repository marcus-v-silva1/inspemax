// Mapeia "Nova Ordem" e "Continuar planejamento" (só leitura). Uso: node scripts/mapear-ordens.mjs <n>
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
const n = process.argv[2];
const { page, snap, fim } = await abrir(`evidencias/mapeamento/ordens-p${n}`);
await loginApp(page, snap, n);
const area = () => page.locator('ion-content').last();
const dump = async (nome) => {
  await snap(nome);
  const campos = await area().locator('input, select, textarea, ion-select, ion-input, ion-textarea').evaluateAll(es => es.map(e => {
    const lab = e.getAttribute('label') || e.labels?.[0]?.innerText || e.closest('ion-item, .form-group, .field, label, div')?.querySelector('label, ion-label')?.innerText || e.getAttribute('placeholder') || '';
    return [e.tagName, e.type || '', lab.trim().split('\n')[0].slice(0, 50)]; }).filter(x => !(x[0] === 'INPUT' && x[1] === 'hidden')));
  console.log(`== ${nome} ${page.url()}\nTEXTO: ${(await area().innerText()).replace(/\s+/g, ' ').slice(0, 1600)}\nCAMPOS: ${JSON.stringify(campos).slice(0, 2500)}`);
};
await page.goto(`${URLS.app}/ordens-servico/consultar`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
await page.getByText('OS-2026-0001').first().click(); await page.waitForTimeout(3000);
await dump('os-0001-detalhe');
await page.getByText(/Continuar plan/).first().click().catch(e => console.log('sem continuar', e.message.split('\n')[0])); await page.waitForTimeout(4000);
await dump('os-0001-planejamento');
await page.goto(`${URLS.app}/ordens-servico/consultar`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
await page.getByText('Nova Ordem').first().click(); await page.waitForTimeout(4000);
await dump('nova-ordem');
await fim();
