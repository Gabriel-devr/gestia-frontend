import { Component, input } from '@angular/core';
import { Ilustracao } from '../ilustracao/ilustracao';

/**
 * O bloco não carregou, ou a pessoa não pode vê-lo. O conteúdo projetado é a saída:
 * "Tentar de novo" refaz só a busca do bloco, sem recarregar a página.
 */
@Component({
  selector: 'app-estado-erro',
  imports: [Ilustracao],
  template: `
    <div class="texto" [attr.role]="tipo() === 'falha' ? 'alert' : null">
      <h2>{{ titulo() }}</h2>
      <p>{{ descricao() }}</p>
      <div class="acoes"><ng-content /></div>
    </div>
    <app-ilustracao [nome]="tipo()" />
  `,
  styles: `
    @use 'app/shared/ui/estados/estado' as e;

    :host {
      @include e.bloco;
      box-shadow: inset 0 0 0 1px var(--cor-borda);
      border-radius: var(--raio-3);
      background: var(--cor-superficie);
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
})
export class EstadoErro {
  readonly titulo = input.required<string>();
  readonly descricao = input(
    'O servidor não respondeu. Tente de novo em instantes. Se continuar, avise o admin da empresa.',
  );
  readonly tipo = input<'falha' | 'sem-permissao'>('falha');
}
