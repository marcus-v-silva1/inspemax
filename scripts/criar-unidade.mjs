// Cria a unidade/planta do cliente (pré-requisito da solicitação de OS), testando salvar vazio antes.
// Uso: node scripts/criar-unidade.mjs <n>
import { abrir, URLS } from './lib.mjs';
import { loginPortal, escolherPrestadora } from './lib-portal.mjs';
const n = process.argv[2];
const { page, snap, fim } = await abrir(`evidencias/cadastros/unidade-cliente${n}`);
await loginPortal(page, snap, n);
await escolherPrestadora(page, snap, 'QA Runbox Prestadora Um Ltda');
await page.goto(`${URLS.portal}/unidades-plantas`, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: /^New unit \/ plant$|^Nova unidade/i }).click();
await page.waitForTimeout(1500);
await snap('modal-vazio');
const modal = page.locator('[role=dialog], .modal, dialog').filter({ has: page.locator('input') }).last();
// rótulo de cada input = texto do label/elemento anterior
const campos = await modal.locator('input, select, textarea').evaluateAll(es => es.map(e => {
  const lab = e.labels?.[0]?.innerText || e.closest('label, .field, .form-group, div')?.querySelector('label, span')?.innerText || e.placeholder || '';
  return { tag: e.tagName, type: e.type, lab: lab.trim().split('\n')[0], ph: e.placeholder, req: e.required, aria: e.getAttribute('aria-label') };
}));
console.log('CAMPOS', JSON.stringify(campos));
await modal.getByRole('button', { name: /save|salvar|guardar/i }).click(); await page.waitForTimeout(1500);
let d = await snap('salvar-vazio');
console.log('VAZIO:', (await modal.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 700));
const valores = { code: `QA-C${n}-U1`, name: `Planta QA Cliente ${n}`, city: 'Belém', state: 'PA', contact: `Testador Cliente ${n}`, email: `marvmms+inspemax-c${n}@gmail.com`, phone: '+55 91 98888-0000', zip: '66000-000', address: 'Rua de Teste, 100' };
const inputs = await modal.locator('input:not([type=checkbox]):not([type=hidden]), textarea').all();
for (const [i, inp] of inputs.entries()) {
  const lab = (campos[i]?.lab + ' ' + (campos[i]?.ph || '')).toLowerCase();
  const v = /postal|zip|cep/.test(lab) ? valores.zip : /number|número/.test(lab) ? '100' : /street|rua|logradouro/.test(lab) ? 'Rua de Teste'
    : /district|bairro/.test(lab) ? 'Centro' : /time zone|fuso/.test(lab) ? 'America/Belem' : /code|código/.test(lab) ? valores.code : /e-?mail/.test(lab) ? valores.email : /phone|telefone/.test(lab) ? valores.phone : /city|cidade/.test(lab) ? valores.city
    : /state|uf|estado/.test(lab) ? valores.state : /zip|cep/.test(lab) ? valores.zip : /address|endereço/.test(lab) ? valores.address : /contact|contato|responsável/.test(lab) ? valores.contact : valores.name;
  await inp.fill(v).catch(() => {});
}
await snap('preenchido');
await modal.getByRole('button', { name: /save|salvar|guardar/i }).click(); await page.waitForTimeout(3000);
d = await snap('resultado');
console.log('RESULTADO:', (await page.locator('main').innerText()).replace(/\s+/g, ' ').slice(0, 600));
await fim();
