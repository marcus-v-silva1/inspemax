// App de campo (Prestadora 2): cria um RDO na OS-2026-0005 (OS-15), preenche, salva na fila e sincroniza; depois confere no app web.
import { abrir, URLS } from './lib.mjs';
import { env } from './lib-portal.mjs';
import { loginApp } from './lib-app.mjs';
const { page, snap, fim } = await abrir('evidencias/gaps/rdo-p2', { mobile: true, state: '.auth/field-p2.json' });
const pg = () => page.locator('ion-router-outlet .ion-page:not(.ion-page-hidden)').last();
const txt = async () => (await pg().innerText()).replace(/\s+/g, ' ');
await page.goto(`${URLS.field}/tabs/home`, { waitUntil: 'networkidle' }); await page.waitForTimeout(4000);
if (page.url().includes('/login')) {
  await page.locator('input[type=email]').fill('marvmms+inspemax-p2@gmail.com');
  await page.locator('input[type=password]').fill(env().P2_SENHA);
  await page.getByRole('button', { name: /entrar/i }).last().click(); await page.waitForTimeout(7000);
}
await page.goto(`${URLS.field}/tabs/orders`, { waitUntil: 'networkidle' }); await page.waitForTimeout(3000);
await pg().getByText('#OS-2026-0005').first().dispatchEvent('click'); await page.waitForTimeout(4000);
await pg().locator('ion-button').filter({ hasText: /Criar RDO/i }).first().dispatchEvent('click'); await page.waitForTimeout(4000);
await snap('rdo-form');
console.log('RDO FORM:', page.url(), (await txt()).slice(0, 1200));
const salvar = () => pg().locator('ion-button').filter({ hasText: /salvar|criar|concluir|fila|continuar/i }).last();
console.log('BOTÃO:', (await salvar().innerText().catch(() => '?')).trim());
// salvar vazio
await salvar().click().catch(() => {}); await page.waitForTimeout(1500); await snap('rdo-salvar-vazio');
console.log('VAZIO:', (await txt()).match(/[^.]*(obrigat|preencha|informe)[^.]*/gi)?.slice(0, 4));
// preenche tudo o que estiver vazio
for (let passo = 0; passo < 6; passo++) {
  const c = pg().locator('ion-content');
  for (const s of await c.locator('select').all()) if ((await s.isVisible()) && (await s.inputValue()) === '') await s.selectOption({ index: 1 }).catch(() => {});
  for (const i of await c.locator('input:not([type=file]):not([type=checkbox]):not([type=radio]):not([type=hidden]), textarea').all()) {
    if (!(await i.isVisible()) || (await i.inputValue()) !== '') continue;
    const t = await i.getAttribute('type');
    await i.fill(t === 'number' ? '2' : t === 'date' ? '2026-11-19' : t === 'time' ? '08:00' : '[QA Runbox] RDO de teste OS-15').catch(() => {});
  }
  await snap(`rdo-passo-${passo + 1}`);
  const b = salvar(); const rot = (await b.innerText().catch(() => '')).trim();
  await b.click().catch(() => {}); await page.waitForTimeout(3000);
  if (!/continuar|próximo/i.test(rot)) break;
}
await snap('rdo-salvo');
console.log('APÓS SALVAR:', page.url(), (await txt()).slice(0, 500));
await page.goto(`${URLS.field}/tabs/sync`, { waitUntil: 'networkidle' }); await page.waitForTimeout(3000);
console.log('FILA:', (await txt()).slice(0, 400));
const sinc = pg().locator('ion-button').filter({ hasText: /Sincronizar agora/i }).first();
if (await sinc.count()) { await sinc.click(); await page.waitForTimeout(1500); await page.locator('ion-alert button').filter({ hasText: /confirmar/i }).click().catch(() => {}); await page.waitForTimeout(15000); }
await snap('rdo-sincronizado');
console.log('SYNC:', (await txt()).slice(0, 400));
await fim();
{ // app web: o RDO aparece na OS?
  const w = await abrir('evidencias/gaps/rdo-p2-web');
  await loginApp(w.page, w.snap, 2);
  await w.page.goto(`${URLS.app}/ordens-servico/consultar`, { waitUntil: 'domcontentloaded' }); await w.page.waitForTimeout(5000);
  await w.page.getByText('OS-2026-0005').first().click(); await w.page.waitForTimeout(4000);
  const d = await w.snap('os');
  const t = d.texto.replace(/\s+/g, ' '); const i = t.lastIndexOf('RDO');
  console.log('WEB RDO:', t.slice(Math.max(0, i - 200), i + 300));
  await w.fim();
}
