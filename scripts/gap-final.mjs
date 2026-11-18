// Lacunas finais: detalhe da OS no portal (cliente não edita dados técnicos), cliente cancela solicitação, filtros/busca na prestadora.
import { abrir, URLS } from './lib.mjs';
import { loginPortal, escolherPrestadora } from './lib-portal.mjs';
import { loginApp } from './lib-app.mjs';
const G = 'evidencias/gaps';
let prot;
{ const { page, snap, fim } = await abrir(`${G}/portal-os-detalhe-e-cancelar-c1`);
  page.on('response', async r => { if (/service-requests\/[^/]+\/submit$/.test(r.url())) prot = (await r.json().catch(() => ({}))).protocol; });
  await loginPortal(page, snap, 1); await escolherPrestadora(page, snap, 'QA Runbox Prestadora Um Ltda');
  const main = page.locator('main');
  // 1) detalhe da OS
  await page.goto(`${URLS.portal}/os`, { waitUntil: 'networkidle' }); await page.waitForTimeout(2500);
  await main.getByText(/View details|Ver detalhes/).last().click(); await page.waitForTimeout(3000);
  const d = await snap('os-detalhe');
  const t = (await main.innerText()).replace(/\s+/g, ' ');
  const editaveis = await main.locator('input:not([type=hidden]):not([type=search]):not([type=file]), textarea, select').evaluateAll(es => es.filter(e => e.offsetParent && !e.disabled && !e.readOnly).map(e => e.name || e.placeholder || e.type));
  console.log('OS DETALHE:', page.url(), t.slice(t.indexOf('WO-'), t.indexOf('WO-') + 1200));
  console.log('CAMPOS EDITÁVEIS NO DETALHE:', JSON.stringify(editaveis), '| botões:', JSON.stringify([...new Set((await main.locator('button').allInnerTexts()).map(s => s.trim()).filter(Boolean))].slice(0, 20)));
  // 2) nova solicitação e cancelamento pelo cliente
  await page.goto(`${URLS.portal}/solicitar-os`, { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
  await main.locator('select[name=unitId]').selectOption({ index: 1 });
  const tx = await main.locator('input[type=text], textarea').all();
  const v = ['TAG-CANC-01', 'Bomba P-401 (teste de cancelamento)', 'Área de testes QA', '[QA Runbox] Solicitação para testar o CANCELAMENTO pelo cliente.'];
  for (const [k, el] of tx.entries()) await el.fill(v[k] ?? 'QA');
  await main.locator('input[type=date]').fill('2026-12-28');
  const nx = () => main.getByRole('button', { name: /next|próximo/i }).first();
  await nx().click(); await page.waitForTimeout(1500);
  await main.getByText(/^MT$/).first().click(); await main.locator('input[type=text]').first().fill('ASME V Art. 7'); await main.locator('select').first().selectOption({ index: 1 });
  for (let i = 0; i < 2; i++) { await nx().click(); await page.waitForTimeout(1500); }
  for (const cb of await main.locator('input[type=checkbox]').all()) await cb.check();
  await main.getByRole('button', { name: /send request|enviar solicitação/i }).last().click(); await page.waitForTimeout(4000);
  console.log('PROTOCOLO PARA CANCELAR:', prot);
  await page.goto(`${URLS.portal}/minhas-os`, { waitUntil: 'networkidle' }); await page.waitForTimeout(2000);
  const linha = main.locator('tr', { hasText: prot }).first();
  await linha.getByRole('button', { name: /^\s*(Cancel|Cancelar)\s*$/i }).click(); await page.waitForTimeout(1500);
  await snap('cancelar-dialogo');
  const al = page.locator('ion-alert, [role=alertdialog], [role=dialog]').last();
  console.log('DIÁLOGO CANCELAR:', (await al.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300));
  await al.locator('input, textarea').first().fill('[QA Runbox] Cancelamento de teste.').catch(() => {});
  await al.getByRole('button').last().click().catch(() => {}); await page.waitForTimeout(3500);
  await snap('cancelada');
  const t2 = (await main.innerText()).replace(/\s+/g, ' ');
  console.log('APÓS CANCELAR:', t2.slice(t2.indexOf(prot), t2.indexOf(prot) + 160));
  await fim(); }
{ const { page, snap, fim } = await abrir(`${G}/app-filtros-p1`);
  await loginApp(page, snap, 1);
  const c = () => page.locator('ion-content').last();
  await page.goto(`${URLS.app}/solicitacoes-os`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
  const fila = (await c().innerText()).replace(/\s+/g, ' ');
  console.log('FILA ATUAL:', fila.match(/\d+ solicitaç(ão|ões)/)?.[0], '| tem', prot, '?', fila.includes(prot));
  await c().getByText(/^\s*Processadas\s*$/).first().click(); await page.waitForTimeout(3000);
  await snap('fila-processadas');
  const proc = (await c().innerText()).replace(/\s+/g, ' ');
  console.log('PROCESSADAS:', proc.match(/\d+ solicitaç(ão|ões)/)?.[0], '| situações:', JSON.stringify([...new Set(proc.match(/Aceita|Rejeitada|Cancelada|Convertida/g) || [])]), '| cancelada aparece?', proc.includes(prot));
  await page.goto(`${URLS.app}/ordens-servico/consultar`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
  await c().getByText(/Filtros e busca/).first().click(); await page.waitForTimeout(1500);
  const busca = c().locator('input[type=search], input[placeholder*=usca i], ion-searchbar input').first();
  await busca.fill('OS-2026-0003'); await busca.press('Enter'); await page.waitForTimeout(3000);
  await snap('busca-os');
  const b = (await c().innerText()).replace(/\s+/g, ' ');
  console.log('BUSCA OS-2026-0003:', b.match(/Ordens de serviços? \(\d+\)/)?.[0], '| outras OS na lista:', JSON.stringify([...new Set(b.match(/OS-2026-000\d/g) || [])]));
  await busca.fill('zzz-nada'); await busca.press('Enter'); await page.waitForTimeout(3000);
  await snap('busca-vazia');
  console.log('BUSCA SEM RESULTADO:', (await c().innerText()).replace(/\s+/g, ' ').match(/Ordens de serviços? \(\d+\)[^.]{0,80}/)?.[0]);
  await fim(); }
