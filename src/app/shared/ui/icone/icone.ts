import { Component, computed, inject, input } from '@angular/core';
import { Icones, type NomeIcone } from './icones';

/** Ícone sempre decorativo: quem dá nome à ação é o texto ou o `aria-label` do controle. */
@Component({
  selector: 'app-icone',
  template: `
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
      [attr.width]="tamanho()"
      [attr.height]="tamanho()"
      [attr.stroke-width]="traco()"
      [class.girando]="nome() === 'carregando'"
      [innerHTML]="desenho()"
    ></svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: none;
    }

    .girando {
      animation: girar 800ms linear infinite;
    }

    @keyframes girar {
      to {
        transform: rotate(1turn);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .girando {
        animation: none;
      }
    }
  `,
})
export class Icone {
  private readonly icones = inject(Icones);

  readonly nome = input.required<NomeIcone>();
  readonly tamanho = input(20);

  protected readonly desenho = computed(() => this.icones.desenho(this.nome()));

  /** O traço tem a mesma espessura em pixels em qualquer tamanho, como no design. */
  protected readonly traco = computed(() => {
    const pixels = this.tamanho() <= 14 ? 1.5 : 1.75;
    return ((pixels * 24) / this.tamanho()).toFixed(2);
  });
}
