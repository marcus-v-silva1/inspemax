// Lote 16 (18/11): testes que estavam pendentes — celular, rejeição, clique duplo e recuperação de senha.
import fs from 'node:fs';
const f = 'qa/data.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
const put = (col, item) => { const i = d[col].findIndex(x => x.id === item.id); i >= 0 ? (d[col][i] = item) : d[col].push(item); };
const R = 'evidencias/recuperacao-senha';

put('achados', { id: 'BUG-23', tipo: 'Bug', severidade: 'CRÍTICA', area: 'Conta e acesso', perfil: 'Prestadora 1 (Responsável Técnico)', ambiente: 'app-dev v0.1.320 · POST /Auth/forgot-password e /Auth/login',
  titulo: 'Recuperação de senha do app deixa o usuário sem acesso: senha antiga é invalidada e a senha temporária não entra (falta a tela de troca obrigatória)',
  passos: ['app-dev → Forgot password? → informar o e-mail → Send', 'Tentar entrar com a senha antiga', 'Entrar com a senha temporária recebida por e-mail'],
  esperado: 'Entrar com a senha temporária e cair na tela de troca obrigatória; a senha antiga só deixaria de valer depois da troca',
  obtido: "Senha antiga passa a dar 401 'Usuário ou Senha incorreta!' logo após o pedido. Com a temporária, a API responde 200 com mustChangePassword=true, mas a tela fica em /login sem mensagem por 20 s. A conta do Responsável Técnico ficou bloqueada",
  frequencia: '1 de 1 (conta bloqueada; não repetido para não bloquear outra)', evidencias: [`${R}/1-pedir/03-app.png`, `${R}/3-app-troca/01-senha-antiga.png`, `${R}/4-app-login-temporaria/03-apos-20s.png`, `${R}/4-app-login-temporaria/resposta-login.txt`] });
put('achados', { id: 'BUG-24', tipo: 'Bug', severidade: 'ALTA', area: 'Conta e acesso', perfil: 'Prestadora (qualquer usuário)', ambiente: 'app-dev v0.1.320 · e-mail "Inspemax - Recuperação de senha"',
  titulo: 'App envia a senha temporária em texto no e-mail e troca a senha de qualquer conta só com o endereço de e-mail',
  passos: ['Pedir "Forgot password?" informando o e-mail de outra pessoa', 'Ver o e-mail recebido'],
  esperado: 'Link de redefinição de uso único e com prazo (como o portal faz com token); a senha atual continua válida até a pessoa confirmar',
  obtido: "E-mail traz 'Sua senha temporária é: ••••' em texto e a senha atual é invalidada na hora. Qualquer um que saiba o e-mail de um usuário consegue tirar o acesso dele (a mensagem 'Se o email estiver cadastrado, uma nova senha será enviada' não pede confirmação)",
  frequencia: '1 de 1', evidencias: ['evidencias/onboarding-email/10-recuperacao-app-senha-temporaria.jpg', `${R}/3-app-troca/01-senha-antiga.png`] });
put('achados', { id: 'INC-28', tipo: 'Inconsistência', prioridade: 'MÉDIA', area: 'Conta e acesso', perfil: 'Cliente 1 (Operator)', ambiente: 'portal-dev v0.0.287 · /forgot-password, /reset-password',
  titulo: 'Recuperação de senha do portal funciona, mas exige copiar um token de 64 caracteres e usa outro mecanismo que o app',
  passos: ['Portal → Esqueci minha senha → e-mail → Enviar instruções', "Abrir o e-mail 'Inspemax - Password reset'", "Voltar ao portal → 'Já tenho um código' → colar o token → nova senha", 'Reusar o mesmo token'],
  esperado: 'Link clicável no e-mail, no idioma do usuário, e mensagem clara quando o token já foi usado',
  obtido: "E-mail em inglês com token de 64 caracteres para copiar (sem link); o link 'Já tenho um código' só aparece depois de um novo envio; o primeiro envio ficou em 'Enviando...'. Redefinição OK e login com a nova senha OK. Reuso: API diz 'Token de redefinição inválido ou expirado', a tela diz 'Não foi possível concluir a operação'. App e portal usam mecanismos diferentes (senha temporária x token)",
  evidencias: ['evidencias/onboarding-email/11-recuperacao-portal-token.jpg', `${R}/5-portal-token/03-uso1-resultado.png`, `${R}/5-portal-token/06-reuso-resultado.png`, `${R}/5-portal-token/07-login-senha-nova.png`] });
put('achados', { id: 'INC-29', tipo: 'Inconsistência', prioridade: 'BAIXA', area: 'Navegação geral', perfil: 'Prestadora 1', ambiente: 'app-dev v0.1.320 · Pixel 7 (412 px)',
  titulo: 'No celular, botões e tabelas do app web ficam cortados na borda direita',
  passos: ['Abrir o app web no celular', 'Equipamentos / Dashboard / Clientes'],
  esperado: 'Botão inteiro visível e tabela com rolagem horizontal ou em formato de cartão (como o portal faz)',
  obtido: "'+ Novo Equipamento' cortado; tabela mostra só Nome/Tipo/Modelo/Número de Série (Fabricante, Validade, Transdutor e Ações ficam fora, sem indicação de rolagem); abas de Clientes e tabela 'Últimas Ordens' do Dashboard passam da tela",
  evidencias: ['evidencias/mobile/app-prestadora1/06-app-equipamentos.png', 'evidencias/mobile/app-prestadora1/02-app-dashboard.png', 'evidencias/mobile/app-prestadora1/05-app-clientes.png'] });
put('achados', { id: 'MEL-08', tipo: 'Melhoria', area: 'Conta e acesso', perfil: 'Cliente', titulo: 'No celular, o login do portal fica duas telas abaixo do texto de apresentação',
  hoje: "Em 412 px o usuário rola por logo, slogan e o painel 'Status da operação' (números fixos) antes de ver os campos de e-mail e senha",
  sugestao: 'Mostrar o formulário primeiro no celular (ou esconder o painel de apresentação)', ganho: 'Login mais rápido no campo, sem rolagem',
  evidencias: ['evidencias/mobile/portal-login-mobile.png'] });
const i24 = d.achados.find(a => a.id === 'INC-24');
if (!i24.obtido.includes('SOL-2026-0005')) { i24.obtido += ". Também sem e-mail ao cliente quando a solicitação foi rejeitada (SOL-2026-0005, 18/11 09:40) — só notificação 'Crítica' no portal"; i24.evidencias.push('evidencias/os/rejeicao/3-cliente-confere/05-notificacoes.png'); }

put('cenarios', { id: 'CT-37', area: 'Solicitações e OS', titulo: 'Prestadora rejeita uma solicitação (justificativa vazia, curta e válida) e o cliente confere', perfil: 'Cliente 1 / Prestadora 1', resultado: 'OK: botão bloqueado até 3 caracteres; cliente vê Rejected, motivo, linha do tempo e "Reopen request"; notificação crítica no portal; sem e-mail', achados: ['INC-24', 'DIG-05'], evidencias: ['evidencias/os/rejeicao/2-prestadora-rejeita/03-justificativa-curta.png', 'evidencias/os/rejeicao/3-cliente-confere/04-detalhe.png', 'evidencias/os/rejeicao/3-cliente-confere/05-notificacoes.png'] });
put('cenarios', { id: 'CT-38', area: 'Navegação geral', titulo: 'Clique duplo em Salvar (unidade no portal e unidade de cliente avulso no app)', perfil: 'Cliente 2 / Prestadora 2', resultado: 'OK: 1 POST e 1 registro em cada sistema', achados: [], evidencias: ['evidencias/duplo-clique/portal-unidade-c2/03-apos-duplo-clique.png', 'evidencias/duplo-clique/app-unidade-avulso-p2/02-apos-duplo-clique.png'] });
put('cenarios', { id: 'CT-39', area: 'Conta e acesso', titulo: 'Recuperação de senha até o fim (portal e app), e-mail inexistente e reuso do link/token', perfil: 'Cliente 1 Operator / Prestadora 1 RT', resultado: 'Portal OK (com ressalvas); app bloqueia o usuário', achados: ['BUG-23', 'BUG-24', 'INC-28'], evidencias: [`${R}/5-portal-token/07-login-senha-nova.png`, `${R}/4-app-login-temporaria/03-apos-20s.png`] });
put('cenarios', { id: 'CT-40', area: 'Navegação geral', titulo: 'App web e portal no celular (Pixel 7): 7 telas do app e 7 do portal', perfil: 'Prestadora 1 / Cliente 2', resultado: 'Sem rolagem lateral na página; app corta botões e tabelas; portal usa cartões e funciona', achados: ['INC-29', 'MEL-08'], evidencias: ['evidencias/mobile/app-prestadora1/06-app-equipamentos.png', 'evidencias/mobile/portal-cliente2/05-portal-minhas-os.png'] });
const c7 = d.cenarios.find(c => c.id === 'CT-07'); c7.resultado = 'Concluído em CT-16, CT-22 e CT-39 (login, senha errada e recuperação de senha)'; for (const x of ['BUG-23', 'INC-28']) if (!c7.achados.includes(x)) c7.achados.push(x);
const c11 = d.cenarios.find(c => c.id === 'CT-11'); c11.resultado = 'Clique duplo OK (CT-38); convite repetido gera 2 e-mails (BUG-22); edição após encerramento não executada (nenhuma OS encerra)';
const rt = d.contas.find(c => c.id.includes('Responsável Técnico')); rt.status = 'BLOQUEADA após recuperação de senha (BUG-23)'; rt.obs = 'Senha antiga inválida; temporária não entra';
const op = d.contas.find(c => c.id.includes('Operator')); op.status = 'Ativo · senha redefinida pelo portal (nova senha em .env.local)';
fs.writeFileSync(f, JSON.stringify(d, null, 2));
console.log(d.achados.length, d.cenarios.length);
