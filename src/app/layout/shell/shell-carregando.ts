import { Component } from '@angular/core';
import { Esqueleto } from '@shared/ui/estados/esqueleto';

/** A moldura enquanto a sessão carrega. O papel ainda não é conhecido, então o menu é neutro. */
@Component({
  selector: 'app-shell-carregando',
  imports: [Esqueleto],
  template: `
    <p class="so-leitor" role="status">Carregando a Gestia…</p>
    <div class="menu" aria-hidden="true">
      <div class="marca">
        <span>Gestia</span>
        <app-esqueleto [largura]="104" [altura]="9" />
      </div>
      @for (grupo of grupos; track $index) {
        <div class="grupo">
          <app-esqueleto class="rotulo" [largura]="grupo.rotulo" [altura]="9" />
          @for (largura of grupo.itens; track $index) {
            <div class="item">
              <app-esqueleto [largura]="18" [altura]="18" />
              <app-esqueleto [largura]="largura" />
            </div>
          }
        </div>
      }
    </div>
    <div class="barra" aria-hidden="true">
      <app-esqueleto [largura]="180" [altura]="44" [raio]="8" />
      <div class="usuario">
        <app-esqueleto [largura]="32" [altura]="32" [raio]="16" />
        <app-esqueleto [largura]="84" />
        <app-esqueleto [largura]="16" [altura]="16" />
      </div>
    </div>
    <div class="conteudo" aria-hidden="true">
      <app-esqueleto [largura]="260" [altura]="32" />
    </div>
  `,
  styles: `
    @use 'app/layout/shell/moldura' as m;

    :host {
      @include m.moldura;
    }

    .menu {
      @include m.lateral;
      display: flex;
      flex-direction: column;
      gap: 24px;
      padding: 20px 16px;
      border-right: 1px solid var(--cor-borda);
      background: var(--cor-superficie);
    }

    .marca {
      height: 51px;
      padding-left: 12px;

      span {
        display: block;
        margin-bottom: 4px;
        font: var(--tipo-titulo-2);
      }
    }

    .rotulo {
      margin: 4px 0 12px 12px;
    }

    .item {
      display: flex;
      align-items: center;
      gap: 12px;
      height: 40px;
      padding: 0 12px;

      + .item {
        margin-top: 2px;
      }
    }

    .barra {
      @include m.barra;
    }

    .usuario {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 0 10px 0 8px;
    }

    .conteudo {
      grid-area: conteudo;
      padding: 44px var(--margem-conteudo);
    }
  `,
})
export class ShellCarregando {
  protected readonly grupos = [
    { rotulo: 40, itens: [74, 92, 66] },
    { rotulo: 44, itens: [88, 108] },
  ];
}
