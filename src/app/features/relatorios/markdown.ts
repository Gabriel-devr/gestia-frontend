import { segmentarResposta } from '@shared/ui/citacao/fonte';

export type Trecho =
  { tipo: 'texto'; texto: string; forte: boolean } | { tipo: 'citacao'; ordem: number };

export type Bloco =
  | { tipo: 'paragrafo'; trechos: Trecho[] }
  | { tipo: 'lista'; numerada: boolean; itens: Trecho[][] };

export interface Secao {
  titulo: string | null;
  blocos: Bloco[];
}

const TITULO = /^#{1,6}\s+(.*?)\s*#*$/;
const ITEM = /^\s*(?:[-*+]|(\d+)[.)])\s+(.*)$/;

/**
 * Lê o markdown que a API devolve (títulos, parágrafos, listas, negrito e citações) como dados,
 * que o template mostra com elementos comuns. Nada vira HTML: uma tag no texto aparece como texto.
 */
export function lerMarkdown(markdown: string, ordens: readonly number[]): Secao[] {
  const secoes: Secao[] = [];
  let paragrafo: string[] = [];
  const secao = () => {
    let ultima = secoes.at(-1);
    if (!ultima) secoes.push((ultima = { titulo: null, blocos: [] }));
    return ultima;
  };
  const fecharParagrafo = () => {
    if (!paragrafo.length) return;
    secao().blocos.push({ tipo: 'paragrafo', trechos: lerLinha(paragrafo.join(' '), ordens) });
    paragrafo = [];
  };

  for (const linha of markdown.split(/\r?\n/)) {
    const titulo = TITULO.exec(linha);
    const item = ITEM.exec(linha);
    if (titulo) {
      fecharParagrafo();
      secoes.push({ titulo: semMarcas(titulo[1] ?? ''), blocos: [] });
    } else if (item) {
      fecharParagrafo();
      const numerada = item[1] !== undefined;
      const ultimo = secao().blocos.at(-1);
      const trechos = lerLinha(item[2] ?? '', ordens);
      // Itens seguidos, mesmo com uma linha em branco no meio, são da mesma lista.
      if (ultimo?.tipo === 'lista' && ultimo.numerada === numerada) ultimo.itens.push(trechos);
      else secao().blocos.push({ tipo: 'lista', numerada, itens: [trechos] });
    } else if (linha.trim()) {
      paragrafo.push(linha.trim());
    } else {
      fecharParagrafo();
    }
  }
  fecharParagrafo();
  return secoes;
}

function lerLinha(linha: string, ordens: readonly number[]): Trecho[] {
  return segmentarResposta(linha, ordens).flatMap((segmento): Trecho[] =>
    segmento.tipo === 'citacao'
      ? [segmento]
      : segmento.texto
          .split(/\*\*(.+?)\*\*/)
          // As posições ímpares são o que estava entre os asteriscos.
          .map((texto, i) => ({ tipo: 'texto' as const, texto, forte: i % 2 === 1 }))
          .filter(({ texto }) => texto),
  );
}

const semMarcas = (texto: string) => texto.replace(/\*\*(.+?)\*\*/g, '$1');
