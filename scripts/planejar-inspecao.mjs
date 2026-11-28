// Preenche o planejamento da inspeção no app (4 etapas). Uso: node scripts/planejar-inspecao.mjs <n> <OS-2026-xxxx:OS-yy:UT|MT> [...]
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
import fs from 'node:fs';
const [n, ...pares] = process.argv.slice(2);
const dir = `evidencias/os/plan-inspecao-p${n}${process.env.SUF || ''}`;
const { page, snap, fim } = await abrir(dir);
let ciclo = null; // último /lifecycle lido: bloqueios oficiais da API
page.on('response', async r => { if (/\/lifecycle$/.test(r.url()) && r.request().method() === 'GET') ciclo = await r.json().catch(() => null); });
await loginApp(page, snap, n);
const out = [];
async function escolher(m, rot, re) {
  const s = m.locator('app-select').filter({ has: page.locator('h3', { hasText: rot }) }).locator('ion-select').first();
  if (!(await s.count())) return console.log('sem select', rot);
  await s.click(); await page.waitForTimeout(800);
  const items = page.locator('ion-popover').last().locator('ion-item');
  const txt = await items.allInnerTexts();
  const i = Math.max(0, txt.findIndex(t => re.test(t)));
  await items.nth(i).click(); await page.waitForTimeout(500);
  if (await page.locator('ion-popover').last().isVisible().catch(() => false)) await page.keyboard.press('Escape');
}
const proximo = async (m, etapa) => {
  const b = m.locator('ion-button').filter({ hasText: /^\s*Próximo\s*$/ }).last();
  const dis = await b.evaluate(e => e.disabled || e.getAttribute('aria-disabled') === 'true' || e.classList.contains('button-disabled')).catch(() => true);
  if (dis) { console.log(`PRÓXIMO DESABILITADO na ${etapa}`); return false; }
  await b.click(); await page.waitForTimeout(1500); return true;
};
for (const par of pares) {
  const [os, ref, tec] = par.split(':');
  await page.goto(`${URLS.app}/ordens-servico/consultar`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
  await page.getByText(os).first().click(); await page.waitForTimeout(3000);
  const nova = !(await page.locator('[data-testid^="provider-inspection-report-"]').count());
  if (nova) await page.locator('ion-content ion-button').filter({ hasText: /Nova Inspeção/ }).first().click({ force: true });
  else await page.locator('[data-testid^="provider-inspection-report-"]').first().dispatchEvent('click');
  await page.waitForTimeout(4000);
  const m = page.locator('ion-modal').last();
  if (nova) { // OS aberta direto: escolher a técnica
    const op = m.getByText(new RegExp(`\\(${tec}\\)`)).first();
    if (await op.count()) await op.click(); else console.log(`TÉCNICA ${tec} NÃO DISPONÍVEL`);
    await page.waitForTimeout(800);
    await m.locator('input[placeholder*="omponente" i]').first().fill(`Tubulação ${ref}`).catch(() => {});
  }
  // etapa 1
  const data = m.locator('input[type=date], input[type=datetime-local]').first(); if (await data.count()) await data.fill('2026-11-18');
  await escolher(m, 'Tipo de Material', /Aço Carbono/);
  // o campo não tem formcontrolname no DOM; o placeholder "Ex: 12.7 mm" é o identificador estável
  const esp = m.locator('input[placeholder*="12.7"]:not([disabled])').first();
  if (await esp.count()) { await esp.fill('12.7'); console.log('ESPESSURA preenchida:', await esp.inputValue()); } else console.log('sem espessura');
  await snap(`${ref}-etapa1`);
  let r = { os, ref, tec };
  if (!(await proximo(m, 'etapa 1'))) { r.status = 'Parou na etapa 1'; out.push(r); continue; }
  await snap(`${ref}-etapa2-equipamento`);
  r.equipamento = (await m.innerText()).includes('Nenhum equipamento encontrado') ? 'nenhum disponível' : 'há equipamento';
  if (!(await proximo(m, 'etapa 2 (equipamento)'))) { r.status = 'Bloqueada: equipamento obrigatório e não há tipos de equipamento para cadastrar'; out.push(r); await m.locator('ion-button', { hasText: /Cancelar/ }).last().click().catch(() => {}); continue; }
  await escolher(m, 'Tipo de Teste', /Soldado/);
  await escolher(m, 'Escopo', /^Inspeção$/);
  await snap(`${ref}-etapa3`);
  if (!(await proximo(m, 'etapa 3'))) { r.status = 'Parou na etapa 3'; out.push(r); continue; }
  await escolher(m, 'Procedimento Normativo', /Não aplicável/);
  await escolher(m, 'Instruções de Trabalho', /Não aplicável/);
  await escolher(m, 'Norma de Fabricação', /Viii, DIV 1/i);
  await snap(`${ref}-etapa4`);
  await m.locator('ion-button').filter({ hasText: /Salvar|Concluir|Finalizar|Cadastrar/i }).last().click(); await page.waitForTimeout(4000);
  const d = await snap(`${ref}-salvo`);
  r.status = 'Salvo'; r.erros = d.erros;
  ciclo = null; await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(6000);
  await page.getByText(os).first().click().catch(() => {}); await page.waitForTimeout(5000);
  r.bloqueios = ciclo ? ciclo.blockers.map(b => b.field) : 'lifecycle não lido';
  r.acoes = ciclo ? ciclo.allowedActions.map(a => a.code) : null;
  console.log('APÓS SALVAR', ref, JSON.stringify(r));
  out.push(r);
}
console.log('RESULTADO', JSON.stringify(out));
fs.writeFileSync(`${dir}/resultado.json`, JSON.stringify(out, null, 1));
await fim();
