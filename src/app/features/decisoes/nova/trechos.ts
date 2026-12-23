import type { Consulta, Id, TrechoFonte } from '@core/models';

export interface GrupoDeTrechos {
  pergunta: string;
  trechos: TrechoFonte[];
}

/** Trechos por pergunta, cada um só uma vez e sem os que a decisão já tem. */
export function agruparTrechos(
  consultas: readonly Consulta[],
  vinculados: readonly Id[],
): GrupoDeTrechos[] {
  const vistos = new Set(vinculados);
  return consultas
    .map(({ pergunta, citacoes }) => ({
      pergunta,
      trechos: citacoes.filter(({ trechoId }) => {
        if (vistos.has(trechoId)) return false;
        vistos.add(trechoId);
        return true;
      }),
    }))
    .filter(({ trechos }) => trechos.length > 0);
}

/** Procura no título e no texto do trecho, sem diferenciar acentos nem maiúsculas. */
export function buscarTrechos(grupos: readonly GrupoDeTrechos[], busca: string): GrupoDeTrechos[] {
  const termo = simplificar(busca);
  return grupos
    .map(({ pergunta, trechos }) => ({
      pergunta,
      trechos: trechos.filter(({ documentoTitulo, trecho }) =>
        simplificar(`${documentoTitulo} ${trecho}`).includes(termo),
      ),
    }))
    .filter(({ trechos }) => trechos.length > 0);
}

function simplificar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}
