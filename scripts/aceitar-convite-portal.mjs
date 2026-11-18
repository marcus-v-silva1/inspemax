// Usuário convidado no portal: testa o token antigo (reenvio) e ativa com o novo. Uso: node scripts/aceitar-convite-portal.mjs <alias>
import { abrir, URLS } from './lib.mjs';
import { env } from './lib-portal.mjs';
const alias = process.argv[2];
const e = env();
const { page, snap, fim } = await abrir(`evidencias/perfis/ativacao-${alias}`);
for (const [nome, tok] of [['token-antigo', e[`${alias}_TOKEN_ANTIGO`]], ['token-novo', e[`${alias}_TOKEN`]]]) {
  await page.goto(`${URLS.portal}/accept-invite?token=${tok}`, { waitUntil: 'networkidle' }); await page.waitForTimeout(2500);
  const d = await snap(`${nome}-abertura`);
  const t = d.texto.replace(/\s+/g, ' ');
  console.log(`${nome.toUpperCase()}:`, t.slice(0, 500), '| erros', JSON.stringify(d.erros ?? []).slice(0, 200));
  const pw = page.locator('input[type=password]');
  if (!(await pw.count())) continue;
  if (nome === 'token-antigo') { console.log('TOKEN ANTIGO AINDA ABRE O FORMULÁRIO'); continue; }
  for (let i = 0; i < await pw.count(); i++) await pw.nth(i).fill(e[`${alias}_SENHA`]);
  for (const cb of await page.locator('input[type=checkbox]').all()) await cb.check();
  await snap(`${nome}-preenchido`);
  await page.getByRole('button', { name: /accept|aceitar|ativar|activate|confirm|criar|set password|definir/i }).last().click();
  await page.waitForTimeout(5000);
  const r = await snap(`${nome}-resultado`);
  console.log('RESULTADO:', r.url, r.texto.replace(/\s+/g, ' ').slice(0, 400));
}
await fim();
