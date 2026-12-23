import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icone } from '../icone/icone';

/** Título da tela, com volta e apoio opcionais. O conteúdo projetado são as ações, à direita. */
@Component({
  selector: 'app-cabecalho-pagina',
  imports: [Icone, RouterLink],
  template: `
    @if (voltarPara(); as rota) {
      <a class="voltar" [routerLink]="rota">
        <app-icone nome="voltar" [tamanho]="16" />
        {{ rotuloVoltar() }}
      </a>
    }
    <div class="linha">
      <div class="texto">
        <h1>{{ titulo() }}</h1>
        @if (descricao()) {
          <p>{{ descricao() }}</p>
        }
      </div>
      <div class="acoes"><ng-content /></div>
    </div>
  `,
  styles: `
    :host {
      display: block;
    }

    .voltar {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 16px;
      border-radius: var(--raio-1);
      color: var(--cor-tinta);
      font: var(--tipo-corpo-destaque);
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }
    }

    .linha {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
    }

    .texto {
      min-width: 0;
      overflow-wrap: break-word;
    }

    p {
      margin-top: 6px;
      color: var(--cor-texto-secundario);
      font: var(--tipo-corpo-grande);
    }

    .acoes {
      display: flex;
      flex: none;
      gap: 8px;
    }
  `,
})
export class CabecalhoPagina {
  readonly titulo = input.required<string>();
  readonly descricao = input<string>();
  readonly voltarPara = input<string | readonly unknown[]>();
  /** Diz para onde: "Voltar para Equipes". */
  readonly rotuloVoltar = input('Voltar');
}
