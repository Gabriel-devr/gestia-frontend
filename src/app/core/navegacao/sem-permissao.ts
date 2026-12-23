import { RedirectCommand, type Router } from '@angular/router';
import type { PapelEquipe, PapelSistema } from '@core/models';

/** O papel que a página recusada pedia. `Membro` é qualquer papel na equipe. */
export type PapelExigido = Exclude<PapelSistema, 'Usuario'> | PapelEquipe | 'Membro';

/** No `state` da navegação: a recusa veio da API, e a sessão em memória pode estar velha. */
export const RELER_SESSAO = 'relerSessao';

/**
 * No `info` da navegação logo após o login. O endereço guardado pode ser de quem usava a conta
 * antes; se não servir a quem entrou, a pessoa vai para o próprio início, e não para uma recusa.
 */
export const APOS_ENTRAR = 'aposEntrar';

/** Leva à tela sem permissão dizendo o que faltou. Vai no histórico para não sujar o endereço. */
export function paraSemPermissao(router: Router, exige?: PapelExigido): RedirectCommand {
  if (router.currentNavigation()?.extras.info === APOS_ENTRAR) {
    return new RedirectCommand(router.parseUrl('/'));
  }
  return new RedirectCommand(router.parseUrl('/sem-permissao'), { state: { exige } });
}

export function papelExigido(estado: unknown): PapelExigido | null {
  const exige = (estado as { exige?: PapelExigido } | null)?.exige;
  return exige ?? null;
}
