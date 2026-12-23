import type { HttpErrorResponse } from '@angular/common/http';
import {
  afterRenderEffect,
  Component,
  computed,
  type ElementRef,
  inject,
  input,
  linkedSignal,
  viewChild,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import type { Decisao, Id } from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { AbrirDocumentoService } from '@shared/data-access/abrir-documento.service';
import { Botao } from '@shared/ui/botao/botao';
import { LinkVoltar } from '@shared/ui/cabecalho/link-voltar';
import { ChipStatus } from '@shared/ui/chip/chip-status';
import { type Fonte, numerarFontes } from '@shared/ui/citacao/fonte';
import { FonteVinculada } from '@shared/ui/citacao/fonte-vinculada';
import { PainelTrecho } from '@shared/ui/citacao/painel-trecho';
import { Dialogos } from '@shared/ui/dialogo/dialogos';
import { Esqueleto } from '@shared/ui/estados/esqueleto';
import { EstadoErro } from '@shared/ui/estados/estado-erro';
import { dataCurta, horaCurta } from '@shared/util/tempo';
import { contar, primeiroNome } from '@shared/util/texto';
import { DecisoesService } from '../data-access/decisoes.service';
import { nomear } from '../resumo';
import {
  type DadosDialogoAvaliacao,
  DialogoAvaliacao,
  type ResultadoAvaliacao,
} from './dialogo-avaliacao';

/** Uma decisão para quem dirige a equipe: o texto, as fontes e a resposta a dar. */
@Component({
  selector: 'app-avaliar-decisao',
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
  templateUrl: './avaliar-decisao.html',
  styleUrl: './avaliar-decisao.scss',
})
export class AvaliarDecisao {
  private readonly service = inject(DecisoesService);
  private readonly auth = inject(AuthService);
  private readonly dialogos = inject(Dialogos);
  private readonly documentos = inject(AbrirDocumentoService);
  private readonly notificacao = inject(NotificacaoService);
  private readonly router = inject(Router);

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
  protected readonly tituloDasFontes = computed(() => {
    const total = this.fontes().length;
    return total ? contar(total, 'fonte citada', 'fontes citadas') : 'Nenhuma fonte citada';
  });
  protected readonly trecho = linkedSignal<Id, number | null>({
    source: this.decisaoId,
    computation: () => null,
  });

  protected readonly respondidaAgora = linkedSignal<Id, boolean>({
    source: this.decisaoId,
    computation: () => false,
  });

  private readonly tituloDoResultado = viewChild<ElementRef<HTMLElement>>('resultado');
  private readonly focarResultado = linkedSignal<Id, boolean>({
    source: this.decisaoId,
    computation: () => false,
  });

  private readonly euId = computed(() => this.auth.usuario()?.id);
  protected readonly ehMinha = computed(() => this.decisao()?.propostaPor.id === this.euId());
  protected readonly proponente = computed(() =>
    primeiroNome(this.decisao()?.propostaPor.nome ?? ''),
  );
  protected readonly origem = computed(() => {
    const decisao = this.decisao();
    if (!decisao) return '';
    const { propostaPor, criadoEm, equipeNome } = decisao;
    const avaliacao = this.avaliacao();
    const dia = `Proposta por ${nomear(propostaPor, this.euId())} em ${dataCurta(criadoEm)}`;
    return avaliacao
      ? `${dia} · ${avaliacao.titulo} em ${avaliacao.dia} · ${equipeNome}`
      : `${dia}, às ${horaCurta(criadoEm)} · ${equipeNome}`;
  });
  protected readonly avaliacao = computed(() => {
    const { status, avaliadaPor, avaliadaEm, comentarioAvaliacao } = this.decisao() ?? {};
    if (!avaliadaPor || !avaliadaEm) return null;
    const dia = dataCurta(avaliadaEm);
    return {
      // Em revisão é uma aprovada que cita um documento substituído depois.
      titulo: `${status === 'Rejeitada' ? 'Rejeitada' : 'Aprovada'} por ${nomear(avaliadaPor, this.euId())}`,
      comentario: comentarioAvaliacao,
      dia,
      quando: `${dia}, às ${horaCurta(avaliadaEm)}`,
    };
  });
  protected readonly secoes = computed(() => {
    const decisao = this.decisao();
    if (!decisao) return [];
    return [
      { titulo: 'Contexto', texto: decisao.contexto },
      { titulo: 'Alternativas consideradas', texto: decisao.alternativas },
      { titulo: 'Justificativa', texto: decisao.justificativa },
    ].filter(({ texto }) => texto);
  });

  constructor() {
    // Os botões que abriram o diálogo saem da tela; o foco segue para o que ficou no lugar deles.
    afterRenderEffect(() => {
      const titulo = this.tituloDoResultado()?.nativeElement;
      if (!titulo || !this.focarResultado()) return;
      titulo.focus();
      this.focarResultado.set(false);
    });
  }

  protected avaliar(decisao: Decisao, resposta: DadosDialogoAvaliacao['resposta']): void {
    this.dialogos
      .abrir<DialogoAvaliacao, ResultadoAvaliacao, DadosDialogoAvaliacao>(DialogoAvaliacao, {
        decisao,
        resposta,
      })
      .afterClosed()
      .subscribe((resultado) => {
        if (!resultado) return;
        this.focarResultado.set(true);
        if (resultado === 'ja-avaliada') {
          this.resposta.reload();
          this.notificacao.info('Esta decisão já foi avaliada', {
            detalhe: 'Outra pessoa da direção respondeu antes. A tela mostra a resposta dela.',
          });
          return;
        }
        this.respondidaAgora.set(true);
        this.resposta.set(resultado);
        this.avisar(resultado);
      });
  }

  protected abrirDocumento(fonte: Fonte): void {
    this.documentos.abrir(this.equipeId(), fonte);
  }

  private avisar({ id, equipeId, status, propostaPor }: Decisao): void {
    if (status !== 'Aprovada') {
      this.notificacao.sucesso('Decisão rejeitada', {
        detalhe: `${propostaPor.nome} já pode ler o seu comentário.`,
      });
      return;
    }
    this.notificacao.sucesso('Decisão aprovada', {
      detalhe: 'Transforme em ação para alguém cuidar dela.',
      acao: {
        rotulo: 'Criar ação',
        executar: () =>
          void this.router.navigate(['/equipes', equipeId, 'acoes'], {
            queryParams: { decisao: id },
          }),
      },
    });
  }
}
