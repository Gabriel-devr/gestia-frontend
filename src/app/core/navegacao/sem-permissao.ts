import { RedirectCommand, type Router } from '@angular/router';
import type { PapelEquipe, PapelSistema } from '@core/models';

/** O papel que a página recusada pedia. `Membro` é qualquer papel na equipe. */
export type PapelExigido = Exclude<PapelSistema, 'Usuario'> | PapelEquipe | 'Membro';

/** Leva à tela sem permissão dizendo o que faltou. Vai no histórico para não sujar o endereço. */
export function paraSemPermissao(router: Router, exige?: PapelExigido): RedirectCommand {
  return new RedirectCommand(router.parseUrl('/sem-permissao'), { state: { exige } });
}

export function papelExigido(estado: unknown): PapelExigido | null {
  const exige = (estado as { exige?: PapelExigido } | null)?.exige;
  return exige ?? null;
}
