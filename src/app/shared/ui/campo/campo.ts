import { Component, computed, contentChild, effect, input, ViewEncapsulation } from '@angular/core';
import { Icone } from '../icone/icone';
import type { NomeIcone } from '../icone/icones';
import { ControleDeCampo } from './controle';
import { Entrada } from './entrada';
import { mensagemDeErro, type MensagensDeErro } from './mensagens';
import { Selecao } from './selecao';

/**
 * Rótulo, controle, ajuda e erro.
 *
 * ```html
 * <app-campo rotulo="E-mail" ajuda="O mesmo do cadastro." [mensagens]="{ required: '...' }">
 *   <input appEntrada type="email" formControlName="email" />
 * </app-campo>
 * ```
 *
 * Um input com `type="password"` ganha o botão de mostrar e ocultar.
 */
@Component({
  selector: 'app-campo',
  imports: [Icone],
  templateUrl: './campo.html',
  styleUrl: './campo.scss',
  // O controle é projetado, e o estilo precisa alcançá-lo.
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'campo',
    '(click)': 'clicar($event)',
    '[class.campo-com-erro]': '!!erro()',
    '[class.campo-desabilitado]': 'controle().desabilitado()',
  },
})
export class Campo {
  readonly rotulo = input.required<string>();
  readonly ajuda = input<string>();
  /** Ícone à esquerda do texto, como a lupa da busca. */
  readonly icone = input<NomeIcone>();
  /** Troca as mensagens padrão por chave de erro do validador. */
  readonly mensagens = input<MensagensDeErro>({});

  protected readonly controle = contentChild.required(ControleDeCampo);

  protected readonly entrada = computed(() => {
    const controle = this.controle();
    return controle instanceof Entrada ? controle : null;
  });
  protected readonly erro = computed(() =>
    mensagemDeErro(this.controle().erros(), this.mensagens()),
  );
  protected readonly idRotulo = computed(() => `${this.controle().id}-rotulo`);
  protected readonly idApoio = computed(() => `${this.controle().id}-apoio`);

  constructor() {
    effect(() => {
      const temApoio = !!this.erro() || !!this.ajuda();
      this.controle().descritoPor.set(temApoio ? this.idApoio() : null);
    });
  }

  /** O `for` do rótulo só alcança controles nativos; o select do Material precisa de ajuda. */
  protected clicar(evento: Event): void {
    const controle = this.controle();
    const noRotulo = (evento.target as HTMLElement).id === this.idRotulo();
    if (noRotulo && controle instanceof Selecao) controle.select.focus();
  }
}
