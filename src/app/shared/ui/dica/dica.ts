import { Directive, inject } from '@angular/core';
import {
  MAT_TOOLTIP_DEFAULT_OPTIONS,
  MatTooltip,
  type MatTooltipDefaultOptions,
} from '@angular/material/tooltip';

const ESPERA = 400;
/** Quem passa de um ícone para o vizinho dentro deste intervalo não espera de novo. */
const VIZINHANCA = 300;

let ultimaSaida = -Infinity;

/** Dica de texto: `<button [appDica]="motivo">`. Abre no mouse e no foco, e Esc fecha. */
@Directive({
  selector: '[appDica]',
  hostDirectives: [
    {
      directive: MatTooltip,
      inputs: [
        'matTooltip: appDica',
        'matTooltipPosition: dicaPosicao',
        'matTooltipClass: dicaClasse',
      ],
    },
  ],
  providers: [
    {
      provide: MAT_TOOLTIP_DEFAULT_OPTIONS,
      useValue: {
        showDelay: ESPERA,
        hideDelay: 0,
        touchendHideDelay: 1500,
        position: 'above',
      } satisfies MatTooltipDefaultOptions,
    },
  ],
  host: {
    '(pointerenter)': 'entrar()',
    '(pointerleave)': 'sair()',
  },
})
export class Dica {
  private readonly tooltip = inject(MatTooltip, { self: true });

  protected entrar(): void {
    this.tooltip.showDelay = performance.now() - ultimaSaida < VIZINHANCA ? 0 : ESPERA;
  }

  protected sair(): void {
    if (this.tooltip._isTooltipVisible()) ultimaSaida = performance.now();
  }
}
