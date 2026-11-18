// Mapeia telas de cadastro / recuperação nos 3 idiomas do app e no portal.
import { abrir, URLS } from './lib.mjs';

{ // app: login + criar conta + esqueci senha em EN / ES / PT
  const { page, snap, fim } = await abrir('evidencias/mapeamento/app-telas');
  await page.goto(`${URLS.app}/login`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(4000);
  const flags = page.locator('header img, [class*=flag], [class*=lang] button, button:has(img)');
  console.log('flags', await flags.count());
  for (const [i, lang] of ['en', 'es', 'pt'].entries()) {
    await flags.nth(i).click().catch(e => console.log('flag', lang, e.message));
    await snap(`login-${lang}`);
    await page.getByRole('button', { name: /create account|crear cuenta|criar conta/i }).click().catch(e => console.log('create', lang, e.message));
    await snap(`criar-conta-${lang}`);
    await page.goBack(); await page.waitForTimeout(1500);
    await page.getByText(/forgot password|olvid|esqueci|esqueceu/i).first().click().catch(e => console.log('forgot', lang, e.message));
    await snap(`esqueci-${lang}`);
    await page.goto(`${URLS.app}/login`); await page.waitForTimeout(3000);
  }
  await fim();
}
{ // portal
  const { page, snap, fim } = await abrir('evidencias/mapeamento/portal-telas');
  for (const p of ['signup', 'solicitar-acesso', 'forgot-password']) {
    await page.goto(`${URLS.portal}/${p}`, { waitUntil: 'networkidle' });
    await snap(p);
  }
  await fim();
}
console.log('ok');
