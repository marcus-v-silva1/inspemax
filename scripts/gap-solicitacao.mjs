// Lacunas da solicitação (Cliente 2 → Prestadora 2): data desejada no passado, prioridade urgente, texto longo,
// anexo na etapa 3 (PDF + imagem) e conferência do anexo do lado da prestadora. Ao final a prestadora rejeita (não entra nas 15 OS).
// Uso: node scripts/gap-solicitacao.mjs
import { abrir, URLS } from './lib.mjs';
import { loginPortal, escolherPrestadora } from './lib-portal.mjs';
import { loginApp } from './lib-app.mjs';
import fs from 'node:fs';
const dir = 'evidencias/gaps/solicitacao-anexo';
fs.mkdirSync(dir, { recursive: true });
const pdf = 'evidencias/fotos-teste/anexo-teste.pdf';
let prot;
{ const { page, ctx, snap, fim } = await abrir(`${dir}/1-cliente`);
  if (!fs.existsSync(pdf)) { const p = await ctx.newPage(); await p.setContent('<h1>QA Runbox · anexo de teste</h1><p>Desenho fictício para teste de anexo.</p>'); await p.pdf({ path: pdf }); await p.close(); }
  page.on('response', async r => { if (/service-requests\/[^/]+\/submit$/.test(r.url())) prot = (await r.json().catch(() => ({}))).protocol; });
  await loginPortal(page, snap, 2); await escolherPrestadora(page, snap, 'QA Runbox Prestadora Dois Ltda');
  await page.goto(`${URLS.portal}/solicitar-os`, { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
  const main = page.locator('main');
  const next = () => main.getByRole('button', { name: /next|próximo|siguiente/i }).first();
  await main.locator('select[name=unitId]').selectOption({ index: 1 });
  const t = await main.locator('input[type=text], textarea').all();
  const longo = '[QA Runbox] Teste de anexo e limites. ' + 'Texto longo. '.repeat(200);
  const v = ['TAG-GAP-01', 'Linha de vapor L-301 (teste de anexo)', 'Área de testes QA', longo];
  for (const [k, el] of t.entries()) await el.fill(v[k] ?? 'QA');
  const prio = main.locator('select').filter({ has: page.locator('option', { hasText: /Urgente|Urgent/ }) }).first();
  await prio.selectOption({ index: 3 });
  // data no passado
  await main.locator('input[type=date]').fill('2026-01-10');
  await page.waitForTimeout(500);
  const d1 = await snap('data-passada');
  const desab = await next().isDisabled();
  console.log('DATA PASSADA → Next desabilitado?', desab, '| mensagens:', JSON.stringify((d1.texto.match(/[^.\n]*(data|date)[^.\n]*(passad|past|futur|anterior|inválid|invalid)[^.\n]*/gi) || []).slice(0, 3)));
  const lenDesc = await t[3].inputValue().then(s => s.length);
  console.log('DESCRIÇÃO aceita com', lenDesc, 'caracteres (digitados', longo.length + ')');
  let passouComPassado = false;
  if (!desab) { await next().click(); await page.waitForTimeout(1500); passouComPassado = (await main.innerText()).includes('Step 2') || (await main.innerText()).includes('Passo 2'); await snap('apos-next-data-passada'); console.log('AVANÇOU COM DATA PASSADA?', passouComPassado); if (passouComPassado) await main.getByRole('button', { name: /previous|anterior/i }).first().click(); await page.waitForTimeout(1000); }
  await main.locator('input[type=date]').fill('2026-12-22');
  await next().click(); await page.waitForTimeout(1500);
  await main.getByText(/^UT$/).first().click();
  await main.locator('input[type=text]').first().fill('ASME V Art. 4');
  await main.locator('select').first().selectOption({ index: 1 });
  await next().click(); await page.waitForTimeout(1500);
  // etapa 3: documentos
  await snap('etapa3-documentos');
  console.log('ETAPA 3:', (await main.innerText()).replace(/\s+/g, ' ').slice(0, 500));
  const up = main.locator('input[type=file]');
  console.log('INPUTS DE ARQUIVO:', await up.count(), '| accept:', await up.first().getAttribute('accept').catch(() => null));
  if (await up.count()) {
    await up.first().setInputFiles([pdf, 'evidencias/fotos-teste/OS-02-foto2.png']); await page.waitForTimeout(3000);
    await snap('etapa3-anexado');
    console.log('APÓS ANEXAR:', (await main.innerText()).replace(/\s+/g, ' ').slice(0, 400));
  }
  await next().click(); await page.waitForTimeout(1500);
  for (const cb of await main.locator('input[type=checkbox]').all()) await cb.check();
  await snap('etapa4-revisao');
  console.log('REVISÃO:', (await main.innerText()).replace(/\s+/g, ' ').slice(0, 600));
  await main.getByRole('button', { name: /send request|enviar solicitação/i }).last().click(); await page.waitForTimeout(5000);
  await snap('enviada');
  console.log('PROTOCOLO', prot);
  await fim(); }
{ const { page, snap, fim } = await abrir(`${dir}/2-prestadora`);
  await loginApp(page, snap, 2);
  await page.goto(`${URLS.app}/solicitacoes-os`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
  await page.getByText(prot, { exact: true }).first().click(); await page.waitForTimeout(4000);
  const d = await snap('detalhe');
  const tx = d.texto.replace(/\s+/g, ' ');
  const i = tx.lastIndexOf('Escopo solicitado');
  console.log('PRESTADORA VÊ:', tx.slice(i, i + 900));
  console.log('DESCRIÇÃO NA PRESTADORA:', (tx.match(/Texto longo\./g) || []).length, 'repetições de "Texto longo."');
  // rejeita para não virar OS
  await page.getByText('⋮').last().click(); await page.waitForTimeout(800);
  await page.getByText(/^\s*Rejeitar\s*$/).last().click(); await page.waitForTimeout(1500);
  const dlg = page.locator('ion-modal, [role=dialog], .modal').last();
  await dlg.locator('textarea').first().fill('[QA Runbox] Solicitação extra só para testar anexos e limites; não faz parte das 15 OS.');
  await dlg.getByRole('button').last().click(); await page.waitForTimeout(3000);
  await snap('rejeitada');
  await fim(); }
fs.writeFileSync(`${dir}/protocolo.txt`, String(prot));
