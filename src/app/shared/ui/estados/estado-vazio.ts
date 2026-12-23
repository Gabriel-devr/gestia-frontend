import { Component, input } from '@angular/core';
import { Ilustracao, type NomeIlustracao } from '../ilustracao/ilustracao';

/**
 * Ainda não existe nada aqui. O conteúdo projetado é a ação, e só para quem pode executá-la.
 * Para busca ou filtro sem resultado, use `app-sem-resultado`.
 */
@Component({
  selector: 'app-estado-vazio',
  imports: [Ilustracao],
  template: `
    <div class="texto">
      <h2>{{ titulo() }}</h2>
      <p>{{ descricao() }}</p>
      <div class="acoes"><ng-content /></div>
    </div>
    <app-ilustracao [nome]="ilustracao()" />
  `,
  styles: `
    @use 'app/shared/ui/estados/estado' as e;

    :host {
      @include e.bloco;
      border-radius: var(--raio-bloco);
    }

    :host(.laranja) {
      background: var(--cor-laranja-claro);
    }

    :host(.menta) {
      background: var(--cor-menta-claro);
    }

    :host(.lilas) {
      background: var(--cor-lilas-claro);
    }

    :host(.amarelo) {
      background: var(--cor-amarelo-claro);
    }

    .texto {
      @include e.texto;
    }

    .acoes {
      @include e.acoes;
    }

    app-ilustracao {
      @include e.ilustracao;
    }
  `,
  host: { '[class]': 'cor()' },
})
export class EstadoVazio {
  readonly titulo = input.required<string>();
  readonly descricao = input.required<string>();
  readonly cor = input<'laranja' | 'menta' | 'lilas' | 'amarelo'>('laranja');
  readonly ilustracao = input<NomeIlustracao>('acervo-vazio');
}
