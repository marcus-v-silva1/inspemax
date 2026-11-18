// App de campo: preenche o relatório da inspeção (8 etapas), anexa fotos de teste, salva na fila e sincroniza.
// --offline: perde a conexão no meio (etapa 4), recarrega o app sem sinal, salva na fila e só sincroniza ao voltar.
// Uso: node scripts/field-relatorio.mjs <n> <inspectionId> <OS-xx> [--offline]
import { abrir, URLS } from './lib.mjs';
import { env } from './lib-portal.mjs';
import fs from 'node:fs';
const [n, id, ref, flag] = process.argv.slice(2);
const offline = flag === '--offline';
const dir = `evidencias/field/relatorio-${ref}${offline ? '-offline' : ''}`;
const { page, ctx, snap, fim } = await abrir(dir, { mobile: true, state: `.auth/field-p${n}.json` });

// fotos de teste geradas localmente (nenhum dado real)
fs.mkdirSync('evidencias/fotos-teste', { recursive: true });
const fotos = [];
for (const [i, cor] of ['#c0392b', '#2471a3', '#1e8449'].entries()) {
  const f = `evidencias/fotos-teste/${ref}-foto${i + 1}.png`;
  if (!fs.existsSync(f)) {
    const p = await ctx.newPage();
    await p.setContent(`<div style="width:640px;height:480px;background:${cor};color:#fff;font:bold 40px sans-serif;display:flex;align-items:center;justify-content:center">QA Runbox · ${ref} · foto ${i + 1}</div>`);
    await p.locator('div').screenshot({ path: f }); await p.close();
  }
  fotos.push(f);
}

await page.goto(`${URLS.field}/tabs/home`, { waitUntil: 'networkidle' }); await page.waitForTimeout(4000);
if (page.url().includes('/login')) {
  await page.locator('input[type=email]').fill(`marvmms+inspemax-p${n}@gmail.com`);
  await page.locator('input[type=password]').fill(env()[`P${n}_SENHA`]);
  await page.getByRole('button', { name: /entrar/i }).last().click(); await page.waitForTimeout(7000);
}
await page.goto(`${URLS.field}/tabs/inspections/${id}`, { waitUntil: 'networkidle' }); await page.waitForTimeout(5000);
const pg = () => page.locator('ion-router-outlet .ion-page:not(.ion-page-hidden)').last();
const continuar = async () => { await pg().locator('ion-button').filter({ hasText: /^\s*Continuar/i }).last().click(); await page.waitForTimeout(2500); };
const log = [];

// preenche campos vazios visíveis da etapa atual
async function preencherEtapa(et) {
  const c = pg().locator('ion-content');
  for (const s of await c.locator('select').all()) {
    if (!(await s.isVisible())) continue;
    if ((await s.inputValue()) === '') await s.selectOption({ index: 1 }).catch(() => {});
  }
  for (const inp of await c.locator('input:not([type=file]):not([type=checkbox]):not([type=radio]):not([type=hidden]), textarea').all()) {
    if (!(await inp.isVisible()) || (await inp.inputValue()) !== '') continue;
    const t = await inp.getAttribute('type');
    const lab = (await inp.evaluate(e => (e.closest('label, ion-item, .field, div')?.innerText || '').split('\n')[0])).toLowerCase();
    const v = t === 'number' || /\(mm\)|°c|\(%\)|quantidade|número de|db|mhz|ângulo/.test(lab) ? (/temperatura/.test(lab) ? '25' : '12.7')
      : t === 'date' ? '2026-11-18' : t === 'time' ? '09:00' : `QA ${ref} ${et}`;
    await inp.fill(v).catch(() => {});
  }
  for (const s of await c.locator('ion-select').all()) {
    if (!(await s.isVisible()) || (await s.evaluate(e => e.value != null && e.value !== ''))) continue;
    await s.click().catch(() => {}); await page.waitForTimeout(700);
    const o = page.locator('ion-popover, ion-alert, ion-action-sheet').last().locator('ion-item, .alert-radio-button, .action-sheet-button').first();
    if (await o.count()) await o.click().catch(() => {});
    const ok = page.locator('ion-alert button').filter({ hasText: /^ok$/i }); if (await ok.count()) await ok.click();
    await page.waitForTimeout(400);
  }
}

for (let et = 1; et <= 8; et++) {
  const t = (await pg().innerText()).replace(/\s+/g, ' ');
  if (et === 1 || et === 6) {
    const up = pg().locator('input[type=file]').first();
    if (await up.count()) { await up.setInputFiles(et === 1 ? [fotos[0]] : [fotos[1], fotos[2]]); await page.waitForTimeout(3000); }
    if (et === 6) { const cat = pg().locator('select').first(); if (await cat.count()) await cat.selectOption({ index: 1 }).catch(() => {}); }
  }
  if (et === 3) log.push({ et, equipamento: t.includes('Nenhum') || !(await pg().locator('ion-radio, ion-checkbox, select').count()) ? 'sem equipamento para selecionar' : 'ok' });
  if (et === 4 && offline) {
    await preencherEtapa(et); await snap(`etapa-4-antes-offline`);
    await ctx.setOffline(true); console.log('OFFLINE ligado na etapa 4');
    await page.reload().catch(() => {}); await page.waitForTimeout(5000);
    await snap('recarregado-sem-sinal');
    const t2 = (await pg().innerText().catch(() => '')).replace(/\s+/g, ' ');
    log.push({ et, recarregadoSemSinal: t2.slice(0, 300) });
    console.log('APOS RELOAD OFFLINE:', t2.slice(0, 400));
    // volta até a etapa 4 e confere se o que foi digitado antes da queda continua lá
    for (let k = 0; k < 3; k++) await continuar();
    const vals = await pg().locator('ion-content input:not([type=file]):not([type=hidden]), ion-content select').evaluateAll(es => es.filter(e => e.offsetParent).map(e => e.value));
    const vazios = vals.filter(v => v === '').length;
    await snap('etapa-4-depois-reload');
    log.push({ et, camposEtapa4: vals.length, vaziosAposReload: vazios });
    console.log(`ETAPA 4 APOS RELOAD: ${vals.length} campos, ${vazios} vazios`);
  }
  if (et === 5) { const add = pg().locator('ion-button').filter({ hasText: /Adicionar/i }).first(); if (await add.count()) { await add.click(); await page.waitForTimeout(1500); } }
  await preencherEtapa(et);
  await snap(`etapa-${et}`);
  if (et === 8) break;
  await continuar();
}
const textoRevisao = (await pg().innerText()).replace(/\s+/g, ' ');
console.log('REVISAO:', textoRevisao.slice(textoRevisao.indexOf('Revisar'), textoRevisao.indexOf('Revisar') + 500));
await pg().locator('ion-button').filter({ hasText: /Salvar relatório na fila/i }).click(); await page.waitForTimeout(4000);
await snap('salvo-na-fila');
console.log('APOS SALVAR:', (await pg().innerText()).replace(/\s+/g, ' ').slice(0, 500));
if (offline) {
  await page.goto(`${URLS.field}/tabs/sync`).catch(() => {}); await page.waitForTimeout(3000);
  await snap('fila-sem-sinal');
  console.log('FILA SEM SINAL:', (await pg().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 500));
  await ctx.setOffline(false); console.log('ONLINE de novo');
  await page.waitForTimeout(3000);
}
await page.goto(`${URLS.field}/tabs/sync`, { waitUntil: 'networkidle' }).catch(() => {}); await page.waitForTimeout(3000);
const sinc = pg().locator('ion-button').filter({ hasText: /Sincronizar agora/i }).first();
if (await sinc.count()) {
  await sinc.click(); await page.waitForTimeout(1500);
  await snap('confirmar-envio');
  await page.locator('ion-alert button').filter({ hasText: /confirmar/i }).click();
  await page.waitForTimeout(20000);
} else console.log('SEM BOTAO SINCRONIZAR');
await snap('sincronizado');
console.log('SYNC:', (await pg().innerText()).replace(/\s+/g, ' ').slice(0, 700));
fs.writeFileSync(`${dir}/resultado.json`, JSON.stringify(log, null, 1));
await fim();
