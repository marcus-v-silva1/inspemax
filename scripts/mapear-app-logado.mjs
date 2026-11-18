// Login da prestadora no app e mapeamento de todas as telas do menu (print + texto + campos).
// Uso: node scripts/mapear-app-logado.mjs <n> [--mobile]
import { abrir, URLS } from './lib.mjs';
import fs from 'node:fs';
const env = Object.fromEntries(fs.readFileSync('.env.local', 'utf8').split('\n').filter(l => l.includes('=')).map(l => l.split(/=(.*)/s).slice(0, 2)));
const [n, flag] = process.argv.slice(2);
const mobile = flag === '--mobile';
const { page, snap, fim } = await abrir(`evidencias/mapeamento/app-prestadora${n}${mobile ? '-mobile' : ''}`, { mobile });

await page.goto(`${URLS.app}/login`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(4000);
await page.locator('button[title="Português"]').click().catch(() => {});
await page.locator('input[type=email]').fill(`marvmms+inspemax-p${n}@gmail.com`);
await page.locator('input[type=password]').fill(env[`P${n}_SENHA`]);
await page.locator('input[type=password]').press('Enter');
await page.waitForTimeout(6000);
let d = await snap('apos-login');
console.log('LOGIN', d.url, d.texto.replace(/\s+/g, ' ').slice(0, 300));
if (d.url.includes('/login')) { console.log('NÃO LOGOU'); await fim(); process.exit(1); }

if (mobile) { await page.locator('ion-menu-button, [aria-label*=menu i]').first().click().catch(() => {}); await page.waitForTimeout(1000); }
// rotas do menu lateral
const rotas = await page.evaluate(() => [...new Set([...document.querySelectorAll('a[href], [routerlink], ion-item[href]')]
  .map(e => e.getAttribute('href') || e.getAttribute('routerlink')).filter(h => h && h.startsWith('/') && !h.includes('logout')))]);
console.log('ROTAS', rotas.join(' '));
fs.writeFileSync(`evidencias/mapeamento/app-prestadora${n}${mobile ? '-mobile' : ''}/rotas.json`, JSON.stringify(rotas, null, 1));
// menu Ionic sem href: clica por texto
const MENU = ['Dashboard', 'Fila de OS', 'Ordens de Serviço', 'Tarefas', 'Calendário', 'Clientes', 'Usuários', 'Equipe', 'Equipamentos', 'Tickets de Suporte', 'Auditoria', 'Configurações'];
const mapa = [];
for (const item of MENU) {
  if (mobile) { await page.locator('ion-menu-button').first().click().catch(() => {}); await page.waitForTimeout(800); }
  const ok = await page.locator('ion-item', { hasText: item }).first().click({ timeout: 5000, force: true }).then(() => true).catch(() => false);
  await page.waitForTimeout(3500);
  d = await snap(item.normalize('NFD').replace(/[^\w]+/g, '_'));
  mapa.push({ item, ok, url: d.url });
  console.log('=====', item, ok, d.url, '|', d.texto.split('Configurações').slice(1).join(' ').replace(/\s+/g, ' ').slice(0, 250));
}
fs.writeFileSync(`evidencias/mapeamento/app-prestadora${n}${mobile ? '-mobile' : ''}/menu.json`, JSON.stringify(mapa, null, 1));
await fim();
