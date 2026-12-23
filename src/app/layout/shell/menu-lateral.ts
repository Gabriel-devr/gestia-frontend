import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icone } from '@shared/ui/icone/icone';
import { estaNoItem, type GrupoDeMenu } from '../navegacao/menus';

@Component({
  selector: 'app-menu-lateral',
  imports: [Icone, RouterLink],
  template: `
    <nav aria-label="Menu principal">
      <div class="marca">
        <a routerLink="/">Gestia<span class="so-leitor">, ir para o início</span></a>
        <p>{{ empresa() }}</p>
      </div>
      @for (grupo of grupos(); track grupo.rotulo) {
        <section [attr.aria-labelledby]="'menu-' + $index">
          <h2 [id]="'menu-' + $index">{{ grupo.rotulo }}</h2>
          <ul>
            @for (item of grupo.itens; track item.rotulo) {
              <li>
                <a [routerLink]="item.rota" [attr.aria-current]="ativo(item) ? 'page' : null">
                  <app-icone [nome]="item.icone" [tamanho]="18" />
                  {{ item.rotulo }}
                </a>
              </li>
            }
          </ul>
        </section>
      }
    </nav>
  `,
  styleUrl: './menu-lateral.scss',
})
export class MenuLateral {
  readonly empresa = input.required<string>();
  readonly grupos = input.required<GrupoDeMenu[]>();
  readonly caminho = input.required<string>();

  protected ativo(item: GrupoDeMenu['itens'][number]): boolean {
    return estaNoItem(this.caminho(), item);
  }
}
