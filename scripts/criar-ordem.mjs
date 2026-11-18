// Prestadora abre OS direto (cliente não cadastrado) pelo "Nova Ordem", testando salvar vazio antes.
// Uso: node scripts/criar-ordem.mjs <n> <OS-yy> <UT|MT|RT>
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
const [n, ref, tec] = process.argv.slice(2);
const { page, snap, fim } = await abrir(`evidencias/os/${ref}-nova-ordem-p${n}`);
await loginApp(page, snap, n);
await page.goto(`${URLS.app}/ordens-servico/consultar`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
await page.locator('ion-button').filter({ hasText: /Nova Ordem/i }).first().click(); await page.waitForTimeout(4000);
const m = page.locator('ion-modal').last();
const salvar = m.locator('ion-button').filter({ hasText: /salvar|criar|cadastrar/i }).last();
console.log('BOTAO SALVAR:', (await salvar.innerText().catch(() => '?')).trim());
await salvar.click().catch(() => {}); await page.waitForTimeout(1500);
await snap('salvar-vazio');
console.log('VAZIO:', (await m.innerText()).replace(/\s+/g, ' ').match(/(obrigat[^.]*\.|preencha[^.]*\.)/gi)?.slice(0, 5));
async function sel(rot, re) {
  const s = m.locator('app-select').filter({ has: page.locator('h3', { hasText: rot }) }).locator('ion-select').first();
  if (!(await s.count())) return console.log('sem select', rot);
  await s.click(); await page.waitForTimeout(800);
  const it = page.locator('ion-popover').last().locator('ion-item');
  const tx = await it.allInnerTexts(); const i = Math.max(0, tx.findIndex(x => re.test(x)));
  if (!tx.length) { console.log('select vazio', rot); await page.keyboard.press('Escape'); return; }
  await it.nth(i).click(); await page.waitForTimeout(500);
  if (await page.locator('ion-popover').last().isVisible().catch(() => false)) await page.keyboard.press('Escape');
}
async function txt(ph, v) { const i = m.locator(`input[placeholder*="${ph}" i], textarea[placeholder*="${ph}" i]`).first(); if (await i.count()) await i.fill(v); else console.log('sem campo', ph); }
await sel('Cliente', /Avulso/);
await page.waitForTimeout(1500);
await sel('Endereço', /./);
await txt('Nome do projeto', `[QA Runbox] ${ref} · ${tec} · cliente não cadastrado`);
await sel('Idioma', /Português/); await sel('Sistema de unidades', /Métrico|métrico/);
await sel('EPI', /./); await sel('Tipo', /Inspeção|Verificação/);
await sel('Turno', /Diurno/); await sel('Hospedagem', /./); await sel('Mobilização', /./);
await sel('Prioridade', /Normal/); await sel('Responsável', /Testador/); await sel('Inspetor', /Testador/);
const datas = m.locator('input[type=date]');
const dv = ['2026-12-15', '2026-11-19', '2026-11-19'];
for (let i = 0; i < Math.min(3, await datas.count()); i++) await datas.nth(i).fill(dv[i]);
await txt('TAG do equipamento', `TAG-${ref}`); await txt('componente', `Tubulação ${ref}`);
await txt('desenho isométrico', `ISO-${ref}`); await txt('WPS', `WPS-QA-${ref}`);
await txt('Descreva os detalhes', `[QA Runbox] ${ref} · ${tec} aberta pela Prestadora ${n} para cliente não cadastrado.`);
await snap('preenchido');
await salvar.click(); await page.waitForTimeout(5000);
// mensagens de erro visíveis em qualquer parte do modal
console.log('ERROS NO FORM:', JSON.stringify(await m.locator('ion-note[color=danger], .error, .invalid-feedback, [class*=error], ion-text[color=danger], .ng-invalid.ng-touched h3').evaluateAll(es =>
  es.filter(e => e.offsetParent && e.innerText.trim() && e.innerText.trim() !== '*').map(e => e.innerText.trim().slice(0, 80)))));
console.log('INVALIDOS:', JSON.stringify(await m.locator('app-select.ng-invalid, ion-input.ng-invalid, .ng-invalid[formcontrolname]').evaluateAll(es => es.map(e => e.getAttribute('formcontrolname') || e.tagName))));
await m.locator('ion-content').evaluate(e => e.scrollToTop ? e.scrollToTop() : 0).catch(() => {}); await page.waitForTimeout(800);
const d = await snap('resultado');
const t = (await page.locator('ion-content').last().innerText()).replace(/\s+/g, ' ');
console.log('RESULTADO:', t.slice(0, 600));
await fim();
