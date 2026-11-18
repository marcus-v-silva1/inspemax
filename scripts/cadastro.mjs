// Cadastro de prestadora (app) ou cliente (portal) com testes de validação antes do envio válido.
// Uso: node scripts/cadastro.mjs prestadora|cliente <n> [--so-validar]
import { abrir, URLS } from './lib.mjs';
import { CONTAS, cnpj } from './contas.mjs';

const [tipo, n, flag] = process.argv.slice(2);
const conta = CONTAS[`${tipo}${n}`];
const { page, snap, fim } = await abrir(`evidencias/cadastro/${tipo}${n}`);
const campo = name => page.locator(`[formcontrolname="${name}"] input, input[formcontrolname="${name}"], select[formcontrolname="${name}"], [name="${name}"]`).first();
const preencher = async (vals) => { for (const [k, v] of Object.entries(vals)) { const c = campo(k); if (await c.count()) { await c.fill(''); await c.fill(v); } else console.log('sem campo', k); } };

if (tipo === 'prestadora') {
  await page.goto(`${URLS.app}/login`); await page.waitForTimeout(3000);
  await page.locator('button[title="Português"]').click(); await page.waitForTimeout(800);
  await page.goto(`${URLS.app}/register-company`); await page.waitForTimeout(3000);
} else {
  await page.goto(`${URLS.portal}/signup`, { waitUntil: 'networkidle' });
}
const enviar = page.getByRole('button', { name: /enviar para análise|solicitar acesso$/i }).first();
const dados = tipo === 'prestadora'
  ? { companyName: conta.empresa, document: conta.cnpj, tradeName: conta.fantasia, companyEmail: conta.email, phone: '+55 91 99999-0000', adminName: conta.admin, adminEmail: conta.email }
  : { customerName: conta.empresa, cnpj: conta.cnpj, administratorName: conta.admin, administratorEmail: conta.email };

await snap('vazio');
await enviar.click().catch(e => console.log(e.message)); await snap('envio-vazio');
await preencher({ ...dados, [tipo === 'prestadora' ? 'document' : 'cnpj']: '11.111.111/1111-11', [tipo === 'prestadora' ? 'adminEmail' : 'administratorEmail']: 'email-invalido@', [tipo === 'prestadora' ? 'companyName' : 'customerName']: 'X'.repeat(300) + ' <b>tag</b>' });
await enviar.click().catch(e => console.log(e.message)); await snap('invalidos');
if (flag !== '--so-validar') {
  await preencher(dados);
  await snap('preenchido');
  await enviar.click();
  await page.getByText(/Carregando|Enviando/).first().waitFor({ state: 'hidden', timeout: 60000 }).catch(() => console.log('loading > 60s'));
  await page.waitForTimeout(1500);
  const d = await snap('resultado');
  console.log('RESULTADO:', d.url, '\n', d.texto.slice(0, 800));
}
await fim();
