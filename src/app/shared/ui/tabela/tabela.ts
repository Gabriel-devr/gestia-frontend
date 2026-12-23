import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  contentChild,
  contentChildren,
  input,
  model,
  output,
} from '@angular/core';
import { Icone } from '../icone/icone';
import { Esqueleto } from '../estados/esqueleto';
import { Celula } from './celula';
import { Paginacao } from './paginacao';

export interface Coluna {
  id: string;
  titulo: string;
  /** Largura em CSS. Sem ela, a coluna divide o que sobrar. */
  largura?: string;
  ordenavel?: boolean;
  /** Esconde o título na tela, mas não do leitor de tela. Útil na coluna de ações. */
  tituloOculto?: boolean;
  /** `numero` alinha à direita; `botoes` também, com a margem do botão de texto. */
  tipo?: 'numero' | 'botoes';
  /** Forma do bloco enquanto carrega. */
  esqueleto?: 'titulo' | 'pessoa' | 'texto' | 'chip' | 'acao';
  /** Larguras do bloco, em sequência pelas linhas, para ele ter a medida do conteúdo. */
  larguras?: readonly number[];
  /** O mesmo para a segunda linha de `titulo` e `pessoa`. */
  largurasApoio?: readonly number[];
}

export interface Ordem {
  coluna: string;
  direcao: 'asc' | 'desc';
}

/** Medidas de quem não informa `larguras`. Nos títulos elas variam, para o bloco parecer texto. */
const LARGURAS: Record<NonNullable<Coluna['esqueleto']>, readonly number[]> = {
  titulo: [168, 249, 146, 166, 155],
  pessoa: [150, 190, 120, 170, 140, 180, 130, 160],
  texto: [82],
  chip: [73],
  acao: [16],
};

const naVez = (medidas: readonly number[], linha: number) => medidas[linha % medidas.length] ?? 0;

/**
 * Tabela com cabeçalho, linhas de 56 px (72 com `espacosa`), carregamento e rodapé.
 *
 * - Cada coluna tem um `<ng-template appCelula="id">`.
 * - `[vazio]` aparece no lugar das linhas quando não há nenhuma; `[rodape]` recebe a paginação.
 * - Ordenar e paginar são de quem usa: a tabela só avisa por `(ordemChange)`.
 */
@Component({
  selector: 'app-tabela',
  imports: [NgTemplateOutlet, Icone, Esqueleto],
  templateUrl: './tabela.html',
  styleUrl: './tabela.scss',
  host: { '[class.espacosa]': 'espacosa()' },
})
export class Tabela<T> {
  /** Nome da tabela para o leitor de tela. */
  readonly rotulo = input.required<string>();
  readonly colunas = input.required<readonly Coluna[]>();
  readonly linhas = input.required<readonly T[]>();
  readonly identificar = input<(linha: T) => unknown>((linha) => linha);
  readonly ordem = model<Ordem | null>(null);

  readonly carregando = input(false, { transform: booleanAttribute });
  readonly linhasDoEsqueleto = input(5);
  /** Linhas mais altas, para listas curtas ou com texto em duas linhas. */
  readonly espacosa = input(false, { transform: booleanAttribute });

  /** A linha inteira abre o detalhe, no clique e no Enter. */
  readonly clicavel = input(false, { transform: booleanAttribute });
  readonly abrir = output<T>();

  protected readonly paginacao = contentChild(Paginacao);
  private readonly celulas = contentChildren<Celula<T>>(Celula);
  protected readonly templates = computed(
    () => new Map(this.celulas().map((celula) => [celula.appCelula(), celula.template])),
  );
  protected readonly fantasmas = computed(() =>
    Array.from({ length: this.linhasDoEsqueleto() }, (_, i) => i),
  );

  protected largura({ esqueleto, larguras }: Coluna, linha: number): number {
    return naVez(larguras ?? LARGURAS[esqueleto ?? 'texto'], linha);
  }

  protected larguraApoio({ largurasApoio }: Coluna, linha: number): number {
    return naVez(largurasApoio ?? [40], linha);
  }

  protected ariaSort(coluna: Coluna): string | null {
    if (!coluna.ordenavel) return null;
    if (this.ordem()?.coluna !== coluna.id) return 'none';
    return this.ordem()?.direcao === 'asc' ? 'ascending' : 'descending';
  }

  protected ordenar(coluna: Coluna): void {
    const atual = this.ordem();
    const inverter = atual?.coluna === coluna.id && atual.direcao === 'asc';
    this.ordem.set({ coluna: coluna.id, direcao: inverter ? 'desc' : 'asc' });
  }

  /** Um clique num botão ou link da linha é dele, não da linha. */
  protected clicar(evento: Event, linha: T): void {
    if (!this.clicavel()) return;
    const interativo = (evento.target as HTMLElement).closest('a, button, input, label, tr');
    if (interativo?.tagName !== 'TR') return;
    this.abrir.emit(linha);
  }

  protected teclar(evento: Event, linha: T): void {
    if (this.clicavel() && evento.target === evento.currentTarget) this.abrir.emit(linha);
  }
}
