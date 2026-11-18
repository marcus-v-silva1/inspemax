// Usuário com perfil restrito tenta abrir telas de administrador pela URL. Uso: node scripts/perfil-url.mjs <n> <rota> [<rota>...]
import { abrir, URLS } from './lib.mjs';
import { loginPortal, escolherPrestadora } from './lib-portal.mjs';
const [n, ...rotas] = process.argv.slice(2);
const { page, snap, fim } = await abrir(`evidencias/perfis/url-${n}`);
await loginPortal(page, snap, n);
await escolherPrestadora(page, snap, 'QA Runbox Prestadora Um Ltda');
for (const r of rotas) {
  await page.goto(`${URLS.portal}/${r}`, { waitUntil: 'networkidle' }); await page.waitForTimeout(2500);
  const d = await snap(r.replace(/\W+/g, '_'));
  const t = (await page.locator('main').innerText().catch(() => d.texto)).replace(/\s+/g, ' ');
  console.log(`URL ${r} -> ${d.url} | ${t.slice(0, 350)} | erros ${JSON.stringify(d.erros ?? []).slice(0, 250)}`);
}
await fim();
