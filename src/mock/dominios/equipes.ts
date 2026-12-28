import {
  type AdicionarMembro,
  type CriarEquipe,
  type EditarEquipe,
  type Id,
  PAPEIS_EQUIPE,
} from '@core/models';
import { agora } from '../banco/datas';
import type { LinhaVinculo } from '../banco/tabelas';
import { verEquipe, verEquipeResumo, verMembro, verMembros } from '../banco/visoes';
import type { Contexto } from '../servidor/contexto';
import { falha, naoEncontrado, obrigatorio, semPermissao, validar } from '../servidor/erros';
import { criado, rota, type Rota, semConteudo } from '../servidor/roteador';

/** Pode entrar em equipe quem é da empresa, está ativo e não é o Admin, que já acessa todas. */
function podeSerMembro(ctx: Contexto, usuarioId: Id | undefined): boolean {
  return ctx.banco.usuarios.some(
    (u) =>
      u.id === usuarioId &&
      u.organizacaoId === ctx.organizacaoId &&
      u.ativo &&
      u.papelSistema === 'Usuario',
  );
}

const podeRedefinirSenha = (ctx: Contexto) => (usuarioId: Id) => ctx.podeRedefinirSenha(usuarioId);

/** Quem volta para a equipe reabre o vínculo antigo, porque a chave é equipe + usuário. */
function vincular(ctx: Contexto, equipeId: Id, { usuarioId, papel }: AdicionarMembro) {
  const vinculo: LinhaVinculo = { equipeId, usuarioId, papel, entrouEm: agora(), saiuEm: null };
  const antigo = ctx.banco.vinculos.find(
    (v) => v.equipeId === equipeId && v.usuarioId === usuarioId,
  );
  if (antigo) return Object.assign(antigo, vinculo);
  ctx.banco.vinculos.push(vinculo);
  return vinculo;
}

function validarNome(ctx: Contexto, nome: string | undefined, equipeId?: Id): void {
  validar({ nome: obrigatorio(nome, 'Informe o nome da equipe.') });
  const repetida = ctx.banco.equipes.some(
    (e) =>
      e.organizacaoId === ctx.organizacaoId &&
      e.id !== equipeId &&
      e.nome.toLowerCase() === nome?.trim().toLowerCase(),
  );
  if (repetida) throw falha(409, 'Já existe uma equipe com este nome.');
}

export const rotasEquipes: Rota[] = [
  rota('GET', '/equipes', 'empresa', (ctx) => {
    const visiveis = ctx.ehAdmin
      ? ctx.banco.equipes.filter((e) => e.organizacaoId === ctx.organizacaoId)
      : ctx.equipesDirigidas();
    if (!ctx.ehAdmin && !visiveis.length) throw semPermissao();
    return visiveis
      .map((e) => verEquipeResumo(ctx.banco, e))
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  }),

  rota('POST', '/equipes', 'empresa', (ctx) => {
    if (!ctx.ehAdmin && !ctx.equipesDirigidas().length) throw semPermissao();
    const { nome, descricao, membros = [] } = ctx.corpo<CriarEquipe>();
    validarNome(ctx, nome);
    const convidados = membros.filter((m) => m.usuarioId !== ctx.usuario.id);
    validar({
      membros:
        !convidados.every(
          (m) => podeSerMembro(ctx, m.usuarioId) && PAPEIS_EQUIPE.includes(m.papel),
        ) && 'Escolha só pessoas ativas da empresa.',
    });

    const equipe = {
      id: ctx.banco.novoId(),
      organizacaoId: ctx.organizacaoId,
      nome: nome?.trim() ?? '',
      descricao: descricao?.trim() ?? '',
      ativa: true,
    };
    ctx.banco.equipes.push(equipe);
    if (!ctx.ehAdmin) vincular(ctx, equipe.id, { usuarioId: ctx.usuario.id, papel: 'Diretor' });
    convidados.forEach((m) => vincular(ctx, equipe.id, m));
    return criado(verEquipe(ctx.banco, equipe, podeRedefinirSenha(ctx)));
  }),

  rota('GET', '/equipes/:equipeId', 'empresa', (ctx) =>
    verEquipe(ctx.banco, ctx.exigirGestao(), podeRedefinirSenha(ctx)),
  ),

  rota('PUT', '/equipes/:equipeId', 'empresa', (ctx) => {
    ctx.exigirAdmin();
    const equipe = ctx.equipe();
    const { nome, descricao } = ctx.corpo<EditarEquipe>();
    validarNome(ctx, nome, equipe.id);
    equipe.nome = nome?.trim() ?? equipe.nome;
    equipe.descricao = descricao?.trim() ?? '';
    return verEquipe(ctx.banco, equipe, podeRedefinirSenha(ctx));
  }),

  rota('GET', '/equipes/:equipeId/membros', 'empresa', (ctx) =>
    verMembros(ctx.banco, ctx.exigirGestao().id, podeRedefinirSenha(ctx)),
  ),

  rota('POST', '/equipes/:equipeId/membros', 'empresa', (ctx) => {
    const equipe = ctx.exigirGestao();
    const { usuarioId, papel } = ctx.corpo<AdicionarMembro>();
    validar({
      usuarioId: !podeSerMembro(ctx, usuarioId) && 'Escolha uma pessoa ativa da empresa.',
      papel: !PAPEIS_EQUIPE.some((p) => p === papel) && 'Escolha o papel.',
    });
    if (!usuarioId || !papel) throw falha(400, 'Dados inválidos.');
    if (ctx.banco.vinculo(equipe.id, usuarioId)) {
      throw falha(409, 'Esta pessoa já faz parte da equipe.');
    }
    const vinculo = vincular(ctx, equipe.id, { usuarioId, papel });
    return criado(verMembro(ctx.banco, vinculo, podeRedefinirSenha(ctx)));
  }),

  rota('DELETE', '/equipes/:equipeId/membros/:usuarioId', 'empresa', (ctx) => {
    const equipe = ctx.exigirGestao();
    const vinculo = ctx.banco.vinculo(equipe.id, ctx.param('usuarioId'));
    if (!vinculo) throw naoEncontrado('Este vínculo');
    const restaDirecao = verMembros(ctx.banco, equipe.id).some(
      (m) => m.papel === 'Diretor' && m.ativo && m.usuarioId !== vinculo.usuarioId,
    );
    if (vinculo.papel === 'Diretor' && !restaDirecao) {
      throw falha(
        409,
        'A equipe não pode ficar sem diretor. Adicione outro antes de encerrar este vínculo.',
      );
    }
    vinculo.saiuEm = agora();
    return semConteudo();
  }),
];
