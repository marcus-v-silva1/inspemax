// Mapeia uma URL: screenshot (desktop+mobile), textos, campos, links, erros de console e rede.
// Uso: node scripts/mapear.mjs <url> <nome>
import { chromium, devices } from 'playwright';
import fs from 'node:fs';

const [url, nome] = process.argv.slice(2);
const out = `evidencias/mapeamento/${nome}`;
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
for (const [perfil, opts] of [['desktop', { viewport: { width: 1366, height: 800 } }], ['mobile', devices['Pixel 7']]]) {
  const ctx = await browser.newContext({ ...opts, locale: 'pt-BR', recordVideo: { dir: `${out}/video-${perfil}` } });
  const page = await ctx.newPage();
  const erros = [];
  page.on('console', m => m.type() === 'error' && erros.push(`console: ${m.text()}`));
  page.on('requestfailed', r => erros.push(`rede: ${r.url()} ${r.failure()?.errorText}`));
  page.on('response', r => r.status() >= 400 && erros.push(`http ${r.status()}: ${r.url()}`));
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(e => erros.push(`goto: ${e.message}`));
  await page.waitForTimeout(2000);
  await page.screenshot({ path: `${out}/${perfil}.png`, fullPage: true });
  const dados = await page.evaluate(() => ({
    url: location.href,
    titulo: document.title,
    texto: document.body.innerText,
    campos: [...document.querySelectorAll('input,select,textarea,ion-input,ion-select')].map(e => ({
      tag: e.tagName, type: e.type || e.getAttribute('type'), name: e.name || e.getAttribute('formcontrolname'),
      label: e.getAttribute('label') || e.getAttribute('aria-label') || e.labels?.[0]?.innerText, placeholder: e.placeholder || e.getAttribute('placeholder'),
    })),
    links: [...document.querySelectorAll('a,button,ion-button')].map(e => ({ texto: e.innerText.trim(), href: e.getAttribute('href') || e.getAttribute('routerlink') })),
  }));
  fs.writeFileSync(`${out}/${perfil}.json`, JSON.stringify({ ...dados, erros }, null, 2));
  await ctx.close();
}
await browser.close();
console.log('ok', out);
