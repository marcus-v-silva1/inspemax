// Checagem complementar de idioma por marcas inequívocas no texto salvo de cada tela (evidencias/i18n/*/NN-<lang>-*.json):
// em EN/ES, qualquer "ç/ã/õ/-ção/-ções" é português vazado; em PT/EN, "ñ/-ción/-ciones" é espanhol vazado.
// Uso: node scripts/i18n-marcas.mjs <pasta>   (ex.: evidencias/i18n/app-p2)
import fs from 'node:fs';
import path from 'node:path';
const pasta = process.argv[2];
const IGN = /QA Runbox|Testador|Inspemax|@|Planta|TAG-|SOL-|OS-20|INS-20|WO-20|\[QA|Ç ã é|ação ÇÃÕ|Vaso de pressão|Área de testes|Tubulação|Linha de vapor|Bomba P-|Tanque T-|Ativo limite|Descrição limite|Inspeção de solda|Rejeitada|Reabertura|Cancelamento de teste|espessura nominal|Português|Español|English|BR Português|🇧🇷/;
const PT = /[çãõ]|ção\b|ções\b/i, ES = /ñ|ción\b|ciones\b/i;
const out = {};
for (const f of fs.readdirSync(pasta).filter(f => /^\d+-(pt|en|es|atual)-.*\.json$/.test(f))) {
  const [, lang, tela] = f.match(/^\d+-(pt|en|es|atual)-(.*)\.json$/);
  const linhas = [...new Set(JSON.parse(fs.readFileSync(path.join(pasta, f), 'utf8')).texto.split('\n').map(s => s.trim()).filter(s => s && !IGN.test(s)))];
  const vaz = linhas.filter(l => (lang !== 'pt' && lang !== 'atual' && PT.test(l)) || ((lang === 'pt' || lang === 'en' || lang === 'atual') && ES.test(l)));
  (out[lang] ??= {})[tela] = vaz.map(l => l.slice(0, 90));
}
fs.writeFileSync(path.join(pasta, 'marcas.json'), JSON.stringify(out, null, 1));
for (const [lang, telas] of Object.entries(out)) for (const [t, v] of Object.entries(telas)) if (v.length) console.log(`${lang} · ${t}: ${v.length} → ${v.slice(0, 6).join(' ; ')}`);
