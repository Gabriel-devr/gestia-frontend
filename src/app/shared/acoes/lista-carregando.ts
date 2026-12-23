import { Component, computed, input } from '@angular/core';
import { Esqueleto } from '@shared/ui/estados/esqueleto';

const TITULOS = [330, 310, 320, 280, 300, 310, 220];
const LARGA = [1, 2, 4, 5];

/** Lista de ações com as pessoas, na medida da pronta. */
@Component({
  selector: 'app-lista-acoes-carregando',
  imports: [Esqueleto],
  template: `
    <span class="so-leitor" role="status">Carregando as ações…</span>
    <div class="lista">
      @for (linha of itens(); track $index) {
        <div class="linha">
          <div class="pilha">
            <app-esqueleto [largura]="linha.titulo" />
            <app-esqueleto [largura]="linha.origem" [altura]="9" />
          </div>
          <div class="pessoa">
            <app-esqueleto [largura]="28" [altura]="28" [raio]="14" />
            <app-esqueleto [largura]="90" />
          </div>
          <div class="pilha">
            <app-esqueleto [largura]="80" />
            <app-esqueleto [largura]="64" [altura]="9" />
          </div>
          <app-esqueleto [largura]="linha.status" [altura]="40" [raio]="8" />
        </div>
      }
    </div>
  `,
  styles: `
    @use 'app/shared/ui/lista/lista' as l;

    .lista {
      @include l.lista;
    }

    .linha {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 180px 152px 176px;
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

    .pessoa {
      display: flex;
      align-items: center;
      gap: 8px;
    }
  `,
})
export class ListaAcoesCarregando {
  readonly linhas = input(7);

  protected readonly itens = computed(() =>
    TITULOS.slice(0, this.linhas()).map((titulo, i) => ({
      titulo,
      origem: i % 2 ? 250 : 290,
      status: LARGA.includes(i) ? 152 : 102,
    })),
  );
}
