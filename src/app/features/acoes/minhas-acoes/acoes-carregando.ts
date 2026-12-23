import { Component } from '@angular/core';
import { Esqueleto } from '@shared/ui/estados/esqueleto';

/** Três grupos de duas linhas, na medida da lista pronta. */
@Component({
  selector: 'app-acoes-carregando',
  imports: [Esqueleto],
  template: `
    <span class="so-leitor" role="status">Carregando suas ações…</span>
    @for (grupo of [1, 2, 3]; track grupo) {
      <div>
        <div class="titulo"><app-esqueleto [largura]="120" [altura]="16" /></div>
        <div class="lista">
          @for (linha of linhas; track $index) {
            <div class="linha">
              <div class="pilha">
                <app-esqueleto [largura]="linha.titulo" />
                <app-esqueleto [largura]="linha.origem" [altura]="9" />
              </div>
              <div class="pilha">
                <app-esqueleto [largura]="80" />
                <app-esqueleto [largura]="64" [altura]="9" />
              </div>
              <app-esqueleto [largura]="103" [altura]="40" [raio]="8" />
            </div>
          }
        </div>
      </div>
    }
  `,
  styles: `
    @use 'app/shared/ui/lista/lista' as l;

    :host {
      display: grid;
      gap: 28px;
    }

    .titulo {
      height: 38px;
      padding-top: 4px;
    }

    .lista {
      @include l.lista;
    }

    .linha {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 152px 176px;
      gap: 24px;
      align-items: center;
      height: 73px;
      padding: 0 16px 0 24px;
      background: var(--cor-superficie);
    }

    .pilha {
      display: grid;
      gap: 10px;
    }
  `,
})
export class AcoesCarregando {
  protected readonly linhas = [
    { titulo: 330, origem: 240 },
    { titulo: 280, origem: 170 },
  ];
}
