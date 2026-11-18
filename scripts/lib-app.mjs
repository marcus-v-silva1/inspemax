// Login da prestadora no app (sem MFA até agora).
import { URLS } from './lib.mjs';
import { env } from './lib-portal.mjs';

export async function loginApp(page, snap, n) {
  await page.goto(`${URLS.app}/login`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(4000);
  await page.locator('button[title="Português"]').click().catch(() => {});
  // .first(): no celular o Ionic clona os inputs (cópia desabilitada)
  await page.locator('input[type=email]:not([disabled])').first().fill(`marvmms+inspemax-p${n}@gmail.com`);
  await page.locator('input[type=password]:not([disabled])').first().fill(env()[`P${n}_SENHA`]);
  await page.locator('input[type=password]:not([disabled])').first().press('Enter');
  await page.waitForTimeout(6000);
  return snap('login-app');
}

// resumo curto da área principal: texto + botões + campos
export async function resumo(page, snap, nome) {
  const d = await snap(nome);
  const area = page.locator('ion-content, main').last();
  const txt = (await area.innerText().catch(() => d.texto)).replace(/\s+/g, ' ');
  const botoes = await area.locator('button, ion-button, a').evaluateAll(es => es.map(e => e.innerText.trim()).filter(Boolean)).catch(() => []);
  console.log(`== ${nome} ${d.url}\nTEXTO: ${txt.slice(0, 1200)}\nBOTÕES: ${JSON.stringify([...new Set(botoes)])}\nERROS: ${JSON.stringify(d.erros)}`);
  return d;
}
