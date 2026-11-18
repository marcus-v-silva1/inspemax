// Mapeia as 4 etapas do formulário "Solicitar OS" sem enviar (para no Review).
// Uso: node scripts/mapear-solicitacao.mjs <n>
import { abrir, URLS } from './lib.mjs';
import { loginPortal, escolherPrestadora } from './lib-portal.mjs';
const n = process.argv[2];
const { page, snap, fim } = await abrir(`evidencias/mapeamento/solicitacao-c${n}`);
await loginPortal(page, snap, n);
await escolherPrestadora(page, snap, 'QA Runbox Prestadora Um Ltda');
await page.goto(`${URLS.portal}/solicitar-os`, { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
const main = page.locator('main');
const dump = async (nome) => {
  const d = await snap(nome);
  const campos = await main.locator('input, select, textarea').evaluateAll(es => es.map(e => ({
    tag: e.tagName, type: e.type, name: e.name || e.getAttribute('formcontrolname'),
    lab: (e.labels?.[0]?.innerText || e.closest('label, .field, .form-group')?.innerText || '').trim().split('\n')[0].slice(0, 60),
    opts: e.tagName === 'SELECT' ? [...e.options].map(o => o.text).slice(0, 12) : undefined })));
  console.log(`== ${nome}\nTEXTO: ${(await main.innerText()).replace(/\s+/g, ' ').slice(0, 1000)}\nCAMPOS: ${JSON.stringify(campos)}\nERROS: ${JSON.stringify(d.erros)}`);
};
const proximo = async () => {
  const b = main.getByRole('button', { name: /next|próximo|siguiente/i }).first();
  if (await b.isDisabled()) return console.log('NEXT DESABILITADO');
  await b.click();
};
await proximo(); await page.waitForTimeout(800); await dump('etapa1-vazia');
// etapa 1 com dados válidos
await main.locator('select[name=unitId], [formcontrolname=unitId]').first().selectOption({ index: 1 });
const t = await main.locator('input[type=text], textarea').all();
const vals = ['TAG-QA-001', 'Vaso de pressão V-101', 'Área de testes QA', 'Mapeamento do formulário (QA, não processar)'];
for (const [i, el] of t.entries()) await el.fill(vals[i] ?? 'QA').catch(() => {});
await main.locator('input[type=date]').fill('2026-12-15');
await dump('etapa1-preenchida');
await proximo(); await page.waitForTimeout(1500); await dump('etapa2');
await proximo(); await page.waitForTimeout(800); await dump('etapa2-proximo-vazio');
await fim();
