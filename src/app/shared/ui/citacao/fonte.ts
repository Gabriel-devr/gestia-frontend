import { formatDate } from '@angular/common';
import type { TrechoFonte } from '@core/models';

/** Trecho com o número que aparece na interface. Uma `Citacao` da API já serve. */
export interface Fonte extends TrechoFonte {
  ordem: number;
}

/** Numera as fontes de uma decisão ou de um relatório, que vêm da API só na ordem certa. */
export function numerarFontes(trechos: readonly TrechoFonte[]): Fonte[] {
  return trechos.map((trecho, i) => ({ ...trecho, ordem: i + 1 }));
}

/** "Página 4 de 18 · Procedimento · passo 7" */
export function localizacaoDaFonte(fonte: Fonte, comTotal = false): string {
  const total = comTotal ? ` de ${fonte.totalPaginas}` : '';
  return [`Página ${fonte.pagina}${total}`, fonte.tipo, fonte.secao].filter(Boolean).join(' · ');
}

/** Explica por que uma fonte que não vale mais ainda aparece e onde está a regra atual. */
export function avisoDaFonte({ vigencia, substituidoPor }: Fonte): string | null {
  if (vigencia === 'Revogado') return 'Documento revogado. Confira com a direção o que vale agora.';
  if (vigencia !== 'Substituido') return null;
  if (!substituidoPor) return 'Documento substituído. Confira a versão vigente.';
  const data = formatDate(substituidoPor.em, 'dd/MM/yyyy', 'en-US');
  return `Substituído por ${substituidoPor.titulo} em ${data}. Confira a versão vigente.`;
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
