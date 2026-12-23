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
  /** Forma do bloco enquanto carrega. */
  esqueleto?: 'titulo' | 'texto' | 'chip' | 'acao';
}

export interface Ordem {
  coluna: string;
  direcao: 'asc' | 'desc';
}

/**
 * Tabela com cabeçalho, linhas de 56 px, carregamento e rodapé.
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
  /** Larguras variadas, para o bloco parecer texto. */
  protected readonly larguras = [168, 249, 146, 166, 155];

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
