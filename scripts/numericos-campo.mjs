// App de campo: campos numéricos da etapa 4 (UT · OS-14) com valores inválidos. Nada é sincronizado (aparelho descartável).
// Uso: node scripts/numericos-campo.mjs
import { abrir, URLS } from './lib.mjs';
import { env } from './lib-portal.mjs';
import fs from 'node:fs';
const ID = 'dc42def0-df3d-4cea-b7cf-e4f84a311b82'; // INS-2026-0005-1 · P1 · OS-14 (UT)
const dir = 'evidencias/numericos-campo';
const { page, snap, fim } = await abrir(dir, { mobile: true }); // aparelho novo (vincula); a sincronização de envio não é disparada
page.setDefaultNavigationTimeout(120000); page.setDefaultTimeout(60000); // field-dev lento em 18/11 (~36 s para carregar)
const pg = () => page.locator('ion-router-outlet .ion-page:not(.ion-page-hidden)').last();
await page.goto(`${URLS.field}/login`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(4000);
if (page.url().includes('/login')) {
await page.locator('input[type=email]').fill('marvmms+inspemax-p1@gmail.com');
await page.locator('input[type=password]').fill(env().P1_SENHA);
await page.getByRole('button', { name: /entrar/i }).last().click(); await page.waitForTimeout(7000); }
const v = page.getByText(/vincular este dispositivo/i);
if (await v.count()) { await v.click(); await page.waitForTimeout(6000); }
if (page.url().includes('/terms')) { for (const cb of await page.locator('ion-checkbox').all()) await cb.click(); await page.getByText('Aceitar e continuar').click(); await page.waitForTimeout(6000); }
await page.goto(`${URLS.field}/tabs/inspections`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(6000);
await pg().getByText('INS-2026-0005-1').first().dispatchEvent('click'); await page.waitForTimeout(5000);
console.log('INSPEÇÃO ABERTA:', page.url(), (await pg().innerText()).replace(/\s+/g, ' ').slice(0, 120));
if (page.url().includes('/login')) { console.log('SEM SESSÃO NO CAMPO (aparelho não vinculado)'); await fim(); process.exit(0); }
for (let i = 0; i < 3; i++) { await pg().locator('ion-button').filter({ hasText: /^\s*Continuar/i }).last().click(); await page.waitForTimeout(2000); }
await snap('etapa4');
const VALORES = ['-5', 'abc', '1e9', '12,7', '99999999999', '0'];
const campos = await pg().locator('ion-content input').evaluateAll(es => es.map((e, i) => ({ i, tipo: e.type, rot: (e.closest('ion-item, label, .field, div')?.innerText || '').split('\n')[0].trim().slice(0, 45) }))
  .filter(c => c.tipo === 'number' || /\(mm\)|°c|\(%\)|mhz|db|ângulo|diâmetro|espessura|temperatura/i.test(c.rot)));
console.log('CAMPOS NUMÉRICOS:', JSON.stringify(campos.map(c => `${c.rot} [${c.tipo}]`)));
const res = [];
for (const c of campos) {
  const el = pg().locator('ion-content input').nth(c.i);
  const linha = { campo: c.rot, tipo: c.tipo };
  for (const val of VALORES) {
    await el.fill('').catch(() => {}); await el.pressSequentially(val, { delay: 10 }).catch(() => {}); await el.blur().catch(() => {});
    await page.waitForTimeout(300);
    const r = await el.evaluate(e => ({ v: e.value, ok: e.checkValidity(), msg: e.validationMessage, min: e.min, max: e.max }));
    const erro = await el.evaluate(e => (e.closest('ion-item, .field, div')?.querySelector('ion-note, .error, [class*=error], ion-text')?.innerText || '').trim()).catch(() => '');
    linha[val] = `"${r.v}"${r.ok ? '' : ' inválido'}${erro ? ' · ' + erro : ''}`;
    linha.minmax = `${r.min || '—'}..${r.max || '—'}`;
  }
  res.push(linha);
  console.log(`${c.rot}: ` + VALORES.map(x => `${x} → ${linha[x]}`).join(' | ') + ` | min..max ${linha.minmax}`);
}
await snap('etapa4-valores-invalidos');
// a revisão (etapa 8) aceita seguir com valores negativos?
for (const c of campos) await pg().locator('ion-content input').nth(c.i).fill('-5').catch(() => {});
for (let i = 0; i < 4; i++) { await pg().locator('ion-button').filter({ hasText: /^\s*Continuar/i }).last().click(); await page.waitForTimeout(1800); }
await snap('revisao-com-negativos');
const rev = (await pg().innerText()).replace(/\s+/g, ' ');
console.log('REVISÃO COM -5:', rev.slice(rev.indexOf('Revisar'), rev.indexOf('Revisar') + 400), '| botão salvar habilitado?', !(await pg().locator('ion-button').filter({ hasText: /Salvar relatório na fila/i }).evaluate(e => e.disabled).catch(() => true)));
fs.writeFileSync(`${dir}/resultado.json`, JSON.stringify(res, null, 1));
await fim();
