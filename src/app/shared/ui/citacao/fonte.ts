import type { DataHora, StatusDocumento, TipoDocumento, TrechoFonte } from '@core/models';

/**
 * Fonte numerada como a interface a mostra. Uma `Citacao` da API já serve; o resto enriquece o
 * card e o painel quando a tela tiver os dados do documento.
 */
export interface Fonte extends TrechoFonte {
  ordem: number;
  tipo?: TipoDocumento;
  /** Onde o trecho está dentro da página: "seção 4.3". */
  secao?: string;
  totalPaginas?: number;
  vigencia?: StatusDocumento;
  /** Aviso quando a fonte não vale mais, com a saída: "Substituída por X. Confira a vigente." */
  aviso?: string;
  enviadoPor?: string;
  enviadoEm?: DataHora;
  /** Parágrafos vizinhos do trecho, para ler no contexto. */
  antes?: readonly string[];
  depois?: readonly string[];
}

/** "Página 4 de 18 · Procedimento · passo 7" */
export function localizacaoDaFonte(fonte: Fonte, comTotal = false): string {
  const total = comTotal && fonte.totalPaginas ? ` de ${fonte.totalPaginas}` : '';
  return [`Página ${fonte.pagina}${total}`, fonte.tipo, fonte.secao].filter(Boolean).join(' · ');
}

export type Segmento = { tipo: 'texto'; texto: string } | { tipo: 'citacao'; ordem: number };

/**
 * Separa a resposta nos números que viram marcadores. Um `[7]` sem fonte correspondente continua
 * como texto, para nunca haver um marcador que não abre nada.
 */
export function segmentarResposta(resposta: string, ordens: readonly number[]): Segmento[] {
  const segmentos: Segmento[] = [];
  const acrescentar = (texto: string) => {
    if (!texto) return;
    const ultimo = segmentos.at(-1);
    if (ultimo?.tipo === 'texto') ultimo.texto += texto;
    else segmentos.push({ tipo: 'texto', texto });
  };

  let fim = 0;
  for (const achado of resposta.matchAll(/\s*\[(\d+)\]/g)) {
    const ordem = Number(achado[1]);
    acrescentar(resposta.slice(fim, achado.index));
    if (ordens.includes(ordem)) segmentos.push({ tipo: 'citacao', ordem });
    else acrescentar(achado[0]);
    fim = achado.index + achado[0].length;
  }
  acrescentar(resposta.slice(fim));
  return segmentos;
}
