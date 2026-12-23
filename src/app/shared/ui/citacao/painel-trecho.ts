import { DatePipe } from '@angular/common';
import {
  type AnimationCallbackEvent,
  Component,
  computed,
  input,
  model,
  output,
} from '@angular/core';
import { Botao, type VarianteBotao } from '../botao/botao';
import { BotaoIcone } from '../botao/botao-icone';
import { ChipStatus } from '../chip/chip-status';
import { PainelLateral } from '../painel/painel-lateral';
import { localizacaoDaFonte, type Fonte } from './fonte';
import { Marcador } from './marcador';

/**
 * Trecho citado na página do documento. As setas trocam de fonte sem fechar.
 *
 * ```html
 * @if (aberta()) {
 *   <app-painel-trecho [fontes]="fontes()" [(aberta)]="aberta" (abrirDocumento)="..." />
 * }
 * ```
 */
@Component({
  selector: 'app-painel-trecho',
  imports: [Botao, BotaoIcone, ChipStatus, DatePipe, Marcador, PainelLateral],
  templateUrl: './painel-trecho.html',
  styleUrl: './painel-trecho.scss',
  host: { '(animate.leave)': 'sair($event)' },
})
export class PainelTrecho {
  readonly fontes = input.required<readonly Fonte[]>();
  /** `ordem` da fonte aberta; nula fecha o painel. */
  readonly aberta = model.required<number | null>();
  /** `primario` só onde a tela não tem outra ação azul. No assistente, o azul é do Perguntar. */
  readonly varianteBotao = input<VarianteBotao>('secundario');
  readonly abrirDocumento = output<Fonte>();

  protected readonly indice = computed(() =>
    Math.max(
      0,
      this.fontes().findIndex((fonte) => fonte.ordem === this.aberta()),
    ),
  );
  protected readonly fonte = computed(() => this.fontes()[this.indice()]);
  protected readonly localizacao = computed(() => localizacaoDaFonte(this.fonte(), true));

  /** O Angular só espera a saída do elemento do `@if`, que é este; quem se move é o painel dentro. */
  protected sair({ target, animationComplete }: AnimationCallbackEvent): void {
    const painel = target.querySelector('app-painel-lateral')!;
    painel.classList.add('saindo');
    void Promise.allSettled(painel.getAnimations().map(({ finished }) => finished)).then(
      animationComplete,
    );
  }

  protected andar(passo: 1 | -1): void {
    const destino = this.fontes()[this.indice() + passo];
    if (destino) this.aberta.set(destino.ordem);
  }
}
