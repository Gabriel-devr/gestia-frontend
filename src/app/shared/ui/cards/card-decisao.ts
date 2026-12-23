import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Decisao } from '@core/models';
import { ChipStatus } from '../chip/chip-status';
import { Marcador } from '../citacao/marcador';

/** Decisão resumida. O card inteiro leva ao detalhe, por um link só. */
@Component({
  selector: 'app-card-decisao',
  imports: [ChipStatus, Marcador, RouterLink],
  template: `
    <div class="topo">
      <app-chip-status [status]="decisao().status" />
      <span class="legenda">{{ quando() }}</span>
    </div>
    <h3>
      <a [routerLink]="rota()">{{ decisao().titulo }}</a>
    </h3>
    <p>{{ apoio() }}</p>
    @if (total(); as total) {
      <div class="fontes">
        @for (numero of numeros(); track numero) {
          <span [appMarcador]="numero" aria-hidden="true"></span>
        }
        <span class="legenda">{{
          total === 1 ? '1 fonte citada' : total + ' fontes citadas'
        }}</span>
      </div>
    }
  `,
  styles: `
    :host {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 19px;
      border: 1px solid var(--cor-borda);
      border-radius: var(--raio-3);
      background: var(--cor-superficie);
      transition:
        border-color var(--tempo-cor) ease-out,
        box-shadow var(--tempo-cor) ease-out;
    }

    :host(:hover) {
      border-color: var(--cor-borda-forte);
      box-shadow: var(--sombra-flutuante);
    }

    :host(:has(a:focus-visible)) {
      outline: 2px solid var(--cor-foco);
      outline-offset: 2px;
      border-color: transparent;
      box-shadow: 0 0 0 2px var(--cor-superficie);
    }

    .topo {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .legenda {
      color: var(--cor-texto-secundario);
      font: var(--tipo-legenda);
    }

    h3 {
      font: var(--tipo-titulo-card);
      overflow-wrap: break-word;
    }

    a {
      color: inherit;
      text-decoration: none;

      &:focus-visible {
        outline: none;
        box-shadow: none;
      }

      &::after {
        position: absolute;
        inset: 0;
        border-radius: inherit;
        content: '';
      }
    }

    p {
      color: var(--cor-texto-secundario);
    }

    .fontes {
      display: flex;
      align-items: center;
      gap: 6px;
    }
  `,
})
export class CardDecisao {
  readonly decisao =
    input.required<Pick<Decisao, 'titulo' | 'status' | 'propostaPor' | 'fontes'>>();
  readonly rota = input.required<string | readonly unknown[]>();
  /** Tempo já em texto: "há 2 dias". */
  readonly quando = input.required<string>();
  /** Troca a linha de apoio, por exemplo para incluir a equipe. */
  readonly legenda = input<string>();

  protected readonly apoio = computed(
    () => this.legenda() ?? `Proposta por ${this.decisao().propostaPor.nome}`,
  );
  protected readonly total = computed(() => this.decisao().fontes.length);
  /** Acima de cinco, os marcadores só repetiriam o que o texto ao lado já conta. */
  protected readonly numeros = computed(() =>
    Array.from({ length: Math.min(5, this.total()) }, (_, i) => i + 1),
  );
}
