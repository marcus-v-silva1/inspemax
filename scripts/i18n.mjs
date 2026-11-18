// Varredura de idioma: para cada idioma (pt, en, es) troca o seletor, abre as telas do papel e marca linhas em outro idioma.
// Uso: node scripts/i18n.mjs app p2 | portal c2 | portal c1op | field p2
// Ao final volta o idioma que estava antes.
import { abrir, URLS } from './lib.mjs';
import { loginApp } from './lib-app.mjs';
import { loginPortal, escolherPrestadora, env } from './lib-portal.mjs';
import fs from 'node:fs';
const [sis, papel] = process.argv.slice(2);
const dir = `evidencias/i18n/${sis}-${papel}`;
fs.mkdirSync(dir, { recursive: true });

// ---------- detector simples por palavras exclusivas de cada idioma ----------
const W = {
  pt: 'não você ordem ordens serviço serviços solicitação solicitações prestadora prestadoras usuário usuários equipe equipes equipamento equipamentos tarefas tarefa configurações salvar enviar nova novo dados senha sair pelo pela uma um do da dos das em no na ou são está estão relatório relatórios inspeção inspeções técnica técnicas unidade empresa minhas meus sua seu ações aguardando análise concluídos concluídas pendentes atrasados abertos buscar limpar aplicar próximo voltar início criar editar excluir notificações calendário selecione nenhum nenhuma informações atualizar processadas fila suporte alterar convidar ativar ativa inativa histórico jornada responsável prazo também então já até após sobre agora hoje solicitada aceita rejeitada cancelada todas todos visão',
  en: 'the and of to your you my new request requests work order orders provider providers customer user users save send next previous back sign out password company units plants reports daily notifications audit support tickets change filters refresh all pending completed planned progress found select invite active inactive details view close unread critical mark read due date status priority asset techniques language measurement system is are with for by from this that will be have has not open history journey owner team type standard extent desired submitted accepted rejected canceled review step none no attachments add remove search clear apply total home inspections settings dashboard welcome',
  es: 'el la los las del y su sus usted solicitud solicitudes órdenes proveedor proveedores usuario guardar siguiente volver cerrar sesión contraseña informes notificaciones auditoría soporte cambiar actualizar pendientes completadas planificadas progreso encontrado seleccione invitar detalles ver leídas críticas marcar fecha estado prioridad idioma es son con desde este esta será nueva nuevo mis mi trabajo empresa unidad plantas técnicas inspección inspecciones equipo equipos tareas configuración salir crear editar eliminar buscar limpiar aplicar ningún ninguna aceptada rechazada cancelada todas todos panel bienvenido',
};
const TOK = Object.fromEntries(Object.entries(W).map(([k, v]) => [k, new Set(v.split(' '))]));
const exclusivo = Object.fromEntries(Object.keys(W).map(k => [k, new Set([...TOK[k]].filter(w => !Object.keys(W).some(o => o !== k && TOK[o].has(w))))]));
const IGNORA = /QA Runbox|Testador|Inspemax|@|Planta|TAG-|SOL-|OS-20|INS-20|WO-20|ASME|AWS|ISO-|WPS-|\[QA/;
function idiomaDa(linha) {
  if (linha.length < 4 || IGNORA.test(linha) || !/[a-zà-ú]{3}/i.test(linha)) return null;
  const pal = linha.toLowerCase().match(/[a-zà-úñ]+/g) || [];
  const s = Object.fromEntries(Object.keys(W).map(k => [k, pal.filter(p => exclusivo[k].has(p)).length]));
  const top = Object.entries(s).sort((a, b) => b[1] - a[1]);
  if (top[0][1] === 0) return null;
  return top[1][1] === top[0][1] ? 'misto' : top[0][0];
}

// ---------- telas por sistema/papel, com tópico do fluxo ----------
const TELAS = {
  app: [['Acompanhamento', 'Dashboard', 'dashboard'], ['Tratamento', 'Fila de OS', 'solicitacoes-os'], ['Planejamento', 'Ordens de Serviço', 'ordens-servico/consultar'],
    ['Planejamento', 'Tarefas', 'kanban'], ['Planejamento', 'Calendário', 'calendary'], ['Cadastros', 'Clientes', 'clientes'], ['Administração', 'Usuários', 'users'],
    ['Administração', 'Equipe', 'gestao-equipes/consultar'], ['Cadastros', 'Equipamentos', 'equipamentos'], ['Suporte', 'Tickets', 'tickets'], ['Administração', 'Auditoria', 'auditoria'],
    ['Administração', 'Configurações', 'settings'], ['Notificações', 'Notificações', 'notificacoes']],
  portal: [['Acompanhamento', 'Dashboard', 'dashboard'], ['Abertura', 'Solicitar OS', 'solicitar-os'], ['Tratamento', 'Minhas solicitações', 'minhas-os'], ['Acompanhamento', 'Minhas OS', 'os'],
    ['Notificações', 'Notificações', 'notificacoes'], ['Administração', 'Minha empresa', 'empresa'], ['Administração', 'Usuários', 'usuarios'], ['Administração', 'Auditoria', 'auditoria'],
    ['Cadastros', 'Unidades', 'unidades-plantas'], ['Cadastros', 'Prestadoras', 'prestadoras'], ['Entrega', 'Relatórios', 'relatorios'], ['Acesso', 'Alterar senha', 'alterar-senha'], ['Suporte', 'Contato', 'contato']],
  field: [['Execução', 'Início', 'tabs/home'], ['Execução', 'OSs', 'tabs/orders'], ['Execução', 'Inspeções', 'tabs/inspections'], ['Execução', 'RDOs', 'tabs/rdos'], ['Execução', 'Sincronizar', 'tabs/sync']],
};
const BASE = { app: URLS.app, portal: URLS.portal, field: URLS.field };
const NOMES = { pt: /Português/, en: /English/, es: /Español/ };

const { page, snap, fim } = await abrir(dir, { mobile: sis === 'field', state: sis === 'field' ? `.auth/field-${papel}.json` : undefined });
page.setDefaultNavigationTimeout(120000); page.setDefaultTimeout(45000);
let original = null;
async function entrar() {
  if (sis === 'app') return loginApp(page, snap, papel.slice(1));
  if (sis === 'portal') { await loginPortal(page, snap, papel.slice(1)); return escolherPrestadora(page, snap, 'QA Runbox Prestadora Um Ltda'); }
  await page.goto(`${URLS.field}/login`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(4000);
  if (page.url().includes('/login')) {
    await page.locator('input[type=email]').fill(`marvmms+inspemax-${papel}@gmail.com`); await page.locator('input[type=password]').fill(env()[`${papel.toUpperCase()}_SENHA`]);
    await page.getByRole('button', { name: /entrar|sign in|iniciar/i }).last().click(); await page.waitForTimeout(8000);
    const v = page.getByText(/vincular este dispositivo/i); if (await v.count()) { await v.click(); await page.waitForTimeout(6000); }
    if (page.url().includes('/terms')) { for (const cb of await page.locator('ion-checkbox').all()) await cb.click(); await page.locator('ion-button').last().click(); await page.waitForTimeout(6000); }
  }
}
async function trocar(lang) {
  if (sis === 'app') {
    await page.goto(`${URLS.app}/dashboard`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(4000);
    await page.locator('[data-testid=provider-language-switcher]').click(); await page.waitForTimeout(1000);
    await page.locator('ion-popover').last().getByText(NOMES[lang]).first().click(); await page.waitForTimeout(3000);
  } else if (sis === 'portal') {
    const s = page.locator('select').filter({ has: page.locator('option[value=en]') }).first();
    if (original === null) original = await s.inputValue();
    await page.goto(`${URLS.portal}/dashboard`, { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
    await s.selectOption(lang === 'pt' ? 'pt-br' : lang); await page.waitForTimeout(3000);
  }
}
await entrar();
const idiomas = sis === 'field' ? ['atual'] : ['pt', 'en', 'es'];
const res = [];
for (const lang of idiomas) {
  if (lang !== 'atual') await trocar(lang);
  for (const [topico, tela, rota] of TELAS[sis]) {
    // portal: navega pelo menu (SPA) porque o idioma escolhido não sobrevive a recarregar a página (BUG-30)
    const link = sis === 'portal' ? page.locator(`a[href="/${rota}"]`).first() : null;
    if (link && await link.count()) await link.click().catch(() => {});
    else await page.goto(`${BASE[sis]}/${rota}`, { waitUntil: 'domcontentloaded' }).catch(() => {});
    await page.waitForTimeout(sis === 'field' ? 4000 : 3500);
    const d = await snap(`${lang}-${tela.replace(/\W+/g, '_')}`);
    const linhas = [...new Set(d.texto.split('\n').map(s => s.trim()).filter(Boolean))];
    const marcadas = linhas.map(l => [l, idiomaDa(l)]).filter(x => x[1]);
    const esperado = lang === 'atual' ? 'pt' : lang;
    const fora = marcadas.filter(([, i]) => i !== esperado && i !== 'misto').map(([l, i]) => `[${i}] ${l.slice(0, 70)}`);
    const misto = marcadas.filter(([, i]) => i === 'misto').length;
    res.push({ sistema: sis, papel, idioma: esperado, topico, tela, url: d.url, linhasAvaliadas: marcadas.length, fora: fora.length, misto, exemplos: fora.slice(0, 8) });
    console.log(`${sis}/${papel} ${esperado} · ${topico} · ${tela}: ${fora.length}/${marcadas.length} fora do idioma${fora.length ? ' → ' + fora.slice(0, 3).join(' ; ') : ''}`);
  }
}
// volta ao idioma de antes
if (sis === 'app') await trocar('pt');
if (sis === 'portal' && original) { const s = page.locator('select').filter({ has: page.locator('option[value=en]') }).first(); await s.selectOption(original).catch(() => {}); await page.waitForTimeout(2000); console.log('IDIOMA RESTAURADO:', original); }
fs.writeFileSync(`${dir}/resultado.json`, JSON.stringify(res, null, 1));
await fim();
