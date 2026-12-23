import {
  booleanAttribute,
  Component,
  effect,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { Icone } from '../icone/icone';
import type { NomeIcone } from '../icone/icones';

export type VarianteBotao = 'primario' | 'secundario' | 'texto' | 'perigo';

/**
 * `<button appBotao variante="primario">Aprovar decisão</button>`
 *
 * Também serve em links: `<a appBotao routerLink="...">`.
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector -- mantém o <button> e o <a> nativos
  selector: 'button[appBotao], a[appBotao]',
  imports: [Icone],
  template: `
    @if (carregando()) {
      <span class="andamento">
        <app-icone nome="carregando" [tamanho]="16" />
        <span>{{ rotuloCarregando() }}</span>
      </span>
    } @else {
      @if (icone(); as nome) {
        <app-icone [nome]="nome" [tamanho]="16" />
      }
      <ng-content />
    }
  `,
  styleUrl: './botao.scss',
  host: {
    '[class]': "'botao ' + variante()",
    '[class.grande]': "tamanho() === 'grande'",
    '[class.carregando]': 'carregando()',
    '[class.bloqueado]': 'bloqueado()',
    '[style.width.px]': 'larguraTravada()',
    '[attr.aria-disabled]': 'carregando() || bloqueado() ? true : null',
    '[attr.aria-busy]': 'carregando() ? true : null',
  },
})
export class Botao {
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly variante = input<VarianteBotao>('secundario');
  /** `grande` é só para as telas de acesso, na largura do formulário. */
  readonly tamanho = input<'padrao' | 'grande'>('padrao');
  readonly icone = input<NomeIcone>();
  readonly carregando = input(false, { transform: booleanAttribute });
  readonly rotuloCarregando = input('Carregando…');
  /**
   * Impede o clique e mantém o foco, para a pessoa conseguir ler o motivo numa `appDica`.
   * Sem motivo a explicar, use o `disabled` do HTML.
   */
  readonly bloqueado = input(false, { transform: booleanAttribute });

  protected readonly larguraTravada = signal<number | null>(null);

  constructor() {
    // O efeito roda antes de o template trocar o rótulo, então ainda mede a largura de repouso.
    // Um botão que já nasce carregando não tem essa medida e fica com a do próprio rótulo.
    let emRepouso = false;
    effect(() => {
      const carregando = this.carregando();
      this.larguraTravada.set(carregando && emRepouso ? this.elemento.offsetWidth || null : null);
      emRepouso = true;
    });

    // Na fase de captura, para chegar antes do (click) de quem usa o botão.
    this.elemento.addEventListener(
      'click',
      (evento) => {
        if (!this.carregando() && !this.bloqueado()) return;
        evento.preventDefault();
        evento.stopImmediatePropagation();
      },
      { capture: true },
    );
  }
}
