import { booleanAttribute, Component, input } from '@angular/core';
import { Esqueleto } from '@shared/ui/estados/esqueleto';

/** Texto, números e fontes de um relatório que ainda não chegou, na medida dele pronto. */
@Component({
  selector: 'app-relatorio-carregando',
  imports: [Esqueleto],
  template: `
    @if (comTitulo()) {
      <span class="so-leitor" role="status">Carregando o relatório…</span>
      <div class="titulo">
        <app-esqueleto [largura]="508" [altura]="30" />
        <app-esqueleto [largura]="489" />
      </div>
    }
    <div class="colunas">
      <div class="texto">
        @for (secao of secoes; track $index) {
          <div class="secao">
            <app-esqueleto [largura]="secao.titulo" [altura]="16" />
            @for (paragrafo of secao.paragrafos; track $index) {
              <div class="paragrafo">
                @for (linha of paragrafo; track $index) {
                  <app-esqueleto [largura]="linha" [altura]="14" />
                }
              </div>
            }
          </div>
        }
      </div>
      <div>
        <div class="numeros">
          <app-esqueleto [largura]="150" [altura]="14" />
          @for (linha of [1, 2, 3, 4, 5, 6]; track linha) {
            <div>
              <app-esqueleto [largura]="140" />
              <app-esqueleto [largura]="24" />
            </div>
          }
        </div>
        <app-esqueleto class="titulo-fontes" [largura]="120" [altura]="14" />
        <div class="fontes">
          @for (fonte of [1, 2, 3]; track fonte) {
            <div>
              <app-esqueleto [largura]="220" />
              <app-esqueleto [largura]="330" [altura]="14" />
              <app-esqueleto [largura]="260" [altura]="14" />
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: `
    .titulo {
      display: grid;
      align-content: space-between;
      height: 63px;
      margin: 14px 0 34px;
    }

    .colunas {
      display: grid;
      grid-template-columns: minmax(0, 632fr) minmax(0, 424fr);
      gap: 56px;
      align-items: start;
    }

    .texto {
      display: grid;
      gap: 40px;
      padding-top: 6px;
    }

    .secao {
      display: grid;
      gap: 22px;
    }

    .paragrafo {
      display: grid;
      gap: 13px;
    }

    .numeros {
      height: 313px;
      padding: 24px 24px 0;
      border-radius: var(--raio-3);
      background: var(--cor-superficie);
      box-shadow: inset 0 0 0 1px var(--cor-borda);

      > div {
        display: flex;
        justify-content: space-between;
        height: 41px;
        padding-top: 29px;
      }
    }

    .titulo-fontes {
      margin-top: 32px;
    }

    .fontes {
      display: grid;
      gap: 12px;
      margin-top: 19px;

      > div {
        display: grid;
        align-content: start;
        gap: 12px;
        height: 102px;
        padding: 15px 0 0 45px;
        border: 1px solid var(--cor-papel-borda);
        border-radius: var(--raio-3);
        background: var(--cor-papel);
      }
    }
  `,
})
export class RelatorioCarregando {
  /** Ao abrir um relatório pronto, nem o período é conhecido ainda. */
  readonly comTitulo = input(false, { transform: booleanAttribute });

  protected readonly secoes = [
    {
      titulo: 96,
      paragrafos: [
        [610, 590, 620, 600],
        [600, 540],
      ],
    },
    { titulo: 70, paragrafos: [[610, 620, 590, 470]] },
    { titulo: 120, paragrafos: [[600, 610, 220]] },
  ];
}
