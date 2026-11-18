// Lote 17 (18/11): lacunas do fluxo de criação/tratamento de OS testadas com usuários já existentes.
import fs from 'node:fs';
const f = 'qa/data.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
const put = (col, item) => { const i = d[col].findIndex(x => x.id === item.id); i >= 0 ? (d[col][i] = item) : d[col].push(item); };
const G = 'evidencias/gaps';

put('achados', { id: 'BUG-25', tipo: 'Bug', severidade: 'MÉDIA', area: 'Solicitações e OS', perfil: 'Cliente 2', ambiente: 'portal-dev v0.0.287 · Solicitar OS', os: 'extra (fora das 15)',
  titulo: 'Solicitação aceita data desejada no passado',
  passos: ['Solicitar OS → etapa 1 com Data desejada = 10/01/2026', 'Clicar Próximo'], esperado: 'Bloquear ou avisar: data desejada no passado',
  obtido: 'Avança para a etapa 2 sem aviso (a Nova Ordem da prestadora, ao contrário, recusa prazo no passado na API)', frequencia: '1 de 1',
  evidencias: [`${G}/solicitacao-anexo/1-cliente/03-data-passada.png`, `${G}/solicitacao-anexo/1-cliente/04-apos-next-data-passada.png`] });
put('achados', { id: 'BUG-26', tipo: 'Bug', severidade: 'MÉDIA', area: 'Solicitações e OS', perfil: 'Cliente 2', ambiente: 'portal-dev · POST /api/portal/service-requests/drafts',
  titulo: "Descrição acima de 4.096 caracteres: a tela aceita e o envio falha com 'Não foi possível enviar a solicitação'",
  passos: ['Solicitar OS → colar 5.238 caracteres em Descrição do problema', 'Seguir até Revisão e Enviar solicitação'],
  esperado: 'Limite e contador no campo (4.096), ou mensagem dizendo qual campo passou do tamanho',
  obtido: "Campo aceita tudo; API responde 400 'The field Reason must be a string with a maximum length of 4096' (e o mesmo para Observations, que recebe uma cópia do Motivo); a tela mostra só 'Não foi possível enviar a solicitação.'", frequencia: '1 de 1',
  evidencias: [`${G}/solicitacao-texto-acima-limite/1-cliente/08-enviada.png`, `${G}/solicitacao-texto-acima-limite/1-cliente/api.log`] });
put('achados', { id: 'BUG-27', tipo: 'Bug', severidade: 'MÉDIA', area: 'Solicitações e OS', perfil: 'Prestadora 2', ambiente: 'app-dev v0.1.320 · Nova Ordem · POST /api/ServiceOrder',
  titulo: 'Nova Ordem recusada pela API não mostra o motivo (prazo no passado, término antes do início, descrição obrigatória)',
  passos: ['Nova Ordem com Data Limite 05/01/2026, Início 25/11 e Término 20/11, sem Descrição', 'Criar Ordem de Serviço'],
  esperado: 'Mensagens nos campos: prazo no passado, término antes do início, descrição obrigatória (com asterisco)',
  obtido: "API 400 com 'A data de vencimento não pode estar no passado', 'A data de término prevista deve ser maior ou igual à de início' e 'A descrição é obrigatória'; a tela não mostra nada e 'Descrição' não tem asterisco", frequencia: '1 de 1',
  evidencias: [`${G}/nova-ordem-datas-p2/02-preenchido-datas-invalidas.png`, `${G}/nova-ordem-datas-p2/03-resultado.png`, `${G}/nova-ordem-datas-p2/api.log`] });
put('achados', { id: 'INC-30', tipo: 'Inconsistência', prioridade: 'BAIXA', area: 'Solicitações e OS', perfil: 'Cliente 2', ambiente: 'portal-dev v0.0.287',
  titulo: 'Anexos chegam à prestadora, mas a revisão da solicitação não lista os arquivos; tipo de OS vem pré-selecionado sem aviso',
  passos: ['Etapa 3: anexar PDF e PNG', 'Etapa 4 Revisão', 'Prestadora abre a solicitação'], esperado: 'Revisão mostra os anexos; tipo de OS começa vazio ou com padrão explícito',
  obtido: "Prestadora vê 'Anexos 2 · OS-02-foto2.png 33 KB · anexo-teste.pdf 37 KB' (correto), mas a Revisão do cliente não cita anexos; 'Tipo de OS' ficou 'Corretiva' sem o cliente escolher",
  evidencias: [`${G}/solicitacao-anexo/1-cliente/06-etapa3-anexado.png`, `${G}/solicitacao-anexo/1-cliente/07-etapa4-revisao.png`, `${G}/solicitacao-anexo/2-prestadora/02-detalhe.png`] });
put('achados', { id: 'INC-31', tipo: 'Inconsistência', prioridade: 'BAIXA', area: 'App de campo', perfil: 'Prestadora 2 (campo)', ambiente: 'field-dev · Novo RDO',
  titulo: 'RDO é criado vazio (sem data de atividades, horários ou descrição) e mostra jargão técnico',
  passos: ['App de campo → OS-2026-0005 → Criar RDO', "Clicar 'Criar RDO neste aparelho' sem preencher"], esperado: 'Exigir ao menos uma atividade com descrição e horário',
  obtido: "Cria o RDO em branco (operação CREATE_RDO na fila); depois aparece 'As ações foram temporariamente bloqueadas até receber a projeção atualizada do backend'. RDO sincroniza e aparece no app web (RDO (1))",
  evidencias: [`${G}/rdo-p2/02-rdo-salvar-vazio.png`, `${G}/rdo-p2/04-rdo-salvo.png`, `${G}/rdo-p2-web/02-os.png`] });
put('achados', { id: 'INC-32', tipo: 'Inconsistência', prioridade: 'MÉDIA', area: 'Perfis e permissões', perfil: 'Prestadora 1', ambiente: 'app-dev v0.1.320 · /auditoria',
  titulo: 'Auditoria da prestadora mostra ações e IP dos usuários do cliente; nomes das ações em inglês',
  passos: ['Prestadora 1 → Auditoria'], esperado: 'Log só da prestadora (ou eventos do cliente sem e-mail/IP), ações traduzidas',
  obtido: "Linhas 'Testador Cliente Um · marvmms+inspemax-c1@… · 200.228.88.115 · Portal Provider Selection · Sucesso' no log da prestadora; ações 'Service Request', 'Portal Provider Selection' em inglês",
  evidencias: [`${G}/notificacoes-auditoria-p1/03-auditoria.png`] });
put('achados', { id: 'TRA-15', tipo: 'Tradução', prioridade: 'BAIXA', area: 'Solicitações e OS', perfil: 'Cliente 1', ambiente: 'portal-dev v0.0.287 · Reopen request',
  titulo: "Diálogo de reabertura mistura idiomas: 'CANCELAR | REOPEN'", passos: ['My requests → solicitação rejeitada → Reopen request'],
  esperado: 'Botões no idioma da interface', obtido: "'Reopen request · Enter the reason for reopening · Reason (optional) · CANCELAR · REOPEN'", evidencias: [`${G}/reabrir/1-cliente/03-apos-reabrir.png`] });

put('cenarios', { id: 'CT-41', area: 'Solicitações e OS', titulo: 'Solicitação com data passada, prioridade urgente, texto longo e 2 anexos (PDF/PNG) — anexos conferidos na prestadora', perfil: 'Cliente 2 / Prestadora 2', resultado: 'Anexos chegam; data passada aceita; texto > 4.096 falha sem motivo', achados: ['BUG-25', 'BUG-26', 'INC-30'], evidencias: [`${G}/solicitacao-anexo/2-prestadora/02-detalhe.png`] });
put('cenarios', { id: 'CT-42', area: 'Solicitações e OS', titulo: 'Cliente reabre solicitação rejeitada; prestadora recebe de novo e o histórico registra', perfil: 'Cliente 1 / Prestadora 1', resultado: 'OK (status Submitted → Aguardando análise; histórico com o motivo)', achados: ['TRA-15'], evidencias: [`${G}/reabrir/1-cliente/05-lista.png`, `${G}/reabrir/2-prestadora/03-detalhe.png`] });
put('cenarios', { id: 'CT-43', area: 'Solicitações e OS', titulo: 'Nova Ordem com datas inválidas e Nova Inspeção com etapa vazia', perfil: 'Prestadora 2', resultado: 'API bloqueia a OS (correto) sem mostrar o motivo; inspeção avança vazia sem mensagem', achados: ['BUG-27'], evidencias: [`${G}/nova-ordem-datas-p2/03-resultado.png`, `${G}/nova-ordem-datas-p2/04-nova-inspecao-etapa1-vazia.png`] });
put('cenarios', { id: 'CT-44', area: 'App de campo', titulo: 'RDO no app de campo: criar, salvar, sincronizar e ver no app web', perfil: 'Prestadora 2', resultado: 'OK, mas aceita RDO vazio', achados: ['INC-31'], evidencias: [`${G}/rdo-p2/05-rdo-sincronizado.png`, `${G}/rdo-p2-web/02-os.png`] });
put('cenarios', { id: 'CT-45', area: 'Perfis e permissões', titulo: 'Auditoria da prestadora', perfil: 'Prestadora 1', resultado: 'Mostra eventos de usuários do cliente; sino de notificações não verificado', achados: ['INC-32'], evidencias: [`${G}/notificacoes-auditoria-p1/03-auditoria.png`] });
fs.writeFileSync(f, JSON.stringify(d, null, 2));
console.log(d.achados.length, d.cenarios.length);
