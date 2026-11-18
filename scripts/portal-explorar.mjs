// Explora uma rota do portal: entra, abre a rota, clica no botão indicado e lista campos/botões.
// Uso: node scripts/portal-explorar.mjs <n> <rota> [texto-do-botão]
import { abrir, URLS } from './lib.mjs';
import { loginPortal, escolherPrestadora } from './lib-portal.mjs';
const [n, rota, botao] = process.argv.slice(2);
const { page, snap, fim } = await abrir(`evidencias/exploracao/portal-c${n}${rota.replace(/\W+/g, '_')}`);
await loginPortal(page, snap, n);
await escolherPrestadora(page, snap, 'QA Runbox Prestadora Um Ltda');
await page.goto(`${URLS.portal}/${rota}`, { waitUntil: 'networkidle' }); await page.waitForTimeout(2000);
const resumo = async (nome) => {
  const d = await snap(nome);
  const main = await page.locator('main').innerText().catch(() => d.texto);
  const botoes = await page.locator('main button, main a').evaluateAll(es => es.map(e => e.innerText.trim()).filter(Boolean));
  console.log(`== ${nome} ${d.url}\nTEXTO: ${main.replace(/\s+/g, ' ').slice(0, 900)}\nBOTÕES: ${JSON.stringify(botoes)}\nCAMPOS: ${JSON.stringify(d.campos.filter(c => !(c.label || '').includes('Português')).map(c => [c.type, c.name, (c.label || '').split('\n')[0]]))}\nERROS: ${JSON.stringify(d.erros)}`);
};
await resumo('rota');
if (botao) { await page.getByRole('button', { name: new RegExp(botao, 'i') }).first().click(); await page.waitForTimeout(2500); await resumo('apos-botao'); }
await fim();
