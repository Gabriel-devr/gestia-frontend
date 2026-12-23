import { Component, computed, input, model } from '@angular/core';
import { BotaoIcone } from '../botao/botao-icone';

/** Rodapé de uma `app-tabela`: `<app-paginacao rodape itens="documentos" [total]="19" />`. */
@Component({
  selector: 'app-paginacao',
  imports: [BotaoIcone],
  template: `
    <p>{{ resumo() }}</p>
    @if (paginas() > 1) {
      <nav aria-label="Paginação">
        <button
          appBotaoIcone="seta-esquerda"
          rotulo="Página anterior"
          tamanho="compacto"
          [disabled]="pagina() <= 1"
          (click)="pagina.set(pagina() - 1)"
        ></button>
        <span aria-live="polite">Página {{ pagina() }} de {{ paginas() }}</span>
        <button
          appBotaoIcone="seta-direita"
          rotulo="Próxima página"
          tamanho="compacto"
          [disabled]="pagina() >= paginas()"
          (click)="pagina.set(pagina() + 1)"
        ></button>
      </nav>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex: 1;
      align-items: center;
      justify-content: space-between;
      font: var(--tipo-legenda);
    }

    p {
      color: var(--cor-texto-secundario);
    }

    nav {
      display: flex;
      align-items: center;
      gap: 4px;
      // Alinha a seta, e não a área de clique dela, ao recuo da tabela.
      margin-right: -9px;
      color: var(--cor-texto-secundario);
    }
  `,
})
export class Paginacao {
  /** No plural: "documentos". */
  readonly itens = input.required<string>();
  readonly total = input.required<number>();
  readonly porPagina = input(8);
  readonly pagina = model(1);
  /** Troca o texto quando tudo cabe numa página: "2 usuários inativos". */
  readonly resumoCurto = input<string>();

  protected readonly paginas = computed(() =>
    Math.max(1, Math.ceil(this.total() / this.porPagina())),
  );
  protected readonly resumo = computed(() => {
    const curto = this.resumoCurto();
    if (curto && this.paginas() === 1) return curto;
    if (this.total() === 0) return `Nenhum resultado em ${this.itens()}`;
    const inicio = (this.pagina() - 1) * this.porPagina() + 1;
    const fim = Math.min(this.total(), this.pagina() * this.porPagina());
    return `${inicio} a ${fim} de ${this.total()} ${this.itens()}`;
  });
}
