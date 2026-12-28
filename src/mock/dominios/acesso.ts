import type {
  CadastrarEmpresa,
  Credenciais,
  RedefinirSenhaComToken,
  RespostaLogin,
  Usuario,
  UsuarioAtual,
} from '@core/models';
import { agora } from '../banco/datas';
import type { LinhaUsuario } from '../banco/tabelas';
import { verMinhasEquipes } from '../banco/visoes';
import { emailInvalido, falha, obrigatorio, senhaInvalida, validar } from '../servidor/erros';
import { criado, rota, type Rota, rotaPublica, semConteudo } from '../servidor/roteador';
import { emitirToken } from '../servidor/token';

function verUsuarioLogado(u: LinhaUsuario): Usuario {
  return {
    id: u.id,
    nome: u.nome,
    email: u.email,
    papelSistema: u.papelSistema,
    organizacaoId: u.organizacaoId,
  };
}

const abrirSessao = (usuario: LinhaUsuario): RespostaLogin => ({
  token: emitirToken(usuario.id),
  usuario: verUsuarioLogado(usuario),
});

/** O CNPJ aceita letras nas doze primeiras posições desde 2026. */
const normalizarCnpj = (cnpj = '') => cnpj.replace(/[.\-/\s]/g, '').toUpperCase();

export const rotasAcesso: Rota[] = [
  rotaPublica('POST', '/auth/login', (ctx) => {
    const { email, senha } = ctx.corpo<Credenciais>();
    validar({
      email: obrigatorio(email, 'Informe seu e-mail.'),
      senha: obrigatorio(senha, 'Informe sua senha.'),
    });
    const usuario = ctx.banco.usuarioPorEmail(email ?? '');
    if (!usuario || usuario.senha !== senha) {
      throw falha(401, 'E-mail ou senha incorretos.', 'credenciais_invalidas');
    }
    if (ctx.banco.empresaSuspensa(usuario)) {
      throw falha(403, 'O acesso da sua empresa está suspenso.', 'empresa_suspensa');
    }
    if (!usuario.ativo) {
      throw falha(403, 'Sua conta está desativada. Fale com o Admin.', 'usuario_inativo');
    }
    return abrirSessao(usuario);
  }),

  rotaPublica('POST', '/empresas/cadastro', (ctx) => {
    const { empresa, admin } = ctx.corpo<CadastrarEmpresa>();
    const cnpj = normalizarCnpj(empresa?.cnpj);
    validar({
      'empresa.nome': obrigatorio(empresa?.nome, 'Informe o nome da empresa.'),
      'empresa.cnpj': !/^[A-Z0-9]{12}\d{2}$/.test(cnpj) && 'Informe um CNPJ válido.',
      'admin.nome': obrigatorio(admin?.nome, 'Informe seu nome.'),
      'admin.email': emailInvalido(admin?.email),
      'admin.senha': senhaInvalida(admin?.senha),
    });
    if (!empresa || !admin) throw falha(400, 'Dados inválidos.');
    if (ctx.banco.organizacoes.some((o) => normalizarCnpj(o.cnpj) === cnpj)) {
      throw falha(409, 'Este CNPJ já tem cadastro.', 'cnpj_cadastrado');
    }
    if (ctx.banco.usuarioPorEmail(admin.email)) {
      throw falha(409, 'Este e-mail já está em uso.', 'email_cadastrado');
    }

    const organizacaoId = ctx.banco.novoId();
    ctx.banco.organizacoes.push({
      id: organizacaoId,
      nome: empresa.nome.trim(),
      cnpj: empresa.cnpj,
      status: 'Ativa',
      criadoEm: agora(),
      usoInicial: { usuarios: 0, documentos: 0, consultasNoMes: 0 },
    });
    const usuario: LinhaUsuario = {
      id: ctx.banco.novoId(),
      organizacaoId,
      nome: admin.nome.trim(),
      email: admin.email.trim(),
      senha: admin.senha,
      papelSistema: 'Admin',
      ativo: true,
      criadoEm: agora(),
    };
    ctx.banco.usuarios.push(usuario);
    return criado(abrirSessao(usuario));
  }),

  rotaPublica('POST', '/auth/esqueci-senha', (ctx) => {
    const { email } = ctx.corpo<{ email: string }>();
    validar({ email: emailInvalido(email) });
    const usuario = ctx.banco.usuarioPorEmail(email ?? '');
    // Sempre 204: a resposta não revela se o e-mail existe. O SuperAdmin não usa este caminho.
    if (usuario?.ativo && usuario.papelSistema !== 'SuperAdmin') {
      const token = ctx.banco.novoId();
      ctx.banco.tokensDeSenha.set(token, usuario.id);
      console.info(`[mock] Link de nova senha: /redefinir-senha?token=${token}`);
    }
    return semConteudo();
  }),

  rotaPublica('POST', '/auth/redefinir-senha', (ctx) => {
    const { token, novaSenha } = ctx.corpo<RedefinirSenhaComToken>();
    validar({ novaSenha: senhaInvalida(novaSenha) });
    const usuarioId = ctx.banco.tokensDeSenha.get(token ?? '');
    const usuario = ctx.banco.usuarios.find((u) => u.id === usuarioId);
    if (!usuario || !novaSenha) throw falha(400, 'Este link expirou ou já foi usado.');
    usuario.senha = novaSenha;
    ctx.banco.tokensDeSenha.delete(token ?? '');
    return semConteudo();
  }),

  // Os tokens daqui não vencem. Um 401 é sempre o fim da sessão.
  rotaPublica('POST', '/auth/renovar', () => {
    throw falha(401, 'Sua sessão terminou. Entre de novo.');
  }),

  rotaPublica('POST', '/auth/sair', () => semConteudo()),

  rota('GET', '/me', 'logado', ({ banco, usuario }): UsuarioAtual => {
    const organizacao = banco.organizacoes.find((o) => o.id === usuario.organizacaoId);
    return {
      ...verUsuarioLogado(usuario),
      organizacaoNome: organizacao?.nome ?? null,
      equipes: verMinhasEquipes(banco, usuario.id),
    };
  }),
];
