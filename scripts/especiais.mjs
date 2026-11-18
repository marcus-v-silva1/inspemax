// Caracteres especiais de ponta a ponta: acentos, emoji, aspas, HTML/script e texto tipo SQL na solicitação (Cliente 1 → Prestadora 2).
// Confere: valor no campo, payload enviado, exibição na fila da prestadora e na lista/detalhe do cliente; captura alert() (XSS) e HTML renderizado.
// Ao final a prestadora rejeita (não faz parte das 15 OS). Uso: node scripts/especiais.mjs
import { abrir, URLS } from './lib.mjs';
import { loginPortal, escolherPrestadora } from './lib-portal.mjs';
import { loginApp } from './lib-app.mjs';
import fs from 'node:fs';
const dir = 'evidencias/especiais';
const V = {
  tag: 'TAG-Ç ã é ü ñ 🔧 "aspas" \'simples\'',
  ativo: 'Ativo <b>negrito</b> & <i>itálico</i> 😀',
  area: 'Área <img src=x onerror=alert(2)> ✅',
  desc: '[QA Runbox] Especiais: <script>alert(1)</script> \'; DROP TABLE os;-- ação ÇÃÕ ü 日本語 مرحبا \\n quebra\nlinha',
  norma: 'ASME «V» – Art. 4 ° ±',
};
const alerts = []; let prot, payload;
const ver = async (page, nome, raiz) => {
  const t = await raiz.innerText();
  const html = await raiz.innerHTML();
  const r = {
    tela: nome,
    textoLiteral: Object.fromEntries(Object.entries(V).map(([k, v]) => [k, t.includes(v.split('\n')[0]) ? 'igual' : (t.includes(v.slice(0, 8)) ? 'diferente' : 'não aparece')])),
    htmlRenderizado: { b: /<b>negrito<\/b>/.test(html), img: /<img[^>]+src="?x/.test(html), script: /<script>alert\(1\)/.test(html) },
    emojiOk: t.includes('🔧') && t.includes('😀'),
  };
  console.log(`${nome}: ${JSON.stringify(r)}`);
  return r;
};
const out = [];
{ const { page, snap, fim } = await abrir(`${dir}/1-cliente`);
  page.on('dialog', async d => { alerts.push(`cliente: ${d.message()}`); await d.dismiss(); });
  page.on('request', r => { if (/service-requests\/drafts$/.test(r.url())) payload = r.postData(); });
  page.on('response', async r => { if (/service-requests\/[^/]+\/submit$/.test(r.url())) prot = (await r.json().catch(() => ({}))).protocol; });
  await loginPortal(page, snap, 1); await escolherPrestadora(page, snap, 'QA Runbox Prestadora Dois Ltda');
  await page.goto(`${URLS.portal}/solicitar-os`, { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
  const main = page.locator('main');
  await main.locator('select[name=unitId]').selectOption({ index: 1 });
  const t = await main.locator('input[type=text], textarea').all();
  for (const [k, el] of t.entries()) await el.fill([V.tag, V.ativo, V.area, V.desc][k] ?? 'x');
  const lidos = []; for (const el of t.slice(0, 4)) lidos.push(await el.inputValue());
  console.log('CAMPO GUARDOU IGUAL?', JSON.stringify(lidos.map((v, i) => v === [V.tag, V.ativo, V.area, V.desc][i])));
  await main.locator('input[type=date]').fill('2026-12-29');
  const nx = () => main.getByRole('button', { name: /next|próximo/i }).first();
  await nx().click(); await page.waitForTimeout(1500);
  await main.getByText(/^UT$/).first().click(); await main.locator('input[type=text]').first().fill(V.norma); await main.locator('select').first().selectOption({ index: 1 });
  for (let i = 0; i < 2; i++) { await nx().click(); await page.waitForTimeout(1500); }
  for (const cb of await main.locator('input[type=checkbox]').all()) await cb.check();
  await snap('revisao');
  out.push(await ver(page, 'Portal · revisão', main));
  await main.getByRole('button', { name: /send request|enviar solicitação/i }).last().click(); await page.waitForTimeout(5000);
  console.log('PROTOCOLO', prot, '| PAYLOAD contém valores crus?', payload ? Object.fromEntries(Object.entries(V).map(([k, v]) => [k, payload.includes(JSON.stringify(v.split('\n')[0]).slice(1, -1))])) : null);
  await page.goto(`${URLS.portal}/minhas-os`, { waitUntil: 'networkidle' }); await page.waitForTimeout(2000);
  await main.getByText(prot).first().click(); await page.waitForTimeout(2500);
  await snap('detalhe-cliente');
  out.push(await ver(page, 'Portal · detalhe da solicitação', main));
  await fim(); }
{ const { page, snap, fim } = await abrir(`${dir}/2-prestadora`);
  page.on('dialog', async d => { alerts.push(`prestadora: ${d.message()}`); await d.dismiss(); });
  await loginApp(page, snap, 2);
  await page.goto(`${URLS.app}/solicitacoes-os`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
  await snap('fila');
  out.push(await ver(page, 'App · fila (lista)', page.locator('ion-content').last()));
  await page.getByText(prot, { exact: true }).first().click(); await page.waitForTimeout(4000);
  await snap('detalhe-prestadora');
  out.push(await ver(page, 'App · fila (detalhe)', page.locator('ion-content').last()));
  await page.getByText('⋮').last().click(); await page.waitForTimeout(800);
  await page.getByText(/^\s*Rejeitar\s*$/).last().click(); await page.waitForTimeout(1500);
  const dlg = page.locator('ion-modal, [role=dialog], .modal').last();
  await dlg.locator('textarea').first().fill('[QA Runbox] Extra do teste de caracteres especiais; não faz parte das 15 OS.');
  await dlg.getByRole('button').last().click(); await page.waitForTimeout(3000); await snap('rejeitada');
  await fim(); }
console.log('ALERTAS (XSS executado):', JSON.stringify(alerts));
fs.writeFileSync(`${dir}/resultado.json`, JSON.stringify({ protocolo: prot, valores: V, telas: out, alertas: alerts }, null, 1));
