import { Component, input } from '@angular/core';

/** Bloco no lugar de um conteúdo que ainda não chegou, com a mesma medida dele. */
@Component({
  selector: 'app-esqueleto',
  template: '',
  styles: `
    /* Espera 200 ms para não piscar em respostas rápidas. O espaço já fica reservado. */
    :host {
      display: block;
      max-width: 100%;
      background: var(--cor-rebaixada);
      animation:
        surgir 160ms 200ms ease-out backwards,
        pulsar 600ms 360ms ease-in-out infinite alternate;
    }

    @keyframes surgir {
      from {
        opacity: 0;
      }
    }

    @keyframes pulsar {
      to {
        opacity: 0.6;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      :host {
        animation: none;
      }
    }
  `,
  host: {
    'aria-hidden': 'true',
    '[style.width.px]': 'largura()',
    '[style.height.px]': 'altura()',
    '[style.border-radius.px]': 'raio()',
  },
})
export class Esqueleto {
  /** Sem largura, ocupa a linha toda. */
  readonly largura = input<number>();
  readonly altura = input(12);
  readonly raio = input(4);
}
