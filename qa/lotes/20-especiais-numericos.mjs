// Lote 20 (18/11): caracteres especiais de ponta a ponta e campos numéricos do app de campo.
import fs from 'node:fs';
const f = 'qa/data.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
const put = (col, item) => { const i = d[col].findIndex(x => x.id === item.id); i >= 0 ? (d[col][i] = item) : d[col].push(item); };
const E = 'evidencias/especiais', N = 'evidencias/numericos-campo';
put('achados', { id: 'BUG-29', tipo: 'Bug', severidade: 'MÉDIA', area: 'App de campo', perfil: 'Prestadora 1 (inspetor)', os: 'OS-14', ambiente: 'field-dev · Pixel 7 emulado · inspeção UT etapa 4',
  titulo: 'Campos numéricos do relatório de campo aceitam letras, negativos e valores absurdos, e o relatório pode ser salvo assim',
  passos: ['App de campo → INS-2026-0005-1 (UT) → etapa 4 Execução', "Digitar '-5', 'abc', '1e9', '12,7' e '99999999999' em Espessura nominal, Diâmetro externo e Temperatura da peça", 'Seguir até a Revisão'],
  esperado: 'Só números, faixa válida (espessura e diâmetro > 0), vírgula decimal aceita, mensagem no campo e bloqueio no envio',
  obtido: "Espessura nominal (campo numérico, mín. 0): '-5' fica inválido sem mensagem, '1e9' vira 1.000.000.000 e '99999999999' é aceito. Diâmetro externo e Temperatura são campos de texto: aceitam 'abc', '1e9' e '12,7'. Com -5 em tudo, 'Salvar relatório na fila' continua habilitado",
  frequencia: '1 de 1 (não sincronizado)', evidencias: [`${N}/02-etapa4-valores-invalidos.png`, `${N}/03-revisao-com-negativos.png`, `${N}/resultado.json`] });
put('achados', { id: 'INC-37', tipo: 'Inconsistência', prioridade: 'BAIXA', area: 'App de campo', perfil: 'Todos (campo)', ambiente: 'field-dev · 18/11/2026 ~11:50',
  titulo: 'App de campo levou 36 s para abrir a tela de login (informativo: performance está fora do escopo)',
  passos: ['Abrir https://field-dev.inspemax.com/login num celular emulado'], esperado: 'Abrir em poucos segundos (em 17/11 abria na hora)',
  obtido: "Página respondeu em 0,4 s, mas o DOM só ficou pronto após 35,8 s; vários testes expiraram com o tempo padrão de 30 s. O HTML responde em ~3 s (curl). Registrado só como observação de disponibilidade",
  evidencias: [`${N}/01-etapa4.png`] });
put('cenarios', { id: 'CT-53', area: 'Solicitações e OS', titulo: 'Caracteres especiais de ponta a ponta (acentos, emoji, aspas, <b>, <img onerror>, <script>, SQL, japonês, árabe)', perfil: 'Cliente 1 / Prestadora 2', resultado: 'OK: valores idênticos no campo, no payload, na fila e no portal; HTML exibido como texto; nenhum alert() executado (sem XSS)', achados: [], evidencias: [`${E}/1-cliente/03-revisao.png`, `${E}/2-prestadora/03-detalhe-prestadora.png`, `${E}/resultado.json`] });
put('cenarios', { id: 'CT-54', area: 'App de campo', titulo: 'Campos numéricos do relatório (negativo, letras, notação científica, vírgula, valor enorme)', perfil: 'Prestadora 1', resultado: 'Falhou: sem validação útil; salva com valores inválidos', achados: ['BUG-29', 'INC-37'], evidencias: [`${N}/02-etapa4-valores-invalidos.png`] });
const fl = JSON.parse(fs.readFileSync('qa/fluxo-os.json', 'utf8'));
const p21 = fl.passos.find(p => p.n === 21); if (!p21.achados.includes('BUG-29')) p21.achados += ', BUG-29'; p21.validar = 'Obrigatórios, campos numéricos (faixa e letras), fotos, sem sinal, fila, sincronização';
const p4 = fl.passos.find(p => p.n === 4); p4.validar += '; caracteres especiais/HTML (CT-53: ok)';
fs.writeFileSync('qa/fluxo-os.json', JSON.stringify(fl, null, 2));
fs.writeFileSync(f, JSON.stringify(d, null, 2));
console.log(d.achados.length, d.cenarios.length);
