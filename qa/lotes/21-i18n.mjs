// Lote 21 (18/11): validação de idioma por sistema × papel × tópico (pt, en, es).
import fs from 'node:fs';
const f = 'qa/data.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
const put = (col, item) => { const i = d[col].findIndex(x => x.id === item.id); i >= 0 ? (d[col][i] = item) : d[col].push(item); };
const I = 'evidencias/i18n';
const acha = (pasta, re) => { const x = fs.readdirSync(`${I}/${pasta}`).find(n => re.test(n) && n.endsWith('.png')); return x ? `${I}/${pasta}/${x}` : null; };
const ev = (...l) => l.filter(Boolean);
put('achados', { id: 'BUG-30', tipo: 'Bug', severidade: 'MÉDIA', area: 'Navegação geral', perfil: 'Cliente 2 / Operator do Cliente 1', ambiente: 'portal-dev v0.0.287 · seletor de idioma do cabeçalho',
  titulo: 'Portal não salva o idioma escolhido: volta ao idioma da conta ao recarregar ou entrar de novo',
  passos: ['Portal → seletor do cabeçalho → English (ou Español)', 'Navegar pelo menu (funciona)', 'Recarregar a página (F5) ou abrir uma tela pelo endereço'],
  esperado: 'Idioma salvo no perfil (como o app web faz com PUT /User/me/language)',
  obtido: "Troca vale só na sessão da aba: nenhuma chamada à API; ao recarregar volta para 'pt-br' (Cliente 2) ou 'en' (Operator do Cliente 1). Explica por que o Cliente 1 fica preso em inglês (TRA-08) e não há como corrigir pelo portal",
  frequencia: '4 de 4 (EN e ES, Cliente 2 e Operator)', evidencias: ev(acha('portal-c2-troca', /en-1-mesma-tela/), acha('portal-c2-troca', /en-3-apos-recarregar/), acha('portal-c2-troca', /es-3-apos-recarregar/)) });
put('achados', { id: 'TRA-17', tipo: 'Tradução', prioridade: 'MÉDIA', area: 'Navegação geral', perfil: 'Prestadora 2 / Cliente 2', ambiente: 'app-dev e portal-dev em EN e ES',
  titulo: 'Notificações ficam sempre em português, mesmo com a interface em inglês ou espanhol',
  passos: ['Trocar o idioma para English ou Español', 'Abrir o sino (app) ou Notifications (portal)'],
  esperado: 'Título e texto da notificação no idioma do usuário', obtido: "App em EN/ES: 'Nova solicitação de OS', 'Nova inspeção atribuída', 'Nova OS atribuída'. Portal em EN/ES: 'Solicitação rejeitada', 'Ordem de serviço criada', 'Solicitação aceita', 'Informações adicionais solicitadas'. O texto parece gravado em PT no momento do evento",
  evidencias: ev(acha('app-p2', /-en-Notifica/), acha('app-p2', /-es-Notifica/), acha('portal-c2', /-en-Notifica/), acha('portal-c2', /-es-Notifica/)) });
put('achados', { id: 'TRA-18', tipo: 'Tradução', prioridade: 'BAIXA', area: 'App de campo', perfil: 'Prestadora 2 (campo)', ambiente: 'field-dev com idioma do usuário em EN e ES',
  titulo: "App de campo em EN/ES mantém títulos em português: 'EXECUÇÃO TÉCNICA' e 'REGISTRO DIÁRIO'",
  passos: ['App web → idioma English/Español (o app de campo segue o idioma do usuário)', 'App de campo → Inspeções e RDOs'],
  esperado: "'TECHNICAL EXECUTION' / 'DAILY RECORD' (EN) e 'EJECUCIÓN TÉCNICA' / 'REGISTRO DIARIO' (ES)", obtido: "Sobretítulos em português nas duas línguas; o resto da tela está traduzido",
  evidencias: ev(acha('field-p2-en', /Inspe/), acha('field-p2-en', /RDOs/), acha('field-p2-es', /Inspe/)) });
put('achados', { id: 'TRA-19', tipo: 'Tradução', prioridade: 'BAIXA', area: 'App de campo', perfil: 'Prestadora 2 (campo)', ambiente: 'field-dev em ES',
  titulo: "Espanhol do app de campo mistura 'tú' e 'usted'", passos: ['App de campo em espanhol → OSs e Sincronizar'],
  esperado: 'Um só tratamento (usted, como no restante do sistema)', obtido: "'Trabajos asignados a ti y a tus Equipos' (tú) e 'Usted controla cuándo se envían los cambios' / 'CONTROL DE SUS DATOS' (usted)",
  evidencias: ev(acha('field-p2-es', /OSs/), acha('field-p2-es', /Sincronizar/)) });
put('cenarios', { id: 'CT-55', area: 'Navegação geral', titulo: 'Idioma no app web (Prestadora 2): 13 telas × PT/EN/ES, troca salva no perfil', perfil: 'Prestadora (admin)', resultado: 'EN e ES traduzidos; notificações em PT; auditoria com ações em EN; troca salva (PUT /User/me/language)', achados: ['TRA-17', 'INC-32'], evidencias: ev(acha('app-p2', /-en-Dashboard/), acha('app-p2', /-es-Dashboard/)) });
put('cenarios', { id: 'CT-56', area: 'Navegação geral', titulo: 'Idioma no portal: Cliente 2 (13 telas × PT/EN/ES) e Operator (6 telas)', perfil: 'Cliente admin / Operator', resultado: 'Traduzido navegando pelo menu; não salva ao recarregar; notificações em PT', achados: ['BUG-30', 'TRA-17', 'TRA-08', 'INC-32'], evidencias: ev(acha('portal-c2', /-en-Dashboard/), acha('portal-c2', /-es-Dashboard/), acha('portal-c2-troca', /en-3/)) });
put('cenarios', { id: 'CT-57', area: 'App de campo', titulo: 'Idioma no app de campo (5 telas) seguindo o idioma do usuário em EN e ES', perfil: 'Prestadora (campo)', resultado: 'Segue o idioma do app web; 2 títulos em PT; ES mistura tú/usted', achados: ['TRA-18', 'TRA-19'], evidencias: ev(acha('field-p2-en', /In_cio/), acha('field-p2-es', /In_cio/)) });
fs.writeFileSync(f, JSON.stringify(d, null, 2));
console.log(d.achados.length, d.cenarios.length);
