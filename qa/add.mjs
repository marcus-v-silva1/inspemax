// Registra/atualiza itens no data.json direto (sem servidor). Uso: node qa/add.mjs <colecao> <arquivo.json com array>
import fs from 'node:fs';
import path from 'node:path';
const DB = path.join(import.meta.dirname, 'data.json');
const [col, arq] = process.argv.slice(2);
const d = fs.existsSync(DB) ? JSON.parse(fs.readFileSync(DB, 'utf8')) : { achados: [], os: [], cenarios: [], contas: [] };
for (const item of JSON.parse(fs.readFileSync(arq, 'utf8'))) {
  const i = d[col].findIndex(x => x.id === item.id);
  i >= 0 ? (d[col][i] = { ...d[col][i], ...item }) : d[col].push(item);
}
fs.writeFileSync(DB, JSON.stringify(d, null, 2));
console.log(col, d[col].length);
