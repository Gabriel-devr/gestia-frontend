import { booleanAttribute, Component, computed, input, output } from '@angular/core';
import { ChipStatus } from '../chip/chip-status';
import { Icone } from '../icone/icone';
import { avisoDaFonte, localizacaoDaFonte, type Fonte } from './fonte';
import { Marcador } from './marcador';

/** Fonte de uma resposta: documento, página, vigência e o trecho exato em marca-texto. */
@Component({
  selector: 'app-card-fonte',
  imports: [ChipStatus, Icone, Marcador],
  template: `
    <div class="topo">
      <span
        aria-hidden="true"
        [appMarcador]="fonte().ordem"
        [ativo]="ativo()"
        [realcado]="realcado()"
      ></span>
      <div class="documento">
        <h4>
          <span class="so-leitor">Fonte {{ fonte().ordem }}: </span>{{ fonte().documentoTitulo }}
        </h4>
        <p>{{ localizacao() }}</p>
      </div>
      <app-chip-status [status]="fonte().vigencia" />
    </div>

    <div class="papel">
      @if (contexto(); as contexto) {
        <p class="contexto">{{ contexto }}</p>
      }
      <p class="trecho">
        <mark>{{ fonte().trecho }}</mark>
      </p>
    </div>

    @if (aviso(); as aviso) {
      <p class="aviso"><app-icone nome="alerta" [tamanho]="16" />{{ aviso }}</p>
    }

    <div class="acoes">
      <button type="button" class="ligacao" (click)="verTrecho.emit()">
        Ver trecho completo<span class="so-leitor"> da fonte {{ fonte().ordem }}</span>
      </button>
      <button type="button" class="ligacao" (click)="abrirDocumento.emit()">
        Abrir documento<span class="so-leitor">: {{ fonte().documentoTitulo }}, em nova aba</span>
        <app-icone nome="abrir-fora" [tamanho]="14" />
      </button>
    </div>
  `,
  styleUrl: './card-fonte.scss',
  host: {
    role: 'group',
    '[attr.aria-label]': "'Fonte ' + fonte().ordem",
    '[class.ativo]': 'ativo()',
    '[class.realcado]': 'realcado()',
    '(pointerenter)': 'apontado.emit(true)',
    '(pointerleave)': 'apontado.emit(false)',
    '(focusin)': 'apontado.emit(true)',
    '(focusout)': 'apontado.emit(false)',
  },
})
export class CardFonte {
  readonly fonte = input.required<Fonte>();
  /** O trecho está aberto no painel. */
  readonly ativo = input(false, { transform: booleanAttribute });
  /** O mouse ou o foco está no número correspondente do texto. */
  readonly realcado = input(false, { transform: booleanAttribute });

  readonly verTrecho = output<void>();
  readonly abrirDocumento = output<void>();
  /** O mouse ou o foco entrou no card ou saiu dele. */
  readonly apontado = output<boolean>();

  protected readonly localizacao = computed(() => localizacaoDaFonte(this.fonte()));
  protected readonly contexto = computed(() => this.fonte().antes[0]);
  protected readonly aviso = computed(() => avisoDaFonte(this.fonte()));
}
