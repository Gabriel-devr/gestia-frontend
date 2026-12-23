import type { Consulta, Decisao, Id, TrechoFonte } from '@core/models';

/** Valores com que o formulário abre, vindos da resposta do assistente ou de outra decisão. */
export interface Origem {
  campos: { titulo: string; contexto: string; alternativas: string; justificativa: string };
  fontes: TrechoFonte[];
  consultaOrigemId: Id | null;
}

export const SEM_ORIGEM: Origem = {
  campos: { titulo: '', contexto: '', alternativas: '', justificativa: '' },
  fontes: [],
  consultaOrigemId: null,
};

/** A pergunta e a resposta viram o contexto, sem os números das citações. */
export function daConsulta({ id, pergunta, resposta, citacoes }: Consulta): Origem {
  const semCitacoes = resposta.replace(/\s*\[\d+\]/g, '').trim();
  return {
    campos: { ...SEM_ORIGEM.campos, contexto: `${pergunta}\n${semCitacoes}` },
    fontes: citacoes,
    consultaOrigemId: id,
  };
}

/** Uma decisão rejeitada volta inteira, para a pessoa corrigir o que a direção pediu. */
export function daDecisao(decisao: Decisao): Origem {
  const { titulo, contexto, alternativas, justificativa, fontes, consultaOrigemId } = decisao;
  return {
    campos: { titulo, contexto, alternativas, justificativa },
    fontes,
    consultaOrigemId,
  };
}
