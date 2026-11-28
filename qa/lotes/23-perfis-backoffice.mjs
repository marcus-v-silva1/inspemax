// Lote 23 (28/11): algum perfil consegue cadastrar tipos de equipamento ou habilitar RT? (código do app/portal + perfis existentes)
import fs from 'node:fs';
const f = 'qa/data.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
const put = (col, item) => { const i = d[col].findIndex(x => x.id === item.id); i >= 0 ? (d[col][i] = item) : d[col].push(item); };
const ev = (...l) => { for (const p of l) if (!fs.existsSync(p)) throw new Error('evidência inexistente: ' + p); return l; };
const A = 'evidencias/perfis-backoffice/analise-codigo.txt', RT = 'evidencias/mapeamento/app-prestadora1rt';

const b15 = d.achados.find(a => a.id === 'BUG-15');
if (!/Nenhum perfil/.test(b15.obtido)) b15.obtido += ". Nenhum perfil da prestadora resolve: o maior é o Administrador (que as contas de teste já têm), o Responsável Técnico vê a mesma tela, e no código do app o cadastro de tipo (POST /EquipmentType) existe no serviço mas nenhuma tela o chama. Só o Backoffice (usuário SUPER_ADMIN da Inspemax) configura tipos e técnicas";
b15.evidencias = [...new Set([...b15.evidencias, A, `${RT}/10-Equipamentos.png`, `${RT}/13-Configurac_o_es.png`])];
const b11 = d.achados.find(a => a.id === 'BUG-11');
if (!/NdtTechnique/.test(b11.obtido)) b11.obtido += ". Confirmado no código (28/11): o app só lê as técnicas (GET /NdtTechnique) e Configurações é somente leitura para todos os perfis; habilitar RT é do Backoffice";
b11.evidencias = [...new Set([...b11.evidencias, A])];

put('achados', { id: 'BUG-34', tipo: 'Bug', severidade: 'MÉDIA', area: 'Acesso', perfil: 'Usuário do Backoffice (SUPER_ADMIN)', ambiente: 'app-dev v0.1.320 · login',
  titulo: 'Login de usuário do Backoffice no app-dev redireciona para backoffice.inspemax.com, endereço que não existe',
  passos: ['Entrar em app-dev.inspemax.com/login com um usuário do Backoffice (token platform_access, papel SUPER_ADMIN)', 'Ver para onde o navegador é levado'],
  esperado: 'Ir para o Backoffice do mesmo ambiente: https://backoffice-dev.inspemax.com (responde 200)',
  obtido: "O código do app-dev tem backofficeUrl fixo 'https://backoffice.inspemax.com' (window.location.assign após o login). Esse host não resolve no DNS. Mesmo problema de configuração por ambiente do BUG-19 (links dos e-mails para produção). Verificado pelo código e pela resposta dos dois hosts; não houve login com usuário do Backoffice (não temos esse acesso)",
  frequencia: 'Sempre (configuração do build de dev)', evidencias: ev(A) });

put('cenarios', { id: 'CT-62', area: 'Perfis e permissões', titulo: 'Algum perfil consegue cadastrar tipos de equipamento ou habilitar RT? (código do app e do portal + perfis Administrador e Responsável Técnico)', perfil: 'Todos os perfis da prestadora e do cliente',
  resultado: 'Não. Administrador (maior perfil da prestadora) e Responsável Técnico veem Configurações "Somente leitura"; POST /EquipmentType não é chamado por nenhuma tela; técnicas só GET; portal sem tela. Só o Backoffice (SUPER_ADMIN, backoffice-dev.inspemax.com) configura — e o app-dev redireciona esse usuário para um host inexistente',
  achados: ['BUG-15', 'BUG-11', 'BUG-34'], evidencias: ev(A, `${RT}/13-Configurac_o_es.png`, 'evidencias/mapeamento/app-prestadora1/13-Configurac_o_es.png') });
fs.writeFileSync(f, JSON.stringify(d, null, 2));
console.log(d.achados.length, 'achados', d.achados.filter(a => a.tipo === 'Bug').length, 'bugs', d.cenarios.length, 'cenários');
