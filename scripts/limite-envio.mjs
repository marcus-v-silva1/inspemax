// Envia uma solicitação (Cliente 2 → Prestadora 1) com valores longos e marcador no fim de cada campo;
// lê os erros de limite da API, reenvia no limite e confere na prestadora se o valor chegou inteiro. Depois rejeita.
// Uso: node scripts/limite-envio.mjs
import { abrir, URLS } from './lib.mjs';
import { loginPortal, escolherPrestadora } from './lib-portal.mjs';
import { loginApp } from './lib-app.mjs';
import fs from 'node:fs';
const dir = 'evidencias/limites/envio';
const val = (pref, n) => (pref + '-' + 'x'.repeat(Math.max(0, n - pref.length - 5))).slice(0, n - 4) + '-FIM'; // termina com -FIM
let L = { tag: 600, ativo: 600, area: 600, desc: 4096, norma: 600, restr: 600, obs: 600 };
const tentativas = [];
let prot, erros;
const { page, snap, fim } = await abrir(`${dir}/cliente`);
page.on('response', async r => {
  if (/service-requests\/drafts$/.test(r.url()) && r.status() >= 400) erros = (await r.json().catch(() => ({}))).errors;
  if (/service-requests\/[^/]+\/submit$/.test(r.url())) prot = (await r.json().catch(() => ({}))).protocol;
});
await loginPortal(page, snap, 2); await escolherPrestadora(page, snap, 'QA Runbox Prestadora Um Ltda');
const main = page.locator('main');
const nx = () => main.getByRole('button', { name: /next|próximo/i }).first();
async function enviar(tag) {
  erros = null;
  await page.goto(`${URLS.portal}/solicitar-os`, { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
  await main.locator('select[name=unitId]').selectOption({ index: 1 });
  const t = await main.locator('input[type=text], textarea').all();
  const V = { tag: val('TAG', L.tag), ativo: val('ATIVO', L.ativo), area: val('AREA', L.area), desc: val('[QA Runbox] LIMITE', L.desc), norma: val('NORMA', L.norma), restr: val('RESTR', L.restr), obs: val('OBS', L.obs) };
  for (const [k, el] of t.entries()) await el.fill([V.tag, V.ativo, V.area, V.desc][k] ?? 'x');
  await main.locator('input[type=date]').fill('2026-12-30');
  await nx().click(); await page.waitForTimeout(1500);
  await main.getByText(/^UT$/).first().click();
  await main.locator('input[type=text]').first().fill(V.norma);
  await main.locator('select').first().selectOption({ index: 1 });
  await main.locator('textarea').last().fill(V.restr);
  await nx().click(); await page.waitForTimeout(1500);
  await main.locator('textarea').last().fill(V.obs).catch(() => {});
  await nx().click(); await page.waitForTimeout(1500);
  for (const cb of await main.locator('input[type=checkbox]').all()) await cb.check();
  await main.getByRole('button', { name: /send request|enviar solicitação/i }).last().click(); await page.waitForTimeout(5000);
  const d = await snap(tag);
  const msg = (await main.innerText()).match(/Não foi possível[^.]*\.|Could not[^.]*\./)?.[0];
  tentativas.push({ tag, tamanhos: { ...L }, protocolo: prot || null, errosApi: erros, mensagemTela: msg || null });
  console.log(`${tag}: tamanhos ${JSON.stringify(L)} → ${prot ? 'ENVIADA ' + prot : 'RECUSADA'} | API: ${JSON.stringify(erros)} | tela: ${msg}`);
  return V;
}
let V = await enviar('tentativa-1');
if (!prot && erros) { // ajusta para o limite que a API informou
  const lim = k => { const e = Object.entries(erros).find(([c]) => new RegExp(k, 'i').test(c)); const m = e && String(e[1]).match(/maximum length of (\d+)/); return m ? +m[1] : null; };
  L = { tag: lim('Tag') ?? L.tag, ativo: lim('Project') ?? L.ativo, area: lim('Component') ?? L.area, desc: Math.min(lim('Reason') ?? L.desc, lim('Observations') ?? L.desc), norma: lim('Standard') ?? L.norma, restr: lim('Restriction|Access') ?? L.restr, obs: lim('Observations') ?? L.obs };
  V = await enviar('tentativa-2-no-limite');
}
await fim();
fs.writeFileSync(`${dir}/tentativas.json`, JSON.stringify(tentativas, null, 1));
if (prot) { // prestadora: valor chegou inteiro? (procura o marcador -FIM de cada campo)
  const w = await abrir(`${dir}/prestadora`);
  await loginApp(w.page, w.snap, 1);
  await w.page.goto(`${URLS.app}/solicitacoes-os`, { waitUntil: 'domcontentloaded' }); await w.page.waitForTimeout(5000);
  await w.page.getByText(prot, { exact: true }).first().click(); await w.page.waitForTimeout(4000);
  const d = await w.snap('detalhe');
  const t = d.texto;
  for (const [k, v] of Object.entries(V)) {
    const i = t.indexOf(v.slice(0, 12));
    const chegou = i >= 0 ? t.slice(i).split('\n')[0] : '';
    console.log(`PRESTADORA ${k}: enviado ${v.length} · ${i < 0 ? 'NÃO APARECE' : `aparece com ${chegou.length} caracteres · termina em -FIM? ${chegou.trim().endsWith('-FIM')}`}`);
  }
  await w.page.getByText('⋮').last().click(); await w.page.waitForTimeout(800);
  await w.page.getByText(/^\s*Rejeitar\s*$/).last().click(); await w.page.waitForTimeout(1500);
  const dlg = w.page.locator('ion-modal, [role=dialog], .modal').last();
  await dlg.locator('textarea').first().fill('[QA Runbox] Solicitação extra do teste de limites de campos; não faz parte das 15 OS.');
  await dlg.getByRole('button').last().click(); await w.page.waitForTimeout(3000); await w.snap('rejeitada');
  await w.fim();
}
