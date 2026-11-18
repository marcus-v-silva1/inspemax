// App web (prestadora) e portal (cliente) em celular (Pixel 7): prints e estouro horizontal por tela.
// Uso: node scripts/mobile.mjs
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
import { loginPortal, escolherPrestadora } from './lib-portal.mjs';
import fs from 'node:fs';
const res = [];
const medir = async (page, snap, nome) => {
  await page.waitForTimeout(3000);
  const d = await snap(nome);
  const m = await page.evaluate(() => {
    const w = innerWidth;
    const fora = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > w + 2 && getComputedStyle(e).position !== 'fixed'; })
      .slice(0, 5).map(e => (e.innerText || e.tagName).trim().split('\n')[0].slice(0, 40));
    return { w, scrollW: document.documentElement.scrollWidth, fora };
  });
  res.push({ tela: nome, url: d.url, estouro: m.scrollW > m.w + 2, ...m });
  console.log(`${nome}: largura ${m.w} · conteúdo ${m.scrollW}${m.scrollW > m.w + 2 ? ' ESTOURA' : ''} · ${JSON.stringify(m.fora)}`);
};
if (!process.argv.includes('--so-portal')) { const { page, snap, fim } = await abrir('evidencias/mobile/app-prestadora1', { mobile: true });
  await loginApp(page, snap, 1);
  for (const r of ['dashboard', 'solicitacoes-os', 'ordens-servico/consultar', 'clientes', 'equipamentos', 'users']) { await page.goto(`${URLS.app}/${r}`, { waitUntil: 'domcontentloaded' }); await medir(page, snap, `app-${r.replace(/\W+/g, '_')}`); }
  await page.goto(`${URLS.app}/ordens-servico/consultar`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(4000);
  await page.getByText('OS-2026-0001').first().click().catch(() => {}); await medir(page, snap, 'app-os-detalhe');
  await fim(); }
{ const { page, snap, fim } = await abrir('evidencias/mobile/portal-cliente2', { mobile: true });
  await loginPortal(page, snap, 2); await escolherPrestadora(page, snap, 'QA Runbox Prestadora Um Ltda');
  for (const r of ['dashboard', 'solicitar-os', 'minhas-os', 'os', 'notificacoes', 'unidades-plantas', 'usuarios']) { await page.goto(`${URLS.portal}/${r}`, { waitUntil: 'networkidle' }); await medir(page, snap, `portal-${r}`); }
  await fim(); }
fs.writeFileSync(`evidencias/mobile/resultado${process.argv.includes('--so-portal') ? '-portal' : ''}.json`, JSON.stringify(res, null, 1));
