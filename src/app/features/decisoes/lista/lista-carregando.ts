import { Component } from '@angular/core';
import { Esqueleto } from '@shared/ui/estados/esqueleto';

/** Quatro abas e três linhas, na medida da lista pronta. */
@Component({
  selector: 'app-lista-carregando',
  imports: [Esqueleto],
  template: `
    <span class="so-leitor" role="status">Carregando as decisões…</span>
    <div class="abas">
      @for (largura of [182, 104, 98, 72]; track $index) {
        <app-esqueleto [largura]="largura" [altura]="14" />
      }
    </div>
    <div class="lista">
      @for (titulo of [330, 280, 350]; track $index) {
        <div class="linha">
          <div>
            <app-esqueleto [largura]="titulo" [altura]="14" />
            <app-esqueleto [largura]="230" [altura]="9" />
          </div>
          <app-esqueleto [largura]="162" [altura]="24" [raio]="12" />
        </div>
      }
    </div>
  `,
  styles: `
    @use 'app/shared/ui/lista/lista' as l;

    .abas {
      display: flex;
      align-items: center;
      gap: 32px;
      height: 44px;
      margin-bottom: 24px;
      padding-left: 12px;
      box-shadow: inset 0 -1px 0 var(--cor-borda);
    }

    .lista {
      @include l.lista;
    }

    .linha {
      display: flex;
      justify-content: space-between;
      height: 85px;
      padding: 20px 24px;
      background: var(--cor-superficie);

      > div {
        display: grid;
        gap: 14px;
        align-content: start;
        padding-top: 6px;
      }
    }
  `,
})
export class ListaCarregando {}
