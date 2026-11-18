// Gera o relatório final (PDF + planilha CSV) a partir de qa/data.json, na estrutura da proposta (seção 9).
// Uso: node scripts/relatorio.mjs
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');
const d = JSON.parse(fs.readFileSync(path.join(ROOT, 'qa/data.json'), 'utf8'));
const FLUXO = JSON.parse(fs.readFileSync(path.join(ROOT, 'qa/fluxo-os.json'), 'utf8'));
const NOTIF = JSON.parse(fs.readFileSync(path.join(ROOT, 'qa/notificacoes.json'), 'utf8'));
const I18N = JSON.parse(fs.readFileSync(path.join(ROOT, 'qa/i18n.json'), 'utf8'));
const KV = JSON.parse(fs.readFileSync(path.join(ROOT, 'qa/chave-valor.json'), 'utf8'));
const LIM = JSON.parse(fs.readFileSync(path.join(ROOT, 'evidencias/limites/resultado.json'), 'utf8'));
const LIMENV = JSON.parse(fs.readFileSync(path.join(ROOT, 'evidencias/limites/envio/tentativas.json'), 'utf8'));
const OUT = path.join(ROOT, 'relatorio');
fs.mkdirSync(OUT, { recursive: true });
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SEV = ['CRÍTICA', 'ALTA', 'MÉDIA', 'BAIXA'];
const ordem = (a, b) => (SEV.indexOf(a.severidade) + 9 * !a.severidade) - (SEV.indexOf(b.severidade) + 9 * !b.severidade) || a.id.localeCompare(b.id);
const A = d.achados.slice().sort(ordem);
const por = (k) => A.reduce((m, a) => (m[a[k] || '—'] = (m[a[k] || '—'] || 0) + 1, m), {});
const img = p => /\.(png|jpe?g)$/i.test(p) ? pathToFileURL(path.join(ROOT, p)).href : null;

const card = (a, completo) => `
<div class="card ${completo ? '' : 'curto'}">
  <h3><span class="tag">${esc(a.id)}</span>${a.severidade ? `<span class="sev s-${esc(a.severidade)}">${esc(a.severidade)}</span>` : ''}<span>${esc(a.titulo)}</span></h3>
  <table>
    ${[['Tipo', a.tipo], ['Área', a.area], ['Perfil', a.perfil], ['OS', a.os], ['Ambiente', a.ambiente]].filter(x => x[1]).map(([k, v]) => `<tr><th>${k}</th><td>${esc(v)}</td></tr>`).join('')}
    ${a.passos?.length ? `<tr><th>Passos</th><td><ol>${a.passos.map(p => `<li>${esc(p)}</li>`).join('')}</ol></td></tr>` : ''}
    ${[['Esperado', a.esperado], ['Obtido', a.obtido], ['Hoje', a.hoje], ['Sugestão', a.sugestao], ['Ganho', a.ganho], ['Frequência', a.frequencia], ['Prioridade sugerida', a.prioridade]].filter(x => x[1]).map(([k, v]) => `<tr><th>${k}</th><td>${esc(v)}</td></tr>`).join('')}
    ${a.evidencias?.length ? `<tr><th>Evidência</th><td class="ev">${a.evidencias.map(p => `<code>${esc(p)}</code>`).join('<br>')}</td></tr>` : ''}
  </table>
  ${completo && a.evidencias?.length ? `<div class="thumbs">${a.evidencias.map(img).filter(Boolean).slice(0, 2).map(u => `<img src="${u}">`).join('')}</div>` : ''}
</div>`;

const secao = (n, titulo, lista, completo) => `<section><h2><span>${n}</span> · ${titulo} <small>${lista.length}</small></h2>${lista.length ? lista.map(a => card(a, completo)).join('') : '<p class="vazio">Nenhum item.</p>'}</section>`;

const tipos = por('tipo');
const bugs = A.filter(a => a.tipo === 'Bug');
const sevs = bugs.reduce((m, a) => (m[a.severidade] = (m[a.severidade] || 0) + 1, m), {}); // proposta, seção 7: só bug recebe severidade
const hoje = new Date().toLocaleDateString('pt-BR');
const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Relatório final de QA · Inspemax</title>
<style>
  @page { size: A4; margin: 16mm 14mm; }
  * { box-sizing: border-box } body { font: 10.5px/1.45 system-ui, 'Segoe UI', sans-serif; color: #1f1f1d; margin: 0 }
  h1 { font-size: 30px; margin: 0 0 6px } h2 { font-size: 17px; border-top: 3px solid #1f1f1d; padding-top: 8px; margin: 22px 0 10px; break-after: avoid }
  h2 span { color: #e8321e } h2 small { font-size: 11px; color: #6b6b66; font-weight: 400 }
  .kicker { color: #e8321e; letter-spacing: .14em; font-size: 10px; font-weight: 700 }
  .capa { border-bottom: 3px solid #1f1f1d; padding-bottom: 14px; margin-bottom: 8px }
  .meta { display: grid; grid-template-columns: repeat(3, 1fr); border: 1px solid #1f1f1d; margin-top: 12px }
  .meta div { padding: 8px 10px; border-right: 1px solid #ccc } .meta div:last-child { border: 0 } .meta b { display: block; font-size: 9px; letter-spacing: .1em; color: #6b6b66 }
  .nums { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; margin: 8px 0 } .nums div { border: 1px solid #ccc; padding: 6px 8px } .nums b { font-size: 18px; display: block }
  .card { border: 1px solid #1f1f1d; margin: 0 0 10px; break-inside: avoid } .card.curto { border-color: #bbb }
  .card h3 { margin: 0; padding: 7px 9px; border-bottom: 1px solid #ccc; font-size: 11.5px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap }
  .tag { border: 1px solid #e8321e; color: #e8321e; padding: 1px 5px; font-size: 9px; letter-spacing: .08em }
  .sev { padding: 1px 5px; font-size: 9px; letter-spacing: .08em; border: 1px solid #1f1f1d } .s-CRÍTICA { background: #e8321e; color: #fff; border-color: #e8321e } .s-ALTA { color: #e8321e; border-color: #e8321e } .s-BAIXA { color: #6b6b66; border-color: #ccc }
  table { width: 100%; border-collapse: collapse } th { width: 82px; text-align: left; vertical-align: top; color: #6b6b66; font-size: 8.5px; letter-spacing: .08em; text-transform: uppercase; padding: 4px 9px; font-weight: 600 }
  td { padding: 4px 9px 4px 0; vertical-align: top } ol { margin: 0; padding-left: 16px } code { font-size: 8.5px; color: #555 }
  .thumbs { display: flex; gap: 6px; padding: 0 9px 9px } .thumbs img { max-width: 48%; max-height: 190px; object-fit: contain; object-position: top; border: 1px solid #ccc }
  .os th, .os td, .cob th, .cob td { border: 1px solid #ccc; padding: 4px 6px; font-size: 9.5px; text-transform: none; letter-spacing: 0; color: #1f1f1d; width: auto }
  .os thead th, .cob thead th { background: #1f1f1d; color: #fff; font-size: 8.5px; letter-spacing: .08em; text-transform: uppercase }
  ul { margin: 4px 0; padding-left: 18px } li { margin: 2px 0 } .top li { margin-bottom: 6px } .vazio { color: #6b6b66 }
</style></head><body>
<div class="capa">
  <div class="kicker">RELATÓRIO FINAL DE QA · INSPEMAX</div>
  <h1>Teste exploratório e operacional</h1>
  <div>Ambiente de desenvolvimento (app-dev, portal-dev, field-dev) · execução em 17/11/2026 · relatório gerado em ${hoje}. Documento confidencial (Termo de Participação, cláusula 4).</div>
  <div class="meta"><div><b>SISTEMA</b>Inspemax · app v0.1.320 · portal v0.0.287 · API v0.0.1211</div><div><b>ROTEIRO</b>15 OS · RT, UT e MT · 2 clientes, 2 prestadoras</div><div><b>ACHADOS</b>${A.length} · ${d.cenarios.length} cenários · ${d.contas.length} contas</div></div>
</div>

<section><h2><span>01</span> · Resumo</h2>
<p>O cadastro, a ativação das contas, a abertura de solicitações, o aceite pela prestadora, o planejamento e a execução do relatório no app de campo (inclusive sem sinal) funcionam. O isolamento entre empresas se manteve em todos os testes por URL. Porém <b>nenhuma das 15 OS chega à entrega ao cliente</b>: as 10 executáveis param em "Em execução" porque a inspeção não pode receber equipamento, e as 5 de radiografia (RT) não podem nem ser abertas, pois a técnica não está habilitada. A etapa de aprovação pelo Responsável Técnico e a aprovação/encerramento pelo cliente não puderam ser exercidas.</p>
<p><b>Os três problemas mais graves:</b></p>
<ol class="top">
  <li><b>BUG-15 (crítica)</b> — não existem tipos de equipamento: a prestadora não cadastra equipamento, a inspeção fica com pendência e nenhuma OS avança para revisão/entrega.</li>
  <li><b>BUG-23 (crítica)</b> — a recuperação de senha do app deixa o usuário sem acesso: a senha antiga é invalidada na hora e a senha temporária enviada por e-mail não entra, porque não existe a tela de troca obrigatória. Junto com o BUG-24, qualquer pessoa que saiba o e-mail de um usuário consegue tirar o acesso dele.</li>
  <li><b>BUG-12 (alta)</b> — os dados da solicitação mudam de campo no caminho (Ativo vira "Projeto", Área vira "Componente"), contaminando a OS, os títulos das inspeções no app de campo e a coluna "técnica" no portal.</li>
</ol>
<p>Também são bugs altos: senha temporária enviada em texto por e-mail (BUG-24), links dos e-mails do ambiente de teste apontando para produção (BUG-19), datas da OS que recuam um dia e divergem entre app web e app de campo (BUG-14/BUG-17), RT inexistente para o cliente (BUG-11) e perfil Responsável Técnico com o menu de administrador (BUG-20). Entre os achados de texto, o mais relevante é o portal do Cliente 1 inteiro em inglês, apesar do cadastro em português (TRA-08).</p>
</section>

<section><h2><span>02</span> · Números</h2>
<div class="nums">${['Bug', 'Inconsistência', 'Tradução', 'Digitação', 'Melhoria'].map(t => `<div><b>${tipos[t] || 0}</b>${t}</div>`).join('')}</div>
<div class="nums">${SEV.map(s => `<div><b>${sevs[s] || 0}</b>Bugs ${s}</div>`).join('')}<div><b>${bugs.length}</b>Bugs no total</div></div>
<p>Tipos e severidades seguem a seção 7 da proposta: <b>só bugs recebem severidade</b>. Inconsistências, erros de tradução e de digitação trazem uma <i>prioridade sugerida</i>, que serve só para ordenar a correção. "Tradução" e "Digitação" foram separadas a pedido, para listar erros de texto e de idioma; pela seção 7 da proposta, entrariam como bugs de severidade BAIXA, já que não afetam o funcionamento.</p>
</section>

${secao('03', 'Bugs críticos e altos', A.filter(a => a.tipo === 'Bug' && ['CRÍTICA', 'ALTA'].includes(a.severidade)), true)}
${secao('04', 'Bugs médios e baixos', A.filter(a => a.tipo === 'Bug' && !['CRÍTICA', 'ALTA'].includes(a.severidade)), false)}
${secao('05', 'Inconsistências', A.filter(a => a.tipo === 'Inconsistência'), false)}
${secao('05b', 'Erros de tradução', A.filter(a => a.tipo === 'Tradução'), false)}
${secao('05c', 'Erros de digitação e textos', A.filter(a => a.tipo === 'Digitação'), false)}
${secao('06', 'Melhorias de fluxo', A.filter(a => a.tipo === 'Melhoria'), false)}

<section><h2><span>07</span> · Matriz das 15 OS</h2>
<table class="os"><thead><tr><th>OS</th><th>Origem → destino</th><th>Téc.</th><th>Status final</th><th>Percurso</th><th>Impedimento</th></tr></thead><tbody>
${d.os.map(o => `<tr><td><b>${esc(o.id)}</b></td><td>${esc(o.origem)}</td><td>${esc(o.metodo)}</td><td>${esc(o.status)}</td><td>${esc(o.etapas)}</td><td>${esc(o.impedimento)}</td></tr>`).join('')}
</tbody></table>
<p>Evidências de cada OS estão no painel de QA (aba "Matriz 15 OS") e em <code>evidencias/os/</code> e <code>evidencias/field/</code>.</p>
</section>

<section><h2><span>08</span> · Cobertura</h2>
<table class="cob"><thead><tr><th>ID</th><th>Área</th><th>Cenário</th><th>Perfil</th><th>Resultado</th><th>Achados</th></tr></thead><tbody>
${d.cenarios.map(c => `<tr><td>${esc(c.id)}</td><td>${esc(c.area)}</td><td>${esc(c.titulo)}</td><td>${esc(c.perfil)}</td><td>${esc(c.resultado)}</td><td>${esc((c.achados || []).join(', '))}</td></tr>`).join('')}
</tbody></table>
<p><b>Não executado ou bloqueado:</b></p>
<ul>
  <li>5 OS de radiografia (RT): técnica não habilitada no plano das prestadoras (BUG-11).</li>
  <li>Envio do relatório para aprovação, etapa "Aguardando RT", aprovação/rejeição e encerramento pelo cliente: bloqueados pelo BUG-15; plano com limite de 1 usuário (BUG-21, INC-25).</li>
  <li>Perfis Inspetor, Gerente, Auditor e Assistente Operacional (prestadora) e Auditor (cliente) não foram criados.</li>
  <li>Exportação de relatórios (CSV/PDF) e filtros de período (data final antes da inicial) não foram exercitados: não há relatório publicado (BUG-15).</li>
  <li>Conferir no portal se o relatório chega completo (campos, fotos e anexos) depois da sincronização (regra da seção 3): não foi possível, porque o relatório não sai da prestadora (BUG-15). O envio ao servidor foi confirmado pela API (sync APPLIED e upload das imagens 200).</li>
  <li>Garantir que o cliente acompanhe a execução sem conseguir alterar dados técnicos: não verificado, porque não houve relatório visível ao cliente.</li>
  <li>Cadastros: editar, buscar, excluir e excluir item em uso não foram exercitados (unidades não podem ser excluídas, só inativadas). Sessão expirada e link de recuperação vencido (o token do portal vale 1 hora) também não.</li>
  <li>Recuperação de senha do app não foi repetida em outra conta, para não bloquear mais um usuário (BUG-23).</li>
  <li>"Solicitar acesso" do portal não foi concluído: exige verificação anti-robô.</li>
  <li>Fora do escopo da proposta: performance, carga e segurança (pentest).</li>
</ul>
<p><b>Navegadores e dispositivos:</b> Chromium 131 (Playwright 1.49) em desktop 1366×800 e emulação de Pixel 7 (app de campo inteiro; 7 telas do app web e 7 do portal); e-mails conferidos no Gmail web. Não houve celular físico, Firefox, Safari ou app instalável (o app de campo foi usado como PWA web).</p>
<p><b>Equipe e esforço:</b> a proposta prevê 3 testadores e 20 horas. A execução foi feita por um testador com automação (Playwright), em papéis separados: Clientes 1 e 2, Prestadoras 1 e 2, Responsável Técnico e Operator. Cada achado tem prints e o log das chamadas de API, com senhas, tokens e códigos omitidos.</p>
<p><b>Contas de teste:</b> ${d.contas.map(c => esc(c.id)).join(' · ')} — dados fictícios; senhas guardadas fora do relatório.</p>
</section>

<section><h2><span>09</span> · Próximos passos</h2>
<p><b>Antes do reteste (Backoffice Inspemax):</b></p>
<ol>
  <li>Cadastrar tipos de equipamento (UT e MT) — destrava BUG-15 e todas as OS.</li>
  <li>Habilitar RT nas prestadoras de teste e cadastrar procedimentos e instruções de trabalho.</li>
  <li>Ajustar o plano das prestadoras de teste para comportar Inspetor e Responsável Técnico.</li>
</ol>
<p><b>Retestar depois das correções:</b></p>
<ul>
  <li>Ciclo completo das 15 OS até a entrega e o encerramento pelo cliente, incluindo "Aguardando RT".</li>
  <li>Mapeamento de campos solicitação → OS → inspeção → portal (BUG-12, INC-20, INC-22).</li>
  <li>Datas e fusos horários entre app web, app de campo e portal (BUG-14, BUG-17).</li>
  <li>Links e conteúdo de todos os e-mails (BUG-19, INC-24, INC-27) e idioma por conta (TRA-06, TRA-08, TRA-14).</li>
  <li>Permissões por perfil na prestadora (BUG-20) e limite de usuários (BUG-21).</li>
  <li>Validações de cadastro (BUG-02, BUG-03, BUG-04, BUG-10, BUG-16, BUG-18).</li>
  <li>Recuperação de senha do app e do portal (BUG-23, BUG-24, INC-28) e uso no celular (INC-29, MEL-08).</li>
</ul>
</section>

<section><h2><span>10</span> · Critérios de conclusão (seção 10 da proposta)</h2>
<table class="cob"><thead><tr><th>Critério</th><th>Situação</th><th>Onde está</th></tr></thead><tbody>
<tr><td>As 15 OS identificadas, cada uma com o percurso concluído ou o impedimento registrado</td><td><b>Atendido</b>: 10 com percurso até o relatório de campo; 5 com impedimento (RT)</td><td>Seção 07 · painel "Matriz 15 OS"</td></tr>
<tr><td>Os 15 relatórios técnicos preenchidos pelo app de campo ou com o impedimento documentado com evidência</td><td><b>Atendido</b>: 10 preenchidos e sincronizados no app de campo; 5 impedidos (BUG-11). A entrega ao cliente está bloqueada (BUG-15)</td><td><code>evidencias/field/relatorio-OS-*</code></td></tr>
<tr><td>Cobertura exploratória registrada, mesmo com o roteiro travado</td><td><b>Atendido</b>, com as lacunas listadas na seção 08</td><td>Seção 08 · ${d.cenarios.length} cenários</td></tr>
</tbody></table>
</section>

<section><h2><span>11</span> · Fluxo da OS por tela (roteiro de reteste)</h2>
<p>Cada tela do ciclo da OS, na ordem em que é usada, com o usuário de teste que já existe, o que preencher, o que validar e o que foi encontrado. Serve de roteiro para o reteste depois das correções.</p>
<table class="cob"><thead><tr><th>Papel</th><th>Sistema</th><th>E-mail</th><th>Uso</th></tr></thead><tbody>
${FLUXO.usuarios.map(u => `<tr><td>${esc(u.papel)}</td><td>${esc(u.sistema)}</td><td>${esc(u.email)}</td><td>${esc(u.uso)}</td></tr>`).join('')}
</tbody></table>
<table class="cob" style="margin-top:8px"><thead><tr><th>#</th><th>Etapa</th><th>Sistema · tela</th><th>Usuário</th><th>O que fazer</th><th>O que validar</th><th>Status</th><th>Achados</th></tr></thead><tbody>
${FLUXO.passos.map(p => `<tr><td>${p.n}</td><td>${esc(p.etapa)}</td><td>${esc(p.sistema)} · ${esc(p.tela)}</td><td>${esc(p.usuario)}</td><td>${esc(p.acao)}</td><td>${esc(p.validar)}</td><td><b>${esc(p.status)}</b></td><td>${esc(p.achados)}</td></tr>`).join('')}
</tbody></table>
</section>

<section><h2><span>12</span> · Notificações: evento × canal × destinatário</h2>
<p>Conferido no sino do app (Prestadoras 1 e 2, todas as páginas), na central do portal (Clientes 1 e 2 em cada prestadora e o Operator do Cliente 1) e no Gmail (e-mails de contato@inspemax.com até 18/11). ${NOTIF.filter(x => x.email === 'Sim').length} eventos geram e-mail, ${NOTIF.filter(x => x.app === 'Sim').length} geram aviso no sistema e ${NOTIF.filter(x => x.app !== 'Sim' && x.email !== 'Sim').length} não geram aviso nenhum.</p>
<table class="cob"><thead><tr><th>#</th><th>Evento</th><th>Quem deveria saber</th><th>No sistema</th><th>E-mail</th><th>Observação</th></tr></thead><tbody>
${NOTIF.map(x => `<tr><td>${x.n}</td><td>${esc(x.evento)}</td><td>${esc(x.para)}</td><td><b>${esc(x.app)}</b></td><td><b>${esc(x.email)}</b></td><td>${esc(x.obs)}</td></tr>`).join('')}
</tbody></table>
<p>Evidências: <code>evidencias/notificacoes/</code> (prints e texto de cada central) e <code>evidencias/onboarding-email/</code> (prints e lista dos e-mails com links).</p>
</section>

<section><h2><span>13</span> · Rastreio chave → valor e limites dos campos</h2>
<p>${esc(KV.nota)}</p>
<table class="cob"><thead><tr><th>Campo (quem preenche)</th><th>Valor</th><th>Chave na API</th><th>Limite tela / API</th><th>Fila (prestadora)</th><th>OS (app)</th><th>App de campo</th><th>Portal (OS)</th><th>Chegou certo?</th></tr></thead><tbody>
${KV.linhas.map(l => `<tr><td>${esc(l.campo)} <small>(${esc(l.quem)})</small></td><td>${esc(l.valor)}</td><td><code>${esc(l.chave)}</code></td><td>${esc(l.telaMax)} / ${esc(l.apiMax)}</td><td>${esc(l.fila)}</td><td>${esc(l.os)}</td><td>${esc(l.campoApp)}</td><td>${esc(l.portal)}</td><td><b>${esc(l.ok)}</b></td></tr>`).join('')}
</tbody></table>
<p style="margin-top:8px"><b>Corte na digitação</b> — 4.999 caracteres digitados em cada campo de texto, sem salvar:</p>
<table class="cob"><thead><tr><th>Formulário</th><th>Campo</th><th>maxlength</th><th>Ficou com</th></tr></thead><tbody>
${LIM.map(r => `<tr><td>${esc(r.form)}</td><td>${esc(r.campo)}</td><td>${r.maxlength ?? '—'}</td><td>${r.aceitou}${r.cortou ? ' (cortou)' : ' (sem limite)'}</td></tr>`).join('')}
</tbody></table>
<p style="margin-top:8px"><b>Envio acima e no limite da API</b> (SOL-2026-0007, rejeitada depois):</p>
<ul>${LIMENV.map(t => `<li>${esc(t.tag)}: ${esc(JSON.stringify(t.tamanhos))} → ${t.protocolo ? 'enviada ' + esc(t.protocolo) + '; na prestadora todos os campos chegaram inteiros (marcador -FIM preservado)' : 'recusada: ' + esc(Object.values(t.errosApi || {}).flat().join(' · ')) + ' — tela: "' + esc(t.mensagemTela) + '"'}</li>`).join('')}</ul>
</section>

<section><h2><span>14</span> · Idiomas: sistema × papel × tópico</h2>
<p>${esc(I18N.nota)} Como cada idioma é trocado: app web pelo globo do cabeçalho (salvo no perfil); portal pelo seletor do cabeçalho (só vale na sessão, BUG-30); app de campo não tem seletor e segue o idioma do usuário definido no app web.</p>
<table class="cob"><thead><tr><th>Sistema</th><th>Papel</th><th>Tópico do fluxo</th><th>Português</th><th>Inglês</th><th>Espanhol</th></tr></thead><tbody>
${I18N.linhas.map(l => `<tr><td>${esc(l.sistema)}</td><td>${esc(l.papel)}</td><td>${esc(l.topico)}</td><td>${esc(l.pt)}</td><td>${esc(l.en)}</td><td>${esc(l.es)}</td></tr>`).join('')}
</tbody></table>
<p>Evidências: <code>evidencias/i18n/</code> — um print e o texto de cada tela em cada idioma (app-p2, portal-c2, portal-c1op, field-p2-en, field-p2-es) e <code>marcas.json</code> com as linhas em outro idioma.</p>
</section>
</body></html>`;

// mesmo fluxo em Markdown, para uso fora do PDF
const md = ['# Fluxo da OS por tela · roteiro de reteste', '', 'Gerado de `qa/fluxo-os.json`. Senhas ficam só no `.env.local`.', '', '## Usuários de teste existentes', '',
  '| Papel | Sistema | E-mail | Uso |', '|---|---|---|---|', ...FLUXO.usuarios.map(u => `| ${u.papel} | ${u.sistema} | ${u.email} | ${u.uso} |`), '',
  '## Passos', '', ...FLUXO.passos.flatMap(p => [`### ${p.n}. ${p.etapa} · ${p.sistema} · ${p.tela}`, '', `- **Usuário:** ${p.usuario}`, `- **O que fazer:** ${p.acao}`,
    `- **O que validar:** ${p.validar}`, `- **Status:** ${p.status}`, `- **Achados:** ${p.achados || '—'}`, `- **Evidência:** \`${p.evidencia}\``, ''])].join('\n');
fs.writeFileSync(path.join(OUT, 'fluxo-os-por-tela.md'), md);
fs.writeFileSync(path.join(OUT, 'idiomas-por-papel.md'), ['# Idiomas: sistema × papel × tópico', '', I18N.nota, '',
  '| Sistema | Papel | Tópico | Português | Inglês | Espanhol |', '|---|---|---|---|---|---|', ...I18N.linhas.map(l => `| ${l.sistema} | ${l.papel} | ${l.topico} | ${l.pt} | ${l.en} | ${l.es} |`)].join('\n'));
fs.writeFileSync(path.join(OUT, 'chave-valor-campos.md'), ['# Rastreio chave → valor e limites dos campos', '', KV.nota, '',
  '| Campo | Quem | Valor | Chave API | Limite tela / API | Fila | OS (app) | App de campo | Portal (OS) | Chegou certo? |', '|---|---|---|---|---|---|---|---|---|---|',
  ...KV.linhas.map(l => `| ${l.campo} | ${l.quem} | ${l.valor} | \`${l.chave}\` | ${l.telaMax} / ${l.apiMax} | ${l.fila} | ${l.os} | ${l.campoApp} | ${l.portal} | ${l.ok} |`), '',
  '## Corte na digitação (4.999 caracteres)', '', '| Formulário | Campo | maxlength | Ficou com |', '|---|---|---|---|',
  ...LIM.map(r => `| ${r.form} | ${r.campo} | ${r.maxlength ?? '—'} | ${r.aceitou}${r.cortou ? ' (cortou)' : ' (sem limite)'} |`), '',
  '## Envio acima e no limite da API', '', ...LIMENV.map(t => `- ${t.tag}: ${JSON.stringify(t.tamanhos)} → ${t.protocolo ? 'enviada ' + t.protocolo + ' (chegou inteiro na prestadora)' : 'recusada: ' + Object.values(t.errosApi || {}).flat().join(' · ')}`)].join('\n'));
fs.writeFileSync(path.join(OUT, 'matriz-notificacoes.md'), ['# Notificações: evento × canal × destinatário', '', 'Gerado de `qa/notificacoes.json`.', '',
  '| # | Evento | Quem deveria saber | No sistema | E-mail | Observação | Evidência |', '|---|---|---|---|---|---|---|',
  ...NOTIF.map(x => `| ${x.n} | ${x.evento} | ${x.para} | ${x.app} | ${x.email} | ${x.obs} | \`${x.ev}\` |`)].join('\n'));

const htmlPath = path.join(OUT, 'relatorio-final.html');
fs.writeFileSync(htmlPath, html);
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
await page.pdf({ path: path.join(OUT, 'Relatorio-QA-Inspemax.pdf'), format: 'A4', printBackground: true, margin: { top: '16mm', bottom: '16mm', left: '14mm', right: '14mm' },
  displayHeaderFooter: true, headerTemplate: '<span></span>',
  footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#888">Relatório de QA · Inspemax · confidencial · <span class="pageNumber"></span>/<span class="totalPages"></span></div>' });
await browser.close();

// planilha: CSV com BOM (abre direto no Excel)
const csvCel = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
const linhas = [['ID', 'Tipo', 'Severidade (bugs)', 'Prioridade sugerida', 'Título', 'Área', 'Perfil', 'OS', 'Ambiente', 'Passos', 'Esperado', 'Obtido', 'Hoje', 'Sugestão', 'Ganho', 'Frequência', 'Evidências'],
  ...A.map(a => [a.id, a.tipo, a.severidade, a.prioridade, a.titulo, a.area, a.perfil, a.os, a.ambiente, (a.passos || []).join(' | '), a.esperado, a.obtido, a.hoje, a.sugestao, a.ganho, a.frequencia, (a.evidencias || []).join(' | ')])];
fs.writeFileSync(path.join(OUT, 'achados.csv'), '﻿' + linhas.map(l => l.map(csvCel).join(';')).join('\r\n'));
const os = [['OS', 'Origem → destino', 'Técnica', 'Status', 'Percurso', 'Impedimento', 'Evidências'], ...d.os.map(o => [o.id, o.origem, o.metodo, o.status, o.etapas, o.impedimento, (o.evidencias || []).join(' | ')])];
fs.writeFileSync(path.join(OUT, 'matriz-15-os.csv'), '﻿' + os.map(l => l.map(csvCel).join(';')).join('\r\n'));
console.log('ok', A.length, 'achados');
