import { Component } from '@angular/core';
import { Esqueleto } from '@shared/ui/estados/esqueleto';

/** Abas e quatro linhas, duas delas com o comentário da avaliação. */
@Component({
  selector: 'app-decisoes-carregando',
  imports: [Esqueleto],
  template: `
    <span class="so-leitor" role="status">Carregando suas decisões…</span>
    <div class="abas">
      @for (largura of [70, 170, 90, 90]; track $index) {
        <app-esqueleto [largura]="largura" [altura]="14" />
      }
    </div>
    <div class="lista">
      @for (linha of linhas; track $index) {
        <div class="linha">
          <app-esqueleto [largura]="linha.titulo" [altura]="14" />
          <app-esqueleto [largura]="220" [altura]="9" />
          @if (linha.comentario) {
            <app-esqueleto [largura]="130" [altura]="10" />
            <app-esqueleto [largura]="560" [altura]="11" />
          }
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
      margin-bottom: 16px;
      padding-left: 12px;
      box-shadow: inset 0 -1px 0 var(--cor-borda);
    }

    .lista {
      @include l.lista;
    }

    .linha {
      display: grid;
      align-content: start;
      gap: 10px;
      min-height: 85px;
      padding: 24px;
      background: var(--cor-superficie);

      &:has(> :nth-child(3)) {
        min-height: 139px;
      }
    }
  `,
})
export class DecisoesCarregando {
  protected readonly linhas = [
    { titulo: 360, comentario: false },
    { titulo: 270, comentario: true },
    { titulo: 360, comentario: true },
    { titulo: 270, comentario: false },
  ];
}
