import { Component, input } from '@angular/core';
import { Ilustracao } from '../ilustracao/ilustracao';

/** Topo dos painéis. A cor muda por papel: amarelo Diretor, menta Colaborador, lilás Admin. */
@Component({
  selector: 'app-cabecalho-painel',
  imports: [Ilustracao],
  template: `
    <div>
      <h1>{{ titulo() }}</h1>
      <p>{{ descricao() }}</p>
    </div>
    <app-ilustracao nome="painel" />
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 176px;
      overflow: hidden;
      padding-left: 40px;
      border-radius: var(--raio-bloco);
    }

    :host(.amarelo) {
      background: var(--cor-amarelo-claro);
    }

    :host(.menta) {
      background: var(--cor-menta-claro);
    }

    :host(.lilas) {
      background: var(--cor-lilas-claro);
    }

    p {
      max-width: 620px;
      margin-top: 8px;
      color: var(--cor-texto-secundario);
      font: var(--tipo-corpo-grande);
    }
  `,
  host: { '[class]': 'cor()' },
})
export class CabecalhoPainel {
  readonly titulo = input.required<string>();
  readonly descricao = input.required<string>();
  readonly cor = input<'amarelo' | 'menta' | 'lilas'>('amarelo');
}
