// Lote 14: novas contas, cenários de e-mail/perfis e ajustes em INC-09 e BUG-11.
import fs from 'node:fs';
const f = 'qa/data.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
const add = (col, item) => { const i = d[col].findIndex(x => x.id === item.id); i >= 0 ? (d[col][i] = item) : d[col].push(item); };
add('contas', { id: 'Prestadora 1 · Responsável Técnico', sistema: 'app-dev', empresa: 'QA Runbox Prestadora Um Ltda', email: 'marvmms+inspemax-p1rt@gmail.com', status: 'Convidado pelo admin e ativado (senha em .env.local)', obs: 'Plano permite 1 usuário (BUG-21)' });
add('contas', { id: 'Cliente 1 · Operator', sistema: 'portal-dev', empresa: 'QA Runbox Cliente Um Ltda', email: 'marvmms+inspemax-c1op@gmail.com', status: 'Convidado e ativado (senha em .env.local)', obs: 'Menu restrito; telas de admin redirecionam' });
add('cenarios', { id: 'CT-34', area: 'Navegação geral', titulo: 'E-mails gerados durante as OS (Nova OS / Nova inspeção / convites)', perfil: 'Prestadora / Cliente', resultado: '12 e-mails de atribuição; link para produção; lacunas', achados: ['BUG-19', 'INC-24', 'INC-27', 'TRA-14'], evidencias: ['evidencias/onboarding-email/06-nova-os-atribuida.jpg', 'evidencias/onboarding-email/07-nova-inspecao-atribuida.jpg'] });
add('cenarios', { id: 'CT-35', area: 'Perfis e permissões', titulo: 'Perfis da prestadora: lista, plano, criação de Responsável Técnico e visão dele', perfil: 'Prestadora 1', resultado: 'RT criado acima do limite; menu igual ao admin', achados: ['BUG-20', 'BUG-21', 'INC-25', 'INC-26'], evidencias: ['evidencias/mapeamento/perfis-app-p1/02-configuracoes.png', 'evidencias/mapeamento/app-prestadora1rt/08-Usua_rios.png'] });
add('cenarios', { id: 'CT-36', area: 'Perfis e permissões', titulo: 'Perfis do cliente: convite de Operator, token antigo, menu e acesso por URL', perfil: 'Cliente 1', resultado: 'OK: menu restrito, URLs redirecionam, token antigo inválido; envio lento duplica convite', achados: ['BUG-22', 'TRA-14'], evidencias: ['evidencias/perfis/url-1op/03-usuarios.png', 'evidencias/perfis/ativacao-C1op/01-token-antigo-abertura.png'] });
const i = d.achados.find(a => a.id === 'INC-09');
if (!i.obtido.includes('intermitente')) i.obtido += ' (às 14:2x a lista passou a mostrar o administrador: comportamento intermitente)';
const b = d.achados.find(a => a.id === 'BUG-11');
if (!b.obtido.includes('Causa provável')) b.obtido += '. Causa provável: em Configurações a prestadora só tem MT/PT/UT como técnicas ativas (RT não contratada no plano) — depende do Backoffice';
fs.writeFileSync(f, JSON.stringify(d, null, 2));
const sev = d.achados.reduce((m, a) => (m[a.severidade || '—'] = (m[a.severidade || '—'] || 0) + 1, m), {});
console.log(d.achados.length, d.cenarios.length, d.contas.length, JSON.stringify(sev));
