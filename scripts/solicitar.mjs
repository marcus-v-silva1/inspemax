// Cliente abre as solicitações da matriz para uma prestadora (RT, UT, MT), com evidência de cada etapa.
// Uso: node scripts/solicitar.mjs <cliente 1|2> <prestadora 1|2>
import { abrir, URLS } from './lib.mjs';
import { loginPortal, escolherPrestadora } from './lib-portal.mjs';
import fs from 'node:fs';
const [c, p] = process.argv.slice(2).map(Number);
const PREST = { 1: 'QA Runbox Prestadora Um Ltda', 2: 'QA Runbox Prestadora Dois Ltda' };
const base = (c - 1) * 6 + (p - 1) * 3; // OS-01..12 na ordem da matriz
const { page, snap, fim } = await abrir(`evidencias/os/solicitacoes-c${c}-p${p}`);
await loginPortal(page, snap, c);
await escolherPrestadora(page, snap, PREST[p]);
const main = page.locator('main');
const proximo = async () => { const b = main.getByRole('button', { name: /next|próximo|siguiente/i }).first(); if (await b.isDisabled()) return false; await b.click(); await page.waitForTimeout(1500); return true; };
const resultado = [];

for (const [i, tec] of ['RT', 'UT', 'MT'].entries()) {
  const os = `OS-${String(base + i + 1).padStart(2, '0')}`;
  await page.goto(`${URLS.portal}/solicitar-os`, { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
  await main.locator('select[name=unitId]').selectOption({ index: 1 });
  const t = await main.locator('input[type=text], textarea').all();
  const vals = [`TAG-${os}`, `Vaso de pressão ${os}`, 'Área de testes QA', `[QA Runbox] ${os} · ${tec} · Cliente ${c} → Prestadora ${p}. Inspeção de solda circunferencial.`];
  for (const [k, el] of t.entries()) await el.fill(vals[k] ?? 'QA');
  await main.locator('select[name=orderType]').selectOption({ index: 5 }); // Inspection / verification
  await main.locator('input[type=date]').fill('2026-12-15');
  await snap(`${os}-etapa1`);
  if (!(await proximo())) { resultado.push({ os, tec, status: 'Bloqueada', obs: 'Next desabilitado na etapa 1' }); continue; }
  // etapa 2: técnica
  const chip = main.getByText(new RegExp(`^${tec}$`)).first();
  if (!(await chip.count())) {
    await snap(`${os}-sem-${tec}`);
    resultado.push({ os, tec, status: 'Bloqueada', obs: `Técnica ${tec} não aparece na etapa 2 (só ${(await main.innerText()).match(/NDT technique\(s\) \*\s*([\s\S]*?)Standard/)?.[1]?.replace(/\s+/g, ' ').trim() ?? '?'})` });
    continue;
  }
  await chip.click();
  await main.locator('input[type=text]').first().fill(tec === 'UT' ? 'ASME V Art. 4' : tec === 'MT' ? 'ASME V Art. 7' : 'ASME V Art. 2');
  await main.locator('select').first().selectOption({ index: 1 });
  await snap(`${os}-etapa2`);
  if (!(await proximo())) { resultado.push({ os, tec, status: 'Bloqueada', obs: 'Next desabilitado na etapa 2' }); continue; }
  await snap(`${os}-etapa3`);
  if (!(await proximo())) { resultado.push({ os, tec, status: 'Bloqueada', obs: 'Next desabilitado na etapa 3 (documentos)' }); continue; }
  await snap(`${os}-etapa4-revisao`);
  for (const cb of await main.locator('input[type=checkbox]').all()) await cb.check();
  const enviar = main.getByRole('button', { name: /send request|enviar solicitação|enviar solicitud|submit/i }).last();
  await enviar.click(); await page.waitForTimeout(4000);
  const d = await snap(`${os}-enviada`);
  const txt = (await main.innerText().catch(() => d.texto)).replace(/\s+/g, ' ');
  resultado.push({ os, tec, status: /error|erro|falha|could not|não foi/i.test(txt) ? 'Erro no envio' : 'Solicitada', obs: txt.slice(0, 200), url: d.url });
}
fs.writeFileSync(`evidencias/os/solicitacoes-c${c}-p${p}/resultado.json`, JSON.stringify(resultado, null, 1));
console.log('RESULTADO', JSON.stringify(resultado, null, 1));
await fim();
