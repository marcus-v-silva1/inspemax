// Lote 19 (18/11): rastreio chave-valor e limites de campos.
import fs from 'node:fs';
const f = 'qa/data.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
const put = (col, item) => { const i = d[col].findIndex(x => x.id === item.id); i >= 0 ? (d[col][i] = item) : d[col].push(item); };
const Lm = 'evidencias/limites';
const b26 = d.achados.find(a => a.id === 'BUG-26');
b26.titulo = 'Campos da solicitação sem limite na tela: a API recusa acima do limite (TAG 100, Ativo 512, Área 256, Norma 256, Descrição 4.096) com erro genérico';
b26.obtido = "Nenhum campo de texto da solicitação tem maxlength (todos aceitaram 4.999 caracteres). A API recusa com 400 e lista o limite de cada campo ('TagId … maximum length of 100', 'Project … 512', 'Component … 256', 'Standard … 256', 'Reason … 4096'), mas a tela mostra só 'Não foi possível enviar a solicitação.' No limite exato tudo chega inteiro à prestadora (SOL-2026-0007, marcador -FIM preservado)";
b26.frequencia = '3 de 3 envios acima do limite'; b26.passos = ['Solicitar OS → preencher TAG/Ativo/Área/Norma com 600 caracteres e Descrição com 5.238', 'Enviar', 'Reenviar exatamente no limite informado pela API'];
b26.evidencias = [...new Set([...b26.evidencias, `${Lm}/resultado.json`, `${Lm}/envio/tentativas.json`, `${Lm}/envio/cliente/03-tentativa-1.png`, `${Lm}/envio/prestadora/02-detalhe.png`])];
put('achados', { id: 'BUG-28', tipo: 'Bug', severidade: 'MÉDIA', area: 'App de campo', perfil: 'Cliente 1 → Prestadora 1 (inspetor)', os: 'OS-02', ambiente: 'portal-dev → app-dev → field-dev',
  titulo: "Dados técnicos não chegam ao inspetor: 'Extensão da inspeção', motivo da solicitação e WPS/EPS somem antes do app de campo",
  passos: ["Cliente: Extensão = '100% das soldas', Descrição = '[QA Runbox] OS-02 …'", "Prestadora: WPS/EPS = 'WPS-QA-OS-02' no planejamento", 'Inspetor abre a inspeção no app de campo (etapa 1 Resumo)'],
  esperado: 'Inspetor vê extensão, motivo e WPS para executar o ensaio',
  obtido: "Fila mostra 'Extensão da inspeção 100% das soldas' e o Motivo; a OS não mostra a extensão; o app de campo mostra Obra/Projeto, Componente, TAG, Desenho e Normas, mas não extensão, motivo nem WPS. O portal também não mostra o motivo no detalhe da OS", frequencia: '1 de 1 (rastreio da OS-02)',
  evidencias: ['evidencias/mapeamento/fila-p1/03-solicitacao-0001.png', 'evidencias/os/OS-02-app-apos-campo/02-os.png', 'evidencias/field/relatorio-mapa-OS-02/01-etapa-1.png', 'qa/chave-valor.json'] });
put('achados', { id: 'INC-35', tipo: 'Inconsistência', prioridade: 'BAIXA', area: 'Solicitações e OS', perfil: 'Cliente 1', ambiente: 'portal-dev v0.0.287 · Revisão',
  titulo: 'Revisão da solicitação não mostra Área/Setor, Descrição, Extensão, Restrições nem anexos', passos: ['Solicitar OS → etapas 1–3 → Revisão'],
  esperado: 'Revisão com tudo o que será enviado', obtido: 'Mostra ativo, unidade, tipo, técnica, norma, prioridade, data, idioma e sistema; omite área, descrição, extensão, restrições/observações e anexos — o cliente envia sem conferir esses campos',
  evidencias: ['evidencias/os/solicitacoes-c1-p1/08-OS-02-etapa4-revisao.png', 'evidencias/gaps/solicitacao-anexo/1-cliente/07-etapa4-revisao.png'] });
put('achados', { id: 'INC-36', tipo: 'Inconsistência', prioridade: 'MÉDIA', area: 'Cadastros', perfil: 'Cliente / Prestadora', ambiente: 'portal-dev · app-dev',
  titulo: 'Limite de tamanho só existe no cadastro da prestadora; portal (cadastro, unidade, solicitação) e Nova Ordem aceitam texto sem limite',
  passos: ['Digitar 4.999 caracteres em cada campo de texto dos formulários (sem salvar)'],
  esperado: 'Todo campo com maxlength igual ao limite da API e contador quando o texto é longo',
  obtido: 'Cadastro da prestadora: maxlength 30–255 em todos os campos (correto). Portal: cadastro do cliente, nova unidade, solicitação (etapas 1–3) sem limite (só CNPJ 18 e UF 2). App · Nova Ordem: projeto, TAG, componente, desenho, WPS, descrição e restrições sem limite',
  evidencias: [`${Lm}/resultado.json`, `${Lm}/portal-c2/04-Portal-solicita-o-etapa-1.png`, `${Lm}/app-p2/02-App-Nova-Ordem.png`] });
put('cenarios', { id: 'CT-50', area: 'Solicitações e OS', titulo: 'Rastreio chave → valor da OS-02 em 6 telas (portal, API, fila, OS, campo, portal)', perfil: 'Cliente 1 / Prestadora 1', resultado: '21 campos rastreados: 9 ok, 5 parciais, 7 errados, perdidos ou não verificáveis', achados: ['BUG-12', 'BUG-28', 'INC-35', 'BUG-17'], evidencias: ['qa/chave-valor.json', 'qa/rastreio-os02.json'] });
put('cenarios', { id: 'CT-51', area: 'Cadastros', titulo: 'Corte na digitação: 35 campos de texto em 6 formulários (4.999 caracteres)', perfil: 'Cliente 2 / Prestadora 2 / visitante', resultado: '9 campos cortam (cadastro da prestadora, CNPJ, UF); 26 não têm limite', achados: ['INC-36', 'BUG-26'], evidencias: [`${Lm}/resultado.json`] });
put('cenarios', { id: 'CT-52', area: 'Solicitações e OS', titulo: 'Envio acima e no limite da API e chegada na prestadora (SOL-2026-0007, rejeitada depois)', perfil: 'Cliente 2 / Prestadora 1', resultado: 'Acima: recusa genérica. No limite: chega inteiro', achados: ['BUG-26'], evidencias: [`${Lm}/envio/tentativas.json`, `${Lm}/envio/prestadora/02-detalhe.png`] });
fs.writeFileSync(f, JSON.stringify(d, null, 2));
console.log(d.achados.length, d.cenarios.length);
