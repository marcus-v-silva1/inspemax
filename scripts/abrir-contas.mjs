// Abre o Chrome com uma janela isolada (contexto próprio) por conta de teste, já logada, e deixa aberto para conferência manual.
// Senhas vêm do .env.local. Se o portal pedir MFA, a janela fica na tela do código (o código chega no Gmail).
// Uso: node scripts/abrir-contas.mjs   (fecha tudo ao fechar o Chrome ou com Ctrl+C)
import { chromium } from 'playwright';
import { URLS } from './lib.mjs';
import { env } from './lib-portal.mjs';
const E = env();
const CONTAS = [
  { nome: 'Prestadora 1 · app web', url: URLS.app, email: 'marvmms+inspemax-p1@gmail.com', senha: E.P1_SENHA, destino: '/ordens-servico/consultar' },
  { nome: 'Prestadora 2 · app web', url: URLS.app, email: 'marvmms+inspemax-p2@gmail.com', senha: E.P2_SENHA, destino: '/ordens-servico/consultar' },
  { nome: 'Responsável Técnico P1 · app web (bloqueada, BUG-23)', url: URLS.app, email: 'marvmms+inspemax-p1rt@gmail.com', senha: E.P1rt_SENHA, destino: null },
  { nome: 'Prestadora 1 · app de campo', url: URLS.field, email: 'marvmms+inspemax-p1@gmail.com', senha: E.P1_SENHA, campo: true },
  { nome: 'Cliente 1 · portal', url: URLS.portal, email: 'marvmms+inspemax-c1@gmail.com', senha: E.C1_SENHA, portal: true },
  { nome: 'Cliente 2 · portal', url: URLS.portal, email: 'marvmms+inspemax-c2@gmail.com', senha: E.C2_SENHA, portal: true },
  { nome: 'Operator do Cliente 1 · portal', url: URLS.portal, email: 'marvmms+inspemax-c1op@gmail.com', senha: E.C1op_SENHA, portal: true },
];
const browser = await chromium.launch({ channel: 'chrome', headless: false, args: ['--start-maximized'] });
for (const c of CONTAS) {
  const ctx = await browser.newContext(c.campo ? { viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true } : { viewport: null });
  const page = await ctx.newPage();
  try {
    await page.goto(`${c.url}/login`, { waitUntil: 'domcontentloaded', timeout: 90000 }); await page.waitForTimeout(c.campo ? 15000 : 4000);
    const email = page.locator('input[type=email]:not([disabled])').first(), senha = page.locator('input[type=password]:not([disabled])').first();
    await email.fill(c.email); await senha.fill(c.senha || ''); await senha.press('Enter');
    await page.waitForTimeout(8000);
    let estado = 'logado';
    if (c.portal && await page.locator('input[maxlength="6"], input[name=emailCode]').count()) estado = 'aguardando código MFA do Gmail';
    if (c.campo) {
      const v = page.getByText(/vincular este dispositivo/i); if (await v.count()) { await v.click(); await page.waitForTimeout(6000); }
      if (page.url().includes('/terms')) estado = 'aceitar os termos na tela';
    }
    if (page.url().includes('/login') && estado === 'logado') estado = 'não entrou (ver mensagem na tela)';
    if (estado === 'logado' && c.destino) await page.goto(`${c.url}${c.destino}`, { waitUntil: 'domcontentloaded' }).catch(() => {});
    console.log(`${c.nome}: ${estado}`);
  } catch (e) { console.log(`${c.nome}: erro ${e.message.split('\n')[0]}`); }
}
console.log('PRONTO: janelas abertas. Feche o Chrome para encerrar.');
browser.on('disconnected', () => process.exit(0));
await new Promise(() => {});
