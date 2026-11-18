import { abrir, URLS } from './lib.mjs';
const { page, snap, fim } = await abrir('evidencias/mapeamento/app-idiomas');
await page.goto(`${URLS.app}/login`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(4000);
console.log(await page.evaluate(() => [...document.querySelectorAll('img,button')].slice(0,12).map(e => `${e.tagName} alt=${e.alt||''} aria=${e.getAttribute('aria-label')||''} title=${e.title||''} cls=${e.className}`).join('\n')));
for (const [x, lang] of [[1233,'es'],[1280,'pt']]) {
  await page.mouse.click(x, 61); await page.waitForTimeout(1500);
  await snap(`login-${lang}`);
  await page.goto(`${URLS.app}/register-company`); await page.waitForTimeout(3000); await snap(`criar-conta-${lang}`);
  await page.goto(`${URLS.app}/forgot-password`); await page.waitForTimeout(3000); await snap(`esqueci-${lang}`);
  await page.goto(`${URLS.app}/login`); await page.waitForTimeout(3000);
}
await fim();
