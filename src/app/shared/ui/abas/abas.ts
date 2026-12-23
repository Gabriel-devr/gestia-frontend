import { Component, computed, type ElementRef, input, model, viewChildren } from '@angular/core';

export interface Aba<T extends string = string> {
  valor: T;
  rotulo: string;
  contagem?: number;
}

let proximoId = 0;

/**
 * Barra de abas com o painel dentro.
 *
 * ```html
 * <app-abas rotulo="Decisões" [abas]="abas()" [(selecionada)]="status">...lista...</app-abas>
 * ```
 *
 * Só a aba ativa entra na ordem do Tab; as setas, Home e End andam entre elas.
 */
@Component({
  selector: 'app-abas',
  template: `
    <div class="barra" role="tablist" [attr.aria-label]="rotulo()">
      @for (aba of abas(); track aba.valor; let i = $index) {
        <button
          #botao
          type="button"
          role="tab"
          class="aba"
          [id]="id + '-aba-' + i"
          [attr.aria-selected]="i === ativa()"
          [attr.aria-controls]="id + '-painel'"
          [tabindex]="i === ativa() ? 0 : -1"
          (click)="selecionada.set(aba.valor)"
          (keydown)="navegar($event, i)"
        >
          <span class="nome" [attr.data-texto]="aba.rotulo">{{ aba.rotulo }}</span>
          @if (aba.contagem !== undefined) {
            <span class="contagem">{{ aba.contagem }}</span>
          }
        </button>
      }
    </div>
    <div role="tabpanel" [id]="id + '-painel'" [attr.aria-labelledby]="id + '-aba-' + ativa()">
      <ng-content />
    </div>
  `,
  styles: `
    .barra {
      display: flex;
      gap: 4px;
      box-shadow: inset 0 -1px 0 var(--cor-borda);
    }

    .aba {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      height: 44px;
      padding: 0 12px 2px;
      border: 0;
      border-radius: var(--raio-2);
      background: none;
      color: var(--cor-texto-secundario);
      font: var(--tipo-corpo-destaque);
      white-space: nowrap;
      cursor: pointer;
      transition: background-color var(--tempo-cor) ease-out;
    }

    .aba:hover {
      background: linear-gradient(var(--cor-rebaixada) 0 0) no-repeat 0 0 / 100% 42px;
    }

    .aba[aria-selected='true'] {
      background: none;
      color: var(--cor-tinta);
      font-weight: 600;
    }

    .aba[aria-selected='true']::after {
      position: absolute;
      inset: auto 0 0;
      height: 2px;
      background: var(--cor-azul);
      content: '';
    }

    /* Guarda a largura do texto em negrito, para as vizinhas não andarem ao trocar de aba. */
    .nome::after {
      display: block;
      height: 0;
      overflow: hidden;
      font-weight: 600;
      content: attr(data-texto) / '';
      visibility: hidden;
    }

    .contagem {
      padding: 1px 7px;
      border-radius: var(--raio-pilula);
      background: var(--cor-rebaixada);
      font: 600 0.75rem / 1.4 var(--fonte-interface);
    }

    .aba[aria-selected='true'] .contagem {
      background: var(--cor-azul-suave);
      color: var(--cor-azul);
    }
  `,
})
export class Abas<T extends string = string> {
  protected readonly id = `abas-${++proximoId}`;

  readonly rotulo = input.required<string>();
  readonly abas = input.required<readonly Aba<T>[]>();
  readonly selecionada = model.required<T>();

  private readonly botoes = viewChildren<ElementRef<HTMLButtonElement>>('botao');

  protected readonly ativa = computed(() =>
    Math.max(
      0,
      this.abas().findIndex((aba) => aba.valor === this.selecionada()),
    ),
  );

  protected navegar(evento: KeyboardEvent, atual: number): void {
    const total = this.abas().length;
    const destinos: Record<string, number> = {
      ArrowRight: (atual + 1) % total,
      ArrowLeft: (atual - 1 + total) % total,
      Home: 0,
      End: total - 1,
    };
    const destino = destinos[evento.key];
    if (destino === undefined) return;
    evento.preventDefault();
    this.selecionada.set(this.abas()[destino].valor);
    this.botoes()[destino].nativeElement.focus();
  }
}
