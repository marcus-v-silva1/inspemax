// Prestadora cadastra um cliente sem portal (cliente "não cadastrado" da matriz) pelo assistente de 5 etapas.
// Uso: node scripts/criar-cliente-avulso.mjs <n>
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
import { cnpj } from './contas.mjs';
const n = process.argv[2];
const CNPJ = cnpj(n === '1' ? 69120435 : 69120443);
const { page, snap, fim } = await abrir(`evidencias/cadastros/cliente-avulso-p${n}`);
await loginApp(page, snap, n);
await page.goto(`${URLS.app}/clientes`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
await page.locator('ion-button, button, a, [role=button]').filter({ hasText: /Novo cliente/i }).first().click(); await page.waitForTimeout(4000);
const c = () => page.locator('ion-content').last();
const vals = { cnpj: CNPJ, nome: `QA Runbox Cliente Avulso P${n} Ltda`, email: `marvmms+inspemax-avulso${n}@gmail.com` };
for (let et = 1; et <= 6; et++) {
  const t = (await c().innerText()).replace(/\s+/g, ' ');
  // preenche inputs vazios visíveis pelo rótulo
  for (const inp of await c().locator('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]), textarea').all()) {
    if (!(await inp.isVisible()) || (await inp.inputValue()) !== '') continue;
    const lab = (await inp.evaluate(e => (e.closest('ion-item, label, .field, ion-col, div')?.innerText || e.placeholder || '').split('\n')[0])).toLowerCase();
    const v = /cnpj|documento/.test(lab) ? vals.cnpj : /e-?mail/.test(lab) ? vals.email : /telefone|phone/.test(lab) ? '+55 91 97777-0000'
      : /cep/.test(lab) ? '66010-000' : /número|numero/.test(lab) ? '200' : /cidade/.test(lab) ? 'Belém' : /estado|uf/.test(lab) ? 'PA'
      : /bairro/.test(lab) ? 'Centro' : /código|codigo/.test(lab) ? `AV-P${n}` : /rua|logradouro|endereço/.test(lab) ? 'Av. de Teste' : vals.nome;
    await inp.fill(v).catch(() => {});
  }
  for (const s of await c().locator('select').all()) if ((await s.isVisible()) && (await s.inputValue()) === '') await s.selectOption({ index: 1 }).catch(() => {});
  // não convidar ao portal (cliente sem cadastro)
  const naoConvidar = c().getByText(/não convidar|sem convite|convidar depois|pular|agora não/i).first();
  if (/Convidar/.test(t) && await naoConvidar.count()) await naoConvidar.click().catch(() => {});
  await snap(`etapa-${et}`);
  const k = t.indexOf('Novo cliente');
  console.log(`== ETAPA ${et}: ${t.slice(k, k + 700)}`);
  const btn = c().locator('ion-button, button').filter({ hasText: /^\s*(Continuar|Verificar|Próximo|Criar cliente|Concluir|Salvar|Confirmar)/i }).last();
  if (!(await btn.count())) { console.log('SEM BOTÃO'); break; }
  const rot = (await btn.innerText()).trim();
  await btn.click(); await page.waitForTimeout(4000);
  if (/Criar|Concluir|Salvar|Confirmar/i.test(rot)) { await snap('final'); console.log('FINAL:', page.url(), (await c().innerText()).replace(/\s+/g, ' ').slice(0, 500)); break; }
}
await fim();
