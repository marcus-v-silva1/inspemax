// Lacunas do app (Prestadora 2): Nova Ordem com término antes do início e prazo no passado; Nova Inspeção com etapa vazia.
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
const { page, snap, fim } = await abrir('evidencias/gaps/nova-ordem-datas-p2');
await loginApp(page, snap, 2);
let criada = null;
page.on('response', async r => { if (r.request().method() === 'POST' && /\/api\/ServiceOrder$/.test(r.url())) criada = { status: r.status(), body: (await r.text().catch(() => '')).slice(0, 300) }; });
await page.goto(`${URLS.app}/ordens-servico/consultar`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
await page.locator('ion-button').filter({ hasText: /Nova Ordem/i }).first().click(); await page.waitForTimeout(4000);
const m = page.locator('ion-modal').last();
async function sel(rot, re) {
  const s = m.locator('app-select').filter({ has: page.locator('h3', { hasText: rot }) }).locator('ion-select').first();
  if (!(await s.count())) return;
  await s.click(); await page.waitForTimeout(800);
  const it = page.locator('ion-popover').last().locator('ion-item'); const tx = await it.allInnerTexts();
  if (!tx.length) { await page.keyboard.press('Escape'); return; }
  await it.nth(Math.max(0, tx.findIndex(x => re.test(x)))).click(); await page.waitForTimeout(500);
  if (await page.locator('ion-popover').last().isVisible().catch(() => false)) await page.keyboard.press('Escape');
}
await sel('Cliente', /Avulso/); await page.waitForTimeout(1500); await sel('Endereço', /./);
await m.locator('input[placeholder*="Nome do projeto" i]').fill('[QA Runbox] teste de datas inválidas (não executar)');
for (const [r, re] of [['Idioma', /Português/], ['Sistema de unidades', /métrico/i], ['EPI', /./], ['Tipo', /Inspeção/], ['Turno', /Diurno/], ['Hospedagem', /./], ['Mobilização', /./], ['Prioridade', /Normal/], ['Responsável', /Testador/]]) await sel(r, re);
const datas = m.locator('input[type=date]');
// prazo no passado, término antes do início
const dv = ['2026-01-05', '2026-11-25', '2026-11-20'];
for (let i = 0; i < Math.min(3, await datas.count()); i++) await datas.nth(i).fill(dv[i]);
await snap('preenchido-datas-invalidas');
await m.locator('ion-button').filter({ hasText: /Criar Ordem/i }).last().click(); await page.waitForTimeout(5000);
const d = await snap('resultado');
const erros = await m.locator('ion-note[color=danger], .error, [class*=error], ion-text[color=danger]').evaluateAll(es => es.filter(e => e.offsetParent && e.innerText.trim().length > 2).map(e => e.innerText.trim().slice(0, 100))).catch(() => []);
console.log('NOVA ORDEM (prazo 05/01/2026, início 25/11, término 20/11):', criada ? `CRIADA ${criada.status} ${criada.body.slice(0, 160)}` : 'NÃO CRIADA', '| mensagens:', JSON.stringify(erros.filter(e => !/^\w[\w /]*\*?$/.test(e)).slice(0, 5)));
// Nova Inspeção: avançar com a etapa 1 vazia
await page.goto(`${URLS.app}/ordens-servico/consultar`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
await page.getByText('OS-2026-0005').first().click(); await page.waitForTimeout(3000);
await page.locator('ion-content ion-button').filter({ hasText: /Nova Inspeção/ }).first().click({ force: true }); await page.waitForTimeout(3000);
const mi = page.locator('ion-modal').last();
const prox = mi.locator('ion-button').filter({ hasText: /^\s*Próximo\s*$/ }).last();
const dis = await prox.evaluate(e => e.disabled || e.classList.contains('button-disabled')).catch(() => '?');
await prox.click({ force: true }).catch(() => {}); await page.waitForTimeout(1500);
await snap('nova-inspecao-etapa1-vazia');
console.log('NOVA INSPEÇÃO etapa 1 vazia → Próximo desabilitado?', dis, '|', (await mi.innerText()).replace(/\s+/g, ' ').match(/(obrigat[^.]*|selecione[^.]*|preencha[^.]*)/gi)?.slice(0, 4));
await mi.locator('ion-button').filter({ hasText: /Cancelar/ }).last().click().catch(() => {});
await fim();
