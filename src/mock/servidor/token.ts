import type { Id } from '@core/models';

const PREFIXO = 'mock.';

/** Leva só o id, para a sessão continuar valendo depois de recarregar a página. */
export const emitirToken = (usuarioId: Id) => PREFIXO + usuarioId;

export function lerToken(autorizacao: string | null): Id | null {
  const inicio = `Bearer ${PREFIXO}`;
  return autorizacao?.startsWith(inicio) ? autorizacao.slice(inicio.length) : null;
}
