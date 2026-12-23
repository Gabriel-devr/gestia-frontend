import {
  afterNextRender,
  Component,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  output,
} from '@angular/core';
import { BotaoIcone } from '../botao/botao-icone';

/**
 * Painel à direita que não escurece a tela: o conteúdo ao lado continua em uso. Mostre com `@if`.
 *
 * Recebe o foco ao abrir, fecha com Esc e devolve o foco a quem o abriu. Conteúdo: `[cabecalho]`,
 * o corpo e `[rodape]`.
 */
@Component({
  selector: 'app-painel-lateral',
  imports: [BotaoIcone],
  template: `
    <div class="topo">
      <div class="titulo"><ng-content select="[cabecalho]" /></div>
      <button appBotaoIcone="fechar" rotulo="Fechar painel" (click)="fechar.emit()"></button>
    </div>
    <div class="corpo" tabindex="0" role="group" [attr.aria-label]="rotulo()"><ng-content /></div>
    <div class="rodape"><ng-content select="[rodape]" /></div>
  `,
  styleUrl: './painel-lateral.scss',
  host: {
    role: 'dialog',
    tabindex: '-1',
    'animate.enter': 'entrando',
    'animate.leave': 'saindo',
    '[attr.aria-label]': 'rotulo()',
    '(keydown.escape)': 'escapar($event)',
  },
})
export class PainelLateral {
  private readonly documento = inject(DOCUMENT);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly rotulo = input.required<string>();
  readonly fechar = output<void>();

  constructor() {
    const origem = this.documento.activeElement;
    afterNextRender(() => this.elemento.focus({ preventScroll: true }));

    inject(DestroyRef).onDestroy(() => {
      // Se a pessoa já foi para outro lugar da tela, não tire o foco dela.
      const ativo = this.documento.activeElement;
      const noPainel = !ativo || ativo === this.documento.body || this.elemento.contains(ativo);
      if (noPainel && origem instanceof HTMLElement && origem.isConnected) origem.focus();
    });
  }

  protected escapar(evento: Event): void {
    evento.stopPropagation();
    this.fechar.emit();
  }
}
