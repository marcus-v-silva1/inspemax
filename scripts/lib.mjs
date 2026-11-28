// Helpers comuns: abrir navegador com vídeo, capturar evidência (png + texto + campos + erros).
import { chromium, devices } from 'playwright';
import fs from 'node:fs';

export const URLS = {
  app: 'https://app-dev.inspemax.com',
  portal: 'https://portal-dev.inspemax.com',
  field: 'https://field-dev.inspemax.com',
};

export async function abrir(dir, { mobile = false, state } = {}) {
  fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome' }); // Chrome instalado: o headless_shell do Playwright some desta máquina (antivírus?)
  const opts = mobile ? devices['Pixel 7'] : { viewport: { width: 1366, height: 800 } };
  const ctx = await browser.newContext({
    ...opts, locale: 'pt-BR', recordVideo: { dir: `${dir}/video` },
    ...(state && fs.existsSync(state) ? { storageState: state } : {}),
  });
  const page = await ctx.newPage();
  const erros = [];
  page.on('console', m => m.type() === 'error' && !m.text().includes('frame-ancestors') && erros.push(`console: ${m.text()}`));
  page.on('response', r => r.status() >= 400 && erros.push(`http ${r.status()} ${r.request().method()} ${r.url()}`));
  page.on('pageerror', e => erros.push(`pageerror: ${e.message}`));
  // log de chamadas de escrita na API (fluxo de dados)
  page.on('response', async r => {
    const m = r.request().method();
    if (m === 'GET' || m === 'OPTIONS') return;
    const body = await r.text().catch(() => '');
    const hide = s => s.replace(/("(?:\w*password\w*|\w*token|emailCode)"\s*:\s*")[^"]*/gi, '$1***');
    const line = hide(`${m} ${r.status()} ${r.url()} req=${(r.request().postData() || '').slice(0, 400)} res=${body.slice(0, 400)}`);
    fs.appendFileSync(`${dir}/api.log`, line + '\n'); console.log('API', line.slice(0, 300));
  });
  let n = 0;
  const snap = async (nome) => {
    await page.waitForTimeout(800);
    const arq = `${dir}/${String(++n).padStart(2, '0')}-${nome}`;
    await page.screenshot({ path: `${arq}.png`, fullPage: true });
    const d = await page.evaluate(() => ({
      url: location.href,
      texto: document.body.innerText,
      campos: [...document.querySelectorAll('input:not([type=hidden]),select,textarea')].map(e => ({
        type: e.type, name: e.name || e.closest('[formcontrolname]')?.getAttribute('formcontrolname'),
        label: e.closest('ion-input,ion-select,ion-textarea')?.getAttribute('label') || e.labels?.[0]?.innerText || e.getAttribute('aria-label'),
        placeholder: e.placeholder, required: e.required, maxlength: e.maxLength,
      })),
    }));
    fs.writeFileSync(`${arq}.json`, JSON.stringify({ ...d, erros: erros.splice(0) }, null, 2));
    return d;
  };
  const fim = async () => {
    if (state) await ctx.storageState({ path: state });
    await ctx.close(); await browser.close();
  };
  return { browser, ctx, page, snap, erros, fim };
}
