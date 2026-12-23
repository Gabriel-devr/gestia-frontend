import { Component, computed, input, model, output, signal } from '@angular/core';
import { CardFonte } from './card-fonte';
import { segmentarResposta, type Fonte } from './fonte';
import { Marcador } from './marcador';

/**
 * Resposta do assistente com os números ligados às fontes. Apontar para um número acende o card,
 * e o contrário também vale. O conteúdo projetado são as ações, como "Propor decisão".
 */
@Component({
  selector: 'app-resposta-com-fontes',
  imports: [CardFonte, Marcador],
  templateUrl: './resposta-com-fontes.html',
  styleUrl: './resposta-com-fontes.scss',
})
export class RespostaComFontes {
  /** Texto da API, com `[1]`, `[2]` onde a fonte sustenta a afirmação. */
  readonly resposta = input.required<string>();
  readonly fontes = input.required<readonly Fonte[]>();
  /** `ordem` da fonte com o trecho aberto. */
  readonly aberta = model<number | null>(null);
  readonly abrirDocumento = output<Fonte>();

  protected readonly apontada = signal<number | null>(null);

  protected readonly segmentos = computed(() =>
    segmentarResposta(
      this.resposta(),
      this.fontes().map((fonte) => fonte.ordem),
    ),
  );
  protected readonly contagem = computed(() => {
    const total = this.fontes().length;
    return total === 1 ? '1 trecho citado' : `${total} trechos citados`;
  });
}
