import type { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import type { Id } from '@core/models';
import { AbrirDocumentoService } from '@shared/data-access/abrir-documento.service';
import { Botao } from '@shared/ui/botao/botao';
import { LinkVoltar } from '@shared/ui/cabecalho/link-voltar';
import { ChipStatus } from '@shared/ui/chip/chip-status';
import { type Fonte, numerarFontes } from '@shared/ui/citacao/fonte';
import { FonteVinculada } from '@shared/ui/citacao/fonte-vinculada';
import { PainelTrecho } from '@shared/ui/citacao/painel-trecho';
import { Esqueleto } from '@shared/ui/estados/esqueleto';
import { EstadoErro } from '@shared/ui/estados/estado-erro';
import { dataCurta, quando } from '@shared/util/tempo';
import { DecisoesService } from '../data-access/decisoes.service';

/** Uma decisão para quem a propôs: o que a direção respondeu, o texto e as fontes. */
@Component({
  selector: 'app-detalhe-decisao',
  imports: [
    Botao,
    ChipStatus,
    Esqueleto,
    EstadoErro,
    FonteVinculada,
    LinkVoltar,
    PainelTrecho,
    RouterLink,
  ],
  templateUrl: './detalhe-decisao.html',
  styleUrl: './detalhe-decisao.scss',
})
export class DetalheDecisao {
  private readonly service = inject(DecisoesService);
  private readonly auth = inject(AuthService);
  private readonly documentos = inject(AbrirDocumentoService);

  readonly equipeId = input.required<Id>();
  readonly decisaoId = input.required<Id>();

  protected readonly resposta = rxResource({
    params: () => ({ equipeId: this.equipeId(), decisaoId: this.decisaoId() }),
    stream: ({ params }) => this.service.obter(params.equipeId, params.decisaoId),
  });
  protected readonly decisao = computed(() =>
    this.resposta.hasValue() ? this.resposta.value() : null,
  );
  protected readonly naoExiste = computed(
    () => (this.resposta.error() as Partial<HttpErrorResponse> | undefined)?.status === 404,
  );
  protected readonly fontes = computed(() => numerarFontes(this.decisao()?.fontes ?? []));
  protected readonly trecho = linkedSignal<Id, number | null>({
    source: this.decisaoId,
    computation: () => null,
  });

  protected readonly ehMinha = computed(
    () => this.decisao()?.propostaPor.id === this.auth.usuario()?.id,
  );
  protected readonly origem = computed(() => {
    const decisao = this.decisao();
    if (!decisao) return '';
    const autor = this.ehMinha() ? 'você' : decisao.propostaPor.nome;
    return `Proposta por ${autor} ${quando(decisao.criadoEm)} · ${decisao.equipeNome}`;
  });
  protected readonly avaliacao = computed(() => {
    const decisao = this.decisao();
    if (!decisao?.avaliadaPor || !decisao.avaliadaEm) return null;
    // Em revisão é uma aprovada que cita um documento substituído depois.
    const verbo = decisao.status === 'Rejeitada' ? 'rejeitou' : 'aprovou';
    return {
      titulo: `${decisao.avaliadaPor.nome} ${verbo}`,
      comentario: decisao.comentarioAvaliacao,
      quando: `${dataCurta(decisao.avaliadaEm)}, direção de ${decisao.equipeNome}`,
    };
  });
  protected readonly secoes = computed(() => {
    const decisao = this.decisao();
    if (!decisao) return [];
    return [
      { titulo: 'Contexto', texto: decisao.contexto },
      { titulo: 'Alternativas', texto: decisao.alternativas },
      { titulo: 'Justificativa', texto: decisao.justificativa },
    ].filter(({ texto }) => texto);
  });

  protected abrirDocumento(fonte: Fonte): void {
    this.documentos.abrir(this.equipeId(), fonte);
  }
}
