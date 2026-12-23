import type { Id } from '@core/models';
import type { LinhaTrecho } from './tabelas';

const NAO_ENCONTREI = 'Não encontrei essa informação nos documentos vigentes da equipe.';

/** Junta o que cada trecho sustenta, com o número da fonte depois da afirmação. */
export function responder(trechoIds: Id[], trechos: LinhaTrecho[]): string {
  const afirmacoes = trechoIds.map((id) => trechos.find((t) => t.id === id)?.afirmacao ?? '');
  return afirmacoes.map((texto, i) => `${texto} [${i + 1}]`).join(' ') || NAO_ENCONTREI;
}
