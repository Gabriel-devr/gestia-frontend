import { Component, ViewEncapsulation } from '@angular/core';

/**
 * Movimento comum às telas de dentro: menus, listas de opção e o keyframe `surgir`. Fica na
 * moldura, e não em `src/styles`, para não pesar no carregamento da tela de login.
 */
@Component({
  selector: 'app-movimento',
  template: '',
  styleUrl: './movimento.scss',
  encapsulation: ViewEncapsulation.None,
  host: { hidden: '' },
})
export class Movimento {}
