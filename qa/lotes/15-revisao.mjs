// Revisão de 18/11: alinha os achados ao formato da proposta (seções 7 e 8) e corrige o que a conferência das evidências mostrou.
import fs from 'node:fs';
const f = 'qa/data.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
const A = id => d.achados.find(a => a.id === id);
const C = id => d.cenarios.find(c => c.id === id);
const EMAILS = 'evidencias/onboarding-email/emails-inspemax-17-11-2026.txt';

// seção 7: só bug recebe severidade; nos demais o valor vira "prioridade sugerida"
for (const a of d.achados) if (a.tipo !== 'Bug' && a.severidade) { a.prioridade = a.severidade; delete a.severidade; }

// seção 8: frequência em todo bug
const freq = { 'BUG-03': 'Sempre (2 de 2 cadastros)', 'BUG-08': '1 de 1', 'BUG-09': 'Sempre (1366px)', 'BUG-12': '8 de 8 solicitações', 'BUG-16': '10 de 10 planejamentos de inspeção',
  'BUG-17': '1 de 1 (OS-02 comparada nos dois apps)', 'BUG-20': '1 de 1', 'BUG-21': '1 de 1',
  'BUG-06': '3 de 4 tentativas (Cliente 1 ativou; Cliente 2 falhou nas 3)', 'BUG-07': '3 de 4 tentativas (Cliente 1 mostrou a mensagem certa; Cliente 2 não, nas 3)' };
for (const [id, v] of Object.entries(freq)) A(id).frequencia = v;

// seção 8: ganho em toda melhoria
const ganho = { 'MEL-01': 'Técnico recupera o acesso sozinho, sem depender do administrador', 'MEL-02': 'Menos contato por fora do sistema durante a liberação',
  'MEL-03': 'E-mails reconhecidos como do Inspemax (menos risco de irem para spam ou serem ignorados)', 'MEL-04': 'Menos tentativas e erros ao criar senha',
  'MEL-05': 'Cliente conclui a solicitação sem adivinhar o campo que falta', 'MEL-06': 'Resposta do cliente fica registrada no lugar certo e no histórico',
  'MEL-07': 'Cliente acompanha a execução sem precisar perguntar à prestadora' };
for (const [id, v] of Object.entries(ganho)) A(id).ganho = v;

// correções de conteúdo conferidas nas evidências
const t8 = A('TRA-08');
t8.titulo = 'Portal do Cliente 1 abre em inglês (seletor em English) apesar do cadastro em pt-BR; Cliente 2 vê em português';
t8.obtido = "Menu e telas em inglês ('Request work order', 'My requests', 'Units / Plants', 'Sign out') com o seletor marcando 'us English'. Cadastro e API do Cliente 1 usam language=pt-BR. Cliente 2, com a mesma configuração, vê o portal em português ('Unidades / Plantas', 'Salvar Unidade') — idioma inconsistente entre contas";
const b19 = A('BUG-19'); if (!b19.evidencias.includes(EMAILS)) b19.evidencias.push(EMAILS);
const i24 = A('INC-24'); if (!i24.evidencias.includes(EMAILS)) i24.evidencias.push(EMAILS);
const c27 = C('CT-27'); c27.resultado = 'OK: app abre offline, valores da etapa 4 continuam após recarregar, fila enviada 1 vez sem duplicar';
if (!c27.evidencias.includes('evidencias/field/relatorio-OS-03-offline/06-etapa-4-depois-reload.png')) c27.evidencias.splice(1, 0, 'evidencias/field/relatorio-OS-03-offline/04-etapa-4-antes-offline.png', 'evidencias/field/relatorio-OS-03-offline/06-etapa-4-depois-reload.png');

// todo achado ligado a um cenário
const liga = { 'CT-06': ['INC-02', 'MEL-01'], 'CT-07': ['INC-01', 'INC-11'], 'CT-16': ['TRA-06'], 'CT-33': ['TRA-08', 'TRA-12'] };
for (const [c, ids] of Object.entries(liga)) for (const id of ids) if (!C(c).achados.includes(id)) C(c).achados.push(id);

fs.writeFileSync(f, JSON.stringify(d, null, 2));
console.log('ok');
