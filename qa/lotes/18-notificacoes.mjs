// Lote 18 (18/11): notificações (app, portal, e-mail), detalhe da OS no portal, cancelamento e busca.
import fs from 'node:fs';
const f = 'qa/data.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
const put = (col, item) => { const i = d[col].findIndex(x => x.id === item.id); i >= 0 ? (d[col][i] = item) : d[col].push(item); };
const N = 'evidencias/notificacoes', G = 'evidencias/gaps';
put('achados', { id: 'INC-33', tipo: 'Inconsistência', prioridade: 'MÉDIA', area: 'Solicitações e OS', perfil: 'Cliente 1', os: 'OS-02', ambiente: 'portal-dev v0.0.287 · My work orders → View details',
  titulo: 'Detalhe da OS no portal: técnica vazia, sem pendências, datas sem hora e prazo diferente do app da prestadora',
  passos: ['Portal → My work orders → View details da WO-2026-0001', 'Comparar com a OS-2026-0001 no app da prestadora'],
  esperado: 'Técnica UT, pendência atual, datas com hora no fuso da unidade, mesmo prazo nos dois sistemas',
  obtido: "'TECHNIQUES' vazio (a inspeção abaixo diz Ultrasound); 'MAIN PENDING ITEM: No pending items at this stage' enquanto o app mostra 'Inspeção ainda está ativa'; 'PLANNED START/END 2026-11-18T00:00:00Z' (o plano era 08:00–17:00); 'DUE DATE 2026-12-15T00:00:00Z' enquanto o app mostra 14/12/2026. Nenhum campo editável: o cliente não altera dados técnicos (correto)",
  evidencias: [`${G}/portal-os-detalhe-e-cancelar-c1/03-os-detalhe.png`, 'evidencias/os/OS-02-app-apos-campo/02-os.png'] });
put('achados', { id: 'INC-34', tipo: 'Inconsistência', prioridade: 'MÉDIA', area: 'Solicitações e OS', perfil: 'Prestadora 1 / Cliente 1 (Operator)', ambiente: 'app-dev · portal-dev · central de notificações',
  titulo: 'Notificações faltando: cancelamento não avisa a prestadora, Operator do cliente não recebe nada, execução não avisa ninguém',
  passos: ['Cliente cancela a SOL-2026-0006', 'Ver o sino da Prestadora 1', 'Entrar como Operator do Cliente 1 → Notifications', 'Ver notificações depois da OS iniciada, relatório sincronizado e RDO'],
  esperado: 'Prestadora avisada do cancelamento; todos os usuários do cliente com acesso veem os eventos da empresa; aviso de início/execução da OS',
  obtido: "Sino da P1 tem 'Nova solicitação de OS' da SOL-2026-0006, mas nada sobre o cancelamento (a solicitação some da fila). Operator: 'Total notifications 0'. Nenhuma notificação de OS iniciada, relatório sincronizado ou RDO, em nenhum dos lados. Ver a matriz de notificações (seção 12)",
  evidencias: [`${N}/app-p1/02-lista-1.png`, `${N}/portal-c1op/03-prestadora1-notificacoes.png`, `${N}/portal-c1/03-prestadora1-notificacoes.png`] });
put('achados', { id: 'TRA-16', tipo: 'Tradução', prioridade: 'BAIXA', area: 'Solicitações e OS', perfil: 'Cliente 1', ambiente: 'portal-dev v0.0.287 · Cancel request',
  titulo: "Diálogo de cancelamento mistura idiomas: 'CANCELAR | CANCEL REQUEST'", passos: ['My requests → Cancel numa solicitação enviada'],
  esperado: 'Um só idioma', obtido: "'Cancel request · Enter the cancellation reason · CANCELAR · CANCEL REQUEST'", evidencias: [`${G}/portal-os-detalhe-e-cancelar-c1/04-cancelar-dialogo.png`] });
const i24 = d.achados.find(a => a.id === 'INC-24');
if (!i24.obtido.includes('Dentro do sistema')) i24.obtido += ". Dentro do sistema a prestadora recebe 'Nova solicitação de OS' e 'Solicitação de OS reaberta', e o cliente recebe aceite, OS criada, pedido de informação e rejeição — a falta é só de e-mail nesses eventos (matriz na seção 12)";
i24.evidencias = [...new Set([...i24.evidencias, 'evidencias/onboarding-email/12-gmail-inspemax-ate-18-11.jpg', `${N}/app-p1/notificacoes.txt`])];

put('cenarios', { id: 'CT-46', area: 'Navegação geral', titulo: 'Central de notificações do app (P1 e P2, todas as páginas) e do portal (C1, C2 e Operator, por prestadora) + e-mails até 18/11', perfil: 'Todos', resultado: 'Matriz de 21 eventos: 9 com e-mail, 7 com aviso no sistema, 6 sem aviso nenhum', achados: ['INC-24', 'INC-34', 'BUG-19'], evidencias: [`${N}/app-p1/02-lista-1.png`, `${N}/app-p1/05-pagina-2.png`, `${N}/portal-c2/03-prestadora1-notificacoes.png`, 'evidencias/onboarding-email/12-gmail-inspemax-ate-18-11.jpg'] });
put('cenarios', { id: 'CT-47', area: 'Solicitações e OS', titulo: 'Cliente cancela solicitação enviada (SOL-2026-0006) e prestadora confere', perfil: 'Cliente 1 / Prestadora 1', resultado: "OK: Canceled no portal, 'Cancelada' em Processadas; sem notificação à prestadora", achados: ['INC-34', 'TRA-16'], evidencias: [`${G}/portal-os-detalhe-e-cancelar-c1/05-cancelada.png`, `${G}/app-filtros-p1/02-fila-processadas.png`] });
put('cenarios', { id: 'CT-48', area: 'Solicitações e OS', titulo: 'Detalhe da OS no portal (cliente não edita dados técnicos)', perfil: 'Cliente 1', resultado: 'OK sem campos editáveis; dados divergentes', achados: ['INC-33'], evidencias: [`${G}/portal-os-detalhe-e-cancelar-c1/03-os-detalhe.png`] });
put('cenarios', { id: 'CT-49', area: 'Cadastros', titulo: 'Filtros da fila (Processadas) e busca de OS (com e sem resultado)', perfil: 'Prestadora 1', resultado: 'OK', achados: [], evidencias: [`${G}/app-filtros-p1/02-fila-processadas.png`, `${G}/app-filtros-p1/03-busca-os.png`, `${G}/app-filtros-p1/04-busca-vazia.png`] });

// fluxo por tela: novos passos e status atualizados
const fl = JSON.parse(fs.readFileSync('qa/fluxo-os.json', 'utf8'));
const P = n => fl.passos.find(p => p.n === n);
Object.assign(P(25), { status: 'Testado', achados: 'INC-22, INC-21, INC-33', evidencia: `${G}/portal-os-detalhe-e-cancelar-c1/03-os-detalhe.png`, validar: 'Mesmo número, status e datas nos dois lados; cliente sem campos editáveis; nada de outra empresa' });
const novos = [
  { n: 26, etapa: 'Tratamento', sistema: 'portal-dev', tela: '/minhas-os → Cancel', usuario: 'Cliente', acao: 'Motivo do cancelamento', validar: 'Status Canceled, prestadora vê e é avisada', status: 'Testado', achados: 'INC-34, TRA-16', evidencia: `${G}/portal-os-detalhe-e-cancelar-c1/05-cancelada.png` },
  { n: 27, etapa: 'Tratamento', sistema: 'app-dev', tela: 'Fila → Processadas · OS → Filtros e busca', usuario: 'Prestadora', acao: 'Trocar de aba, buscar por número', validar: 'Situações certas, busca com e sem resultado', status: 'Testado', achados: '', evidencia: `${G}/app-filtros-p1/03-busca-os.png` },
  { n: 28, etapa: 'Notificações', sistema: 'app-dev', tela: 'Sino → /notificacoes (todas as páginas)', usuario: 'Prestadora', acao: 'Abrir, paginar, conferir cada evento', validar: 'Evento × aviso (seção 12)', status: 'Testado', achados: 'INC-24, INC-34', evidencia: `${N}/app-p1/02-lista-1.png` },
  { n: 29, etapa: 'Notificações', sistema: 'portal-dev', tela: '/notificacoes (por prestadora selecionada)', usuario: 'Cliente admin e Operator', acao: 'Abrir em cada prestadora', validar: 'Evento × aviso; Operator também recebe', status: 'Testado', achados: 'INC-34, TRA-13', evidencia: `${N}/portal-c1op/03-prestadora1-notificacoes.png` },
  { n: 30, etapa: 'Notificações', sistema: 'Gmail', tela: 'E-mails de contato@inspemax.com', usuario: 'Todos (aliases)', acao: 'Conferir remetente, idioma, link e evento', validar: 'Link para o ambiente certo, e-mail nos eventos-chave', status: 'Testado', achados: 'BUG-19, INC-24, INC-27', evidencia: 'evidencias/onboarding-email/emails-inspemax-17-11-2026.txt' }];
for (const p of novos) { const i = fl.passos.findIndex(x => x.n === p.n); i >= 0 ? (fl.passos[i] = p) : fl.passos.push(p); }
fs.writeFileSync('qa/fluxo-os.json', JSON.stringify(fl, null, 2));
fs.writeFileSync(f, JSON.stringify(d, null, 2));
console.log(d.achados.length, d.cenarios.length, fl.passos.length);
