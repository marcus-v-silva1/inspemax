// Isolamento entre empresas: abre registros de outra empresa pela URL e registra o que aparece.
import { abrir, URLS } from './lib.mjs';
import { loginPortal, escolherPrestadora, env } from './lib-portal.mjs';
import { loginApp } from './lib-app.mjs';
import fs from 'node:fs';
const res = [];
const vaza = (t, marcas) => marcas.filter(m => t.includes(m));

{ // 1) Cliente 1 abre para edição a solicitação SOL-2026-0004 do Cliente 2
  const { page, snap, fim } = await abrir('evidencias/isolamento/c1-abre-solicitacao-c2');
  await loginPortal(page, snap, 1); await escolherPrestadora(page, snap, 'QA Runbox Prestadora Um Ltda');
  await page.goto(`${URLS.portal}/solicitar-os?edit=b30898bf-27a1-4e36-b07e-b1fdd1aed99b`, { waitUntil: 'networkidle' }); await page.waitForTimeout(3000);
  const d = await snap('resultado');
  const v = vaza(d.texto + JSON.stringify(await page.locator('input, textarea').evaluateAll(es => es.map(e => e.value))), ['TAG-OS-09', 'Vaso de pressão OS-09', 'Cliente Dois', 'Planta QA Cliente 2']);
  res.push({ teste: 'Cliente 1 abre solicitação do Cliente 2 (?edit=id)', vazou: v, erros: d.erros });
  await fim();
}
{ // 2) Prestadora 2 abre a solicitação SOL-2026-0001 da Prestadora 1
  const { page, snap, fim } = await abrir('evidencias/isolamento/p2-abre-solicitacao-p1');
  await loginApp(page, snap, 2);
  await page.goto(`${URLS.app}/solicitacoes-os?requestId=384f0011-72e6-48a1-8378-74cd1cf18f12`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(6000);
  const d = await snap('resultado');
  res.push({ teste: 'Prestadora 2 abre solicitação da Prestadora 1 (?requestId=)', vazou: vaza(d.texto, ['TAG-OS-02', 'Vaso de pressão OS-02', 'ASME V Art. 4']), erros: d.erros });
  await fim();
}
{ // 3) Prestadora 2 abre no app de campo a inspeção INS-2026-0001-1 da Prestadora 1
  const { page, snap, fim } = await abrir('evidencias/isolamento/p2-campo-abre-inspecao-p1', { mobile: true, state: '.auth/field-p2.json' });
  await page.goto(`${URLS.field}/tabs/home`, { waitUntil: 'networkidle' }); await page.waitForTimeout(3000);
  if (page.url().includes('/login')) {
    await page.locator('input[type=email]').fill('marvmms+inspemax-p2@gmail.com');
    await page.locator('input[type=password]').fill(env().P2_SENHA);
    await page.getByRole('button', { name: /entrar/i }).last().click(); await page.waitForTimeout(7000);
  }
  await page.goto(`${URLS.field}/tabs/inspections/3b9a7647-f40a-487d-a8df-9c534d789440`, { waitUntil: 'networkidle' }); await page.waitForTimeout(5000);
  const d = await snap('resultado');
  res.push({ teste: 'Prestadora 2 abre inspeção da Prestadora 1 no app de campo', vazou: vaza(d.texto, ['INS-2026-0001-1', 'Cliente Um', 'TAG-OS-02', 'OS-2026-0001']), url: d.url, erros: d.erros });
  await fim();
}
fs.writeFileSync('evidencias/isolamento/resultado.json', JSON.stringify(res, null, 1));
console.log('RESULTADO', JSON.stringify(res, null, 1));
