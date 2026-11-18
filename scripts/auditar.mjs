// Auditoria do painel de QA: evidências existentes, campos obrigatórios por tipo (seção 8 da proposta) e referências cruzadas.
// Uso: node scripts/auditar.mjs
import fs from 'node:fs';
const d = JSON.parse(fs.readFileSync('qa/data.json', 'utf8'));
const out = [];
const log = (k, v) => { out.push(`${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`); };

// 1. evidências
const semEv = [...d.achados, ...d.os].filter(x => !x.evidencias?.length).map(x => x.id);
const faltando = [...d.achados, ...d.os, ...d.cenarios].flatMap(x => (x.evidencias || []).filter(p => !fs.existsSync(p)).map(p => `${x.id}:${p}`));
const soLog = d.achados.filter(a => a.evidencias?.length && a.evidencias.every(p => !/\.(png|jpe?g)$/i.test(p))).map(a => a.id);
log('1a sem evidência', semEv); log('1b evidência inexistente', faltando); log('1c só log, sem imagem', soLog);

// 2. campos por tipo (proposta: BUG = área, perfil, OS, severidade, ambiente, passos, esperado, obtido, evidência, frequência; MEL = área, hoje, sugestão, ganho)
const req = { Bug: ['area', 'perfil', 'severidade', 'ambiente', 'passos', 'esperado', 'obtido', 'frequencia'], Melhoria: ['area', 'hoje', 'sugestao', 'ganho'] };
const faltam = {};
for (const a of d.achados) {
  const r = req[a.tipo] || ['area', 'perfil', 'ambiente', 'passos', 'esperado', 'obtido'];
  const f = r.filter(k => !a[k] || (Array.isArray(a[k]) && !a[k].length));
  if (f.length) faltam[a.id] = f;
}
log('2a campos faltando', faltam);
log('2b não-bug com severidade (proposta: só bug recebe)', d.achados.filter(a => a.tipo !== 'Bug' && a.severidade).map(a => `${a.id}=${a.severidade}`));
log('2c texto com severidade acima de BAIXA (proposta: texto = BAIXA)', d.achados.filter(a => /Tradução|Digitação/.test(a.tipo) && a.severidade && a.severidade !== 'BAIXA').map(a => `${a.id}=${a.severidade}`));

// 3. referências cruzadas
const ids = new Set(d.achados.map(a => a.id));
const citados = new Set(d.cenarios.flatMap(c => c.achados || []));
log('3a cenário cita achado inexistente', [...citados].filter(x => !ids.has(x)));
log('3b achado sem cenário', [...ids].filter(x => !citados.has(x)));
log('3c cenários sem resultado final', d.cenarios.filter(c => /pendente/i.test(c.resultado)).map(c => c.id));
log('3d OS sem status/impedimento', d.os.filter(o => !o.status || (!/Bloque|Pendente/.test(o.status) && !o.impedimento)).map(o => o.id));
const dup = d.achados.map(a => a.id).filter((x, i, arr) => arr.indexOf(x) !== i); log('3e ids duplicados', dup);

console.log(out.join('\n'));
