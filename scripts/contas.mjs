// Contas de teste (dados fictícios). E-mails: aliases do Gmail do testador, autorizados por ele.
// Senhas NÃO ficam aqui: vão em .env.local (fora do painel).
export function cnpj(seed) {
  const b = String(seed).padStart(8, '0').slice(0, 8).split('').map(Number).concat([0, 0, 0, 1]);
  const dv = (arr, pesos) => { const r = arr.reduce((s, d, i) => s + d * pesos[i], 0) % 11; return r < 2 ? 0 : 11 - r; };
  b.push(dv(b, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]));
  b.push(dv(b, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]));
  const s = b.join('');
  return `${s.slice(0, 2)}.${s.slice(2, 5)}.${s.slice(5, 8)}/${s.slice(8, 12)}-${s.slice(12)}`;
}
// self-check com CNPJ válido conhecido (11.222.333/0001-81)
if (cnpj(11222333) !== '11.222.333/0001-81') throw new Error('cnpj dv errado');

const mail = tag => `marvmms+inspemax-${tag}@gmail.com`;
export const CONTAS = {
  prestadora1: { empresa: 'QA Runbox Prestadora Um Ltda', fantasia: 'QA Prest 1', cnpj: cnpj(48213907), admin: 'Testador Prestadora Um', email: mail('p1') },
  prestadora2: { empresa: 'QA Runbox Prestadora Dois Ltda', fantasia: 'QA Prest 2', cnpj: cnpj(48213915), admin: 'Testador Prestadora Dois', email: mail('p2') },
  cliente1: { empresa: 'QA Runbox Cliente Um Ltda', cnpj: cnpj(57390214), admin: 'Testador Cliente Um', email: mail('c1') },
  cliente2: { empresa: 'QA Runbox Cliente Dois Ltda', cnpj: cnpj(57390222), admin: 'Testador Cliente Dois', email: mail('c2') },
};
