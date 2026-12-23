import { type CadastrarMembro, PAPEIS_EQUIPE, type PessoaDaEmpresa } from '@core/models';
import { agora } from '../banco/datas';
import type { LinhaUsuario } from '../banco/tabelas';
import { verUsuario } from '../banco/visoes';
import type { Contexto } from '../servidor/contexto';
import {
  emailInvalido,
  falha,
  naoEncontrado,
  obrigatorio,
  semPermissao,
  senhaInvalida,
  validar,
} from '../servidor/erros';
import { criado, rota, type Rota, semConteudo } from '../servidor/roteador';

function daEmpresa(ctx: Contexto): LinhaUsuario[] {
  return ctx.banco.usuarios
    .filter((u) => u.organizacaoId === ctx.organizacaoId)
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

function pessoaDaRota(ctx: Contexto): LinhaUsuario {
  const usuario = daEmpresa(ctx).find((u) => u.id === ctx.param('id'));
  if (!usuario) throw naoEncontrado('Esta pessoa');
  return usuario;
}

/**
 * O Admin alcança a empresa toda. O Diretor, só os colaboradores das equipes que dirige, e nunca
 * quem também dirige alguma: com a senha nova, ele poderia agir na outra equipe.
 */
function podeRedefinirSenha(ctx: Contexto, alvo: LinhaUsuario): boolean {
  if (ctx.ehAdmin) return true;
  if (ctx.banco.equipes.some((e) => ctx.banco.vinculo(e.id, alvo.id)?.papel === 'Diretor')) {
    return false;
  }
  return ctx
    .equipesDirigidas()
    .some((e) => ctx.banco.vinculo(e.id, alvo.id)?.papel === 'Colaborador');
}

export const rotasUsuarios: Rota[] = [
  rota('GET', '/usuarios', 'empresa', (ctx) => {
    ctx.exigirAdmin();
    return daEmpresa(ctx).map((u) => verUsuario(ctx.banco, u));
  }),

  rota('GET', '/usuarios/opcoes', 'empresa', (ctx): PessoaDaEmpresa[] => {
    if (!ctx.ehAdmin && !ctx.equipesDirigidas().length) throw semPermissao();
    return daEmpresa(ctx)
      .filter((u) => u.ativo && u.papelSistema === 'Usuario')
      .map(({ id, nome, email }) => ({ id, nome, email }));
  }),

  rota('POST', '/usuarios', 'empresa', (ctx) => {
    if (!ctx.ehAdmin && !ctx.equipesDirigidas().length) throw semPermissao();
    const { nome, email, equipeId, papel, senha } = ctx.corpo<CadastrarMembro>();
    validar({
      nome: obrigatorio(nome, 'Informe o nome.'),
      email: emailInvalido(email),
      equipeId: obrigatorio(equipeId, 'Escolha a equipe.'),
      papel: !PAPEIS_EQUIPE.some((p) => p === papel) && 'Escolha o papel.',
      senha: senhaInvalida(senha),
    });
    if (!nome || !email || !papel || !senha) throw falha(400, 'Dados inválidos.');
    const equipe = ctx.equipe(equipeId);
    if (!ctx.ehAdmin && !ctx.dirige(equipe.id)) {
      throw semPermissao('Você só cadastra pessoas nas equipes que dirige.');
    }
    if (ctx.banco.usuarioPorEmail(email)) {
      throw falha(409, 'Este e-mail já está em uso.', 'email_cadastrado');
    }

    const usuario: LinhaUsuario = {
      id: ctx.banco.novoId(),
      organizacaoId: ctx.organizacaoId,
      nome: nome.trim(),
      email: email.trim(),
      senha,
      papelSistema: 'Usuario',
      ativo: true,
      criadoEm: agora(),
    };
    ctx.banco.usuarios.push(usuario);
    ctx.banco.vinculos.push({
      equipeId: equipe.id,
      usuarioId: usuario.id,
      papel,
      entrouEm: agora(),
      saiuEm: null,
    });
    return criado(verUsuario(ctx.banco, usuario));
  }),

  rota('PATCH', '/usuarios/:id/senha', 'empresa', (ctx) => {
    const alvo = pessoaDaRota(ctx);
    if (alvo.id === ctx.usuario.id) {
      throw falha(409, 'Você não pode redefinir a própria senha por aqui. Use "Esqueci a senha".');
    }
    if (!podeRedefinirSenha(ctx, alvo)) {
      throw semPermissao(
        'Você só redefine a senha de colaboradores das suas equipes que não dirigem nenhuma. Nos outros casos, fale com o Admin.',
      );
    }
    const { novaSenha } = ctx.corpo<{ novaSenha: string }>();
    validar({ novaSenha: senhaInvalida(novaSenha) });
    alvo.senha = novaSenha ?? alvo.senha;
    return semConteudo();
  }),

  rota('PATCH', '/usuarios/:id/status', 'empresa', (ctx) => {
    ctx.exigirAdmin();
    const alvo = pessoaDaRota(ctx);
    const { ativo } = ctx.corpo<{ ativo: boolean }>();
    validar({ ativo: typeof ativo !== 'boolean' && 'Informe se a pessoa fica ativa.' });
    if (!ativo && alvo.id === ctx.usuario.id) {
      throw falha(409, 'Você não pode desativar a própria conta.');
    }
    alvo.ativo = ativo ?? alvo.ativo;
    return verUsuario(ctx.banco, alvo);
  }),
];
