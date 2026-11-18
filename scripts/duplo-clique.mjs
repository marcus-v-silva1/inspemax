// Clique duplo em Salvar: unidade no portal (Cliente 2) e unidade de cliente avulso no app (Prestadora 2). Conta os POST de criação.
import { abrir, URLS } from './lib.mjs';
import { loginPortal, escolherPrestadora } from './lib-portal.mjs';
import { loginApp } from './lib-app.mjs';
const conta = (page, re) => { const c = { n: 0 }; page.on('request', r => { if (r.method() === 'POST' && re.test(r.url())) c.n++; }); return c; };
{ const { page, snap, fim } = await abrir('evidencias/duplo-clique/portal-unidade-c2');
  await loginPortal(page, snap, 2); await escolherPrestadora(page, snap, 'QA Runbox Prestadora Um Ltda');
  await page.goto(`${URLS.portal}/unidades-plantas`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /^Nova Unidade \/ Planta$|^New unit \/ plant$/i }).click(); await page.waitForTimeout(1500);
  const m = page.locator('[role=dialog], .modal, dialog').filter({ has: page.locator('input') }).last();
  const v = ['QA-C2-DUP', 'Planta Duplo Clique', 'Rua de Teste', '200', 'Centro', 'Belém', 'PA', '66000-000'];
  const ins = m.locator('input[type=text]'); for (let i = 0; i < v.length; i++) await ins.nth(i).fill(v[i]);
  const c = conta(page, /\/api\/portal\/units$/);
  await m.getByRole('button', { name: /salvar|save/i }).dblclick(); await page.waitForTimeout(4000);
  const d = await snap('apos-duplo-clique');
  const n = ((await page.locator('main').innerText()).match(/QA-C2-DUP/g) || []).length;
  console.log(`PORTAL unidade: ${c.n} POST de criação · ${n} linha(s) QA-C2-DUP na lista · erros ${JSON.stringify(d.erros ?? [])}`);
  await fim(); }
{ const { page, snap, fim } = await abrir('evidencias/duplo-clique/app-unidade-avulso-p2');
  await loginApp(page, snap, 2);
  await page.goto(`${URLS.app}/clientes`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
  await page.getByText('QA Runbox Cliente Avulso P2 Ltda').first().click(); await page.waitForTimeout(4000);
  await page.getByText(/Unidades e contatos/).first().click(); await page.waitForTimeout(2500);
  await page.locator('ion-button, button').filter({ hasText: /Adicionar unidade/i }).first().click(); await page.waitForTimeout(2500);
  const vals = { 'Nome da unidade': 'Planta Duplo Clique P2', 'Código da unidade': 'AV-P2-DUP', 'Logradouro': 'Av. de Teste', 'Número': '300', 'Bairro': 'Centro', 'Cidade': 'Belém', 'UF': 'PA', 'CEP': '66010-000' };
  for (const [lab, v] of Object.entries(vals)) await page.getByLabel(lab, { exact: true }).fill(v).catch(() => console.log('sem campo', lab));
  const c = conta(page, /\/units$/);
  await page.getByRole('button', { name: /^\s*Salvar\s*$/ }).last().dblclick(); await page.waitForTimeout(4000);
  const d = await snap('apos-duplo-clique');
  const n = ((await page.locator('ion-content').last().innerText()).match(/AV-P2-DUP/g) || []).length;
  console.log(`APP unidade avulso: ${c.n} POST de criação · ${n} ocorrência(s) AV-P2-DUP na tela · erros ${JSON.stringify(d.erros ?? []).slice(0, 300)}`);
  await fim(); }
