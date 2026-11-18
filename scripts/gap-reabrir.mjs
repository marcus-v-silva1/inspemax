// Cliente 1 reabre a SOL-2026-0005 (rejeitada pela P1) e a prestadora confere; depois a P1 rejeita de novo.
import { abrir, URLS } from './lib.mjs';
import { loginPortal, escolherPrestadora } from './lib-portal.mjs';
import { loginApp } from './lib-app.mjs';
const prot = 'SOL-2026-0005';
{ const { page, snap, fim } = await abrir('evidencias/gaps/reabrir/1-cliente');
  await loginPortal(page, snap, 1); await escolherPrestadora(page, snap, 'QA Runbox Prestadora Um Ltda');
  await page.goto(`${URLS.portal}/minhas-os`, { waitUntil: 'networkidle' }); await page.waitForTimeout(2000);
  const main = page.locator('main');
  await main.getByText(prot).first().click(); await page.waitForTimeout(2500);
  await page.getByText(/Reopen request|Reabrir solicitação|Reabrir/i).last().click(); await page.waitForTimeout(3000);
  await snap('apos-reabrir');
  console.log('APÓS REABRIR:', page.url(), (await main.innerText()).replace(/\s+/g, ' ').slice(0, 500));
  const al = page.locator('ion-alert, [role=alertdialog], [role=dialog]').filter({ hasText: /Reopen request|Reabrir/ }).last();
  await al.locator('input, textarea').first().fill('[QA Runbox] Reabertura de teste.').catch(() => console.log('sem campo de motivo'));
  await al.getByRole('button', { name: /^\s*(reopen|reabrir)\s*$/i }).click(); await page.waitForTimeout(4000);
  await snap('reabrir-confirmado');
  console.log('APÓS CONFIRMAR:', page.url(), (await main.innerText()).replace(/\s+/g, ' ').slice(0, 300));
  // se caiu no formulário de edição, reenvia
  if (page.url().includes('solicitar-os')) {
    for (let i = 0; i < 3; i++) { const b = main.getByRole('button', { name: /next|próximo/i }).first(); if (await b.count() && !(await b.isDisabled())) { await b.click(); await page.waitForTimeout(1500); } }
    for (const cb of await main.locator('input[type=checkbox]').all()) await cb.check();
    await main.getByRole('button', { name: /send|enviar|salvar|save/i }).last().click(); await page.waitForTimeout(4000);
    await snap('reenviada');
  }
  await page.goto(`${URLS.portal}/minhas-os`, { waitUntil: 'networkidle' }); await page.waitForTimeout(2000);
  const t = (await main.innerText()).replace(/\s+/g, ' ');
  console.log('LISTA CLIENTE:', t.slice(t.indexOf(prot), t.indexOf(prot) + 160));
  await snap('lista');
  await fim(); }
{ const { page, snap, fim } = await abrir('evidencias/gaps/reabrir/2-prestadora');
  await loginApp(page, snap, 1);
  await page.goto(`${URLS.app}/solicitacoes-os`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
  const t = (await page.locator('ion-content').last().innerText()).replace(/\s+/g, ' ');
  console.log('FILA P1 (fila atual):', t.includes(prot) ? t.slice(t.indexOf(prot), t.indexOf(prot) + 200) : 'NÃO APARECE');
  await snap('fila');
  if (t.includes(prot)) {
    await page.getByText(prot, { exact: true }).first().click(); await page.waitForTimeout(3000);
    const d = await snap('detalhe');
    const x = d.texto.replace(/\s+/g, ' '); const i = x.lastIndexOf('Histórico da solicitação');
    console.log('HISTÓRICO:', x.slice(i, i + 700));
    await page.getByText('⋮').last().click(); await page.waitForTimeout(800);
    await page.getByText(/^\s*Rejeitar\s*$/).last().click(); await page.waitForTimeout(1500);
    const dlg = page.locator('ion-modal, [role=dialog], .modal').last();
    await dlg.locator('textarea').first().fill('[QA Runbox] Rejeitada de novo após o teste de reabertura (não faz parte das 15 OS).');
    await dlg.getByRole('button').last().click(); await page.waitForTimeout(3000); await snap('rejeitada-de-novo');
  }
  await fim(); }
