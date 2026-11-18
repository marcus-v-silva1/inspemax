// Cliente 1 abre uma solicitação UT para a Prestadora 1; a prestadora rejeita (testando justificativa vazia);
// o cliente confere status e detalhe. Uso: node scripts/rejeitar.mjs
import { abrir, URLS } from './lib.mjs';
import { loginPortal, escolherPrestadora } from './lib-portal.mjs';
import { loginApp } from './lib-app.mjs';
import fs from 'node:fs';
const dir = 'evidencias/os/rejeicao';
let prot;
{ // 1. cliente abre a solicitação
  const { page, snap, fim } = await abrir(`${dir}/1-cliente-abre`);
  page.on('response', async r => { if (/service-requests\/[^/]+\/submit$/.test(r.url())) prot = (await r.json().catch(() => ({}))).protocol; });
  await loginPortal(page, snap, 1); await escolherPrestadora(page, snap, 'QA Runbox Prestadora Um Ltda');
  await page.goto(`${URLS.portal}/solicitar-os`, { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
  const main = page.locator('main');
  await main.locator('select[name=unitId]').selectOption({ index: 1 });
  const t = await main.locator('input[type=text], textarea').all();
  const v = ['TAG-REJ-01', 'Tanque T-201 (teste de rejeição)', 'Área de testes QA', '[QA Runbox] Solicitação para testar a REJEIÇÃO pela prestadora.'];
  for (const [k, el] of t.entries()) await el.fill(v[k] ?? 'QA');
  await main.locator('input[type=date]').fill('2026-12-20');
  await main.getByRole('button', { name: /next|próximo/i }).click(); await page.waitForTimeout(1500);
  await main.getByText(/^UT$/).first().click();
  await main.locator('input[type=text]').first().fill('ASME V Art. 4');
  await main.locator('select').first().selectOption({ index: 1 });
  for (let i = 0; i < 2; i++) { await main.getByRole('button', { name: /next|próximo/i }).click(); await page.waitForTimeout(1500); }
  for (const cb of await main.locator('input[type=checkbox]').all()) await cb.check();
  await main.getByRole('button', { name: /send request|enviar solicitação/i }).last().click(); await page.waitForTimeout(4000);
  await snap('enviada');
  console.log('PROTOCOLO', prot);
  await fim();
}
{ // 2. prestadora rejeita
  const { page, snap, fim } = await abrir(`${dir}/2-prestadora-rejeita`);
  await loginApp(page, snap, 1);
  await page.goto(`${URLS.app}/solicitacoes-os`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
  await page.getByText(prot, { exact: true }).first().click(); await page.waitForTimeout(3500);
  await page.getByText('⋮').last().click(); await page.waitForTimeout(800);
  await page.getByText(/^\s*Rejeitar\s*$/).last().click(); await page.waitForTimeout(2000);
  const dlg = page.locator('ion-modal, [role=dialog], .modal').last();
  await snap('dialogo');
  console.log('DIALOGO:', (await dlg.innerText()).replace(/\s+/g, ' ').slice(0, 500));
  const ok = dlg.getByRole('button').last();
  console.log('CONFIRMAR VAZIO desabilitado?', await ok.isDisabled().catch(() => '?'));
  await dlg.locator('textarea').first().fill('ab'); await snap('justificativa-curta');
  console.log('COM 2 CARACTERES desabilitado?', await ok.isDisabled().catch(() => '?'));
  for (const s of await dlg.locator('select').all()) await s.selectOption({ index: 1 }).catch(() => {});
  await dlg.locator('textarea').first().fill('[QA Runbox] Rejeitada no teste: técnica fora da agenda da equipe nesta data.');
  await snap('preenchido');
  await ok.click(); await page.waitForTimeout(4000);
  const d = await snap('resultado');
  const tx = (await page.locator('ion-content').last().innerText()).replace(/\s+/g, ' ');
  console.log('PRESTADORA APOS:', tx.slice(tx.indexOf(prot), tx.indexOf(prot) + 250), '| erros', JSON.stringify(d.erros ?? []));
  await fim();
}
{ // 3. cliente confere
  const { page, snap, fim } = await abrir(`${dir}/3-cliente-confere`);
  await loginPortal(page, snap, 1); await escolherPrestadora(page, snap, 'QA Runbox Prestadora Um Ltda');
  await page.goto(`${URLS.portal}/minhas-os`, { waitUntil: 'networkidle' }); await page.waitForTimeout(2000);
  const main = page.locator('main');
  await snap('lista');
  await main.getByText(prot).first().click(); await page.waitForTimeout(3000);
  await snap('detalhe');
  const t = (await main.innerText()).replace(/\s+/g, ' ');
  console.log('CLIENTE DETALHE:', t.slice(t.lastIndexOf(prot), t.lastIndexOf(prot) + 1200));
  await page.goto(`${URLS.portal}/notificacoes`, { waitUntil: 'networkidle' }); await page.waitForTimeout(2000);
  await snap('notificacoes');
  console.log('NOTIFICACOES:', (await main.innerText()).replace(/\s+/g, ' ').slice(0, 400));
  await fim();
}
fs.writeFileSync(`${dir}/protocolo.txt`, String(prot));
