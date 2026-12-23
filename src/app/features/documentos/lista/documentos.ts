import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
  untracked,
} from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import {
  type Documento,
  type Id,
  STATUS_DOCUMENTO,
  type StatusDocumento,
  type StatusDocumentoEditavel,
  type TipoDocumento,
  TIPOS_DOCUMENTO,
} from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { AbrirDocumentoService } from '@shared/data-access/abrir-documento.service';
import { Botao } from '@shared/ui/botao/botao';
import { BotaoIcone } from '@shared/ui/botao/botao-icone';
import { CabecalhoPagina } from '@shared/ui/cabecalho/cabecalho-pagina';
import { Campo } from '@shared/ui/campo/campo';
import { Entrada } from '@shared/ui/campo/entrada';
import { Selecao } from '@shared/ui/campo/selecao';
import { ChipStatus, rotuloDoStatus } from '@shared/ui/chip/chip-status';
import { Dialogos } from '@shared/ui/dialogo/dialogos';
import { Dica } from '@shared/ui/dica/dica';
import { EstadoErro } from '@shared/ui/estados/estado-erro';
import { EstadoVazio } from '@shared/ui/estados/estado-vazio';
import { SemResultado } from '@shared/ui/estados/sem-resultado';
import { Icone } from '@shared/ui/icone/icone';
import { Celula } from '@shared/ui/tabela/celula';
import { CelulaTitulo } from '@shared/ui/tabela/celula-titulo';
import { Paginacao } from '@shared/ui/tabela/paginacao';
import { type Coluna, type Ordem, Tabela } from '@shared/ui/tabela/tabela';
import { acomodar } from '@shared/util/acomodar';
import { ITENS_POR_PAGINA, paginar } from '@shared/util/paginar';
import { dataCurta } from '@shared/util/tempo';
import { map, startWith, tap } from 'rxjs';
import { DocumentosService } from '../data-access/documentos.service';
import { type DadosEnviarDocumento, EnviarDocumento } from '../envio/enviar-documento';
import { explicarFiltros, filtrar, ordenarPorData } from './filtros';

const RECENTES: Ordem = { coluna: 'data', direcao: 'desc' };

/**
 * Acervo de uma equipe. O Diretor abre as que dirige e o Admin, qualquer uma da empresa: o
 * endereço diz qual é.
 */
@Component({
  selector: 'app-documentos',
  imports: [
    Botao,
    BotaoIcone,
    CabecalhoPagina,
    Campo,
    Celula,
    CelulaTitulo,
    ChipStatus,
    Dica,
    Entrada,
    EstadoErro,
    EstadoVazio,
    Icone,
    MatMenuModule,
    MatSelectModule,
    Paginacao,
    ReactiveFormsModule,
    Selecao,
    SemResultado,
    Tabela,
  ],
  templateUrl: './documentos.html',
  styleUrl: './documentos.scss',
})
export class Documentos {
  private readonly service = inject(DocumentosService);
  private readonly dialogos = inject(Dialogos);
  private readonly notificacao = inject(NotificacaoService);
  private readonly arquivos = inject(AbrirDocumentoService);
  private readonly destruicao = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly equipeId = input.required<Id>();
  /** Texto que já vem na busca, por exemplo do atalho do painel. */
  readonly busca = input<string>();

  protected readonly vigencias = STATUS_DOCUMENTO.map((valor) => ({
    valor,
    rotulo: rotuloDoStatus(valor),
  }));
  protected readonly tipos = TIPOS_DOCUMENTO;
  protected readonly porPagina = ITENS_POR_PAGINA;
  protected readonly colunas: readonly Coluna[] = [
    {
      id: 'titulo',
      titulo: 'Título',
      esqueleto: 'titulo',
      larguras: [240, 190, 260, 210, 250, 230, 180, 205],
      largurasApoio: [70],
    },
    { id: 'vigencia', titulo: 'Vigência', largura: '140px', esqueleto: 'chip', larguras: [70] },
    { id: 'indexacao', titulo: 'Indexação', largura: '150px', esqueleto: 'chip', larguras: [78] },
    { id: 'enviadoPor', titulo: 'Enviado por', largura: '200px', larguras: [90] },
    { id: 'data', titulo: 'Data', largura: '140px', ordenavel: true, larguras: [76] },
    { id: 'acoes', titulo: 'Ações', largura: '60px', tituloOculto: true, esqueleto: 'acao' },
  ];

  protected readonly documentos = rxResource({
    params: () => this.equipeId(),
    stream: ({ params: equipeId }) => this.service.acompanhar(equipeId),
  });
  private readonly lista = computed(() =>
    this.documentos.hasValue() ? this.documentos.value() : [],
  );
  /** Atualizar uma lista que já está na tela não volta ao esqueleto. */
  protected readonly carregando = computed(
    () => this.documentos.isLoading() && !this.documentos.hasValue(),
  );
  protected readonly falhou = computed(
    () => !!this.documentos.error() && !this.documentos.isLoading(),
  );
  protected readonly vazio = computed(
    () => this.documentos.hasValue() && this.documentos.value().length === 0,
  );

  protected readonly filtros = inject(NonNullableFormBuilder).group({
    busca: '',
    vigencia: '' as StatusDocumento | '',
    tipo: '' as TipoDocumento | '',
  });
  private readonly escolhidos = toSignal(
    this.filtros.valueChanges.pipe(
      startWith(null),
      map(() => this.filtros.getRawValue()),
    ),
    { requireSync: true },
  );
  protected readonly ordem = signal<Ordem | null>(RECENTES);

  protected readonly encontrados = computed(() =>
    ordenarPorData(filtrar(this.lista(), this.escolhidos()), this.ordem()?.direcao),
  );
  protected readonly explicacao = computed(() => explicarFiltros(this.escolhidos()));
  private readonly paginado = paginar(
    this.encontrados,
    computed(() => [this.equipeId(), this.escolhidos(), this.ordem()]),
  );
  protected readonly pagina = this.paginado.pagina;
  protected readonly visiveis = this.paginado.visiveis;

  protected readonly identificar = ({ id }: Documento) => id;
  protected readonly dataCurta = dataCurta;

  /** Enviado agora e ainda fora da lista, que vem de novo da API. */
  private recemEnviado: Id | null = null;

  constructor() {
    effect(() => {
      // Roda antes do redesenho, com as linhas ainda no lugar antigo.
      if (!this.visiveis().some(({ id }) => id === this.recemEnviado)) return;
      const novo = this.recemEnviado!;
      this.recemEnviado = null;
      // A linha que tinha o foco pode ter ido para outra página com a chegada da nova.
      this.focarLinha(novo, true);
      acomodar(() => this.elemento.querySelectorAll('tr.linha'), this.injector);
    });
    effect(() => {
      this.equipeId();
      const busca = this.busca() ?? '';
      untracked(() => this.filtros.reset({ busca }));
    });
  }

  protected abrir({ id, titulo }: Documento): void {
    this.arquivos.abrir(this.equipeId(), { documentoId: id, documentoTitulo: titulo, pagina: 1 });
  }

  protected enviar(substituir?: Documento): void {
    this.dialogos
      .abrir<EnviarDocumento, Documento, DadosEnviarDocumento>(EnviarDocumento, {
        equipeId: this.equipeId(),
        ...(substituir ? { substituir } : {}),
      })
      .afterClosed()
      .subscribe((documento) => {
        if (substituir) this.focarLinha(substituir.id);
        if (!documento) return;
        // O documento novo precisa aparecer, mesmo que um filtro o escondesse.
        this.recemEnviado = documento.id;
        this.filtros.reset();
        this.ordem.set(RECENTES);
        this.documentos.reload();
        this.notificacao.info('Indexação em andamento', {
          detalhe: 'O status muda sozinho. O assistente usa o documento quando ela terminar.',
        });
      });
  }

  protected revogar(documento: Documento): void {
    this.dialogos
      .confirmar({
        titulo: `Revogar “${documento.titulo}”?`,
        detalhe:
          'O assistente deixa de usar este documento nas respostas. As decisões que já o citam continuam registradas.',
        confirmar: 'Revogar documento',
        andamento: 'Revogando…',
        executar: () => this.alterarStatus(documento, 'Revogado'),
      })
      .subscribe((revogou) => {
        this.focarLinha(documento.id);
        if (!revogou) return;
        this.notificacao.sucesso('Documento revogado', {
          detalhe: `O assistente não usa mais “${documento.titulo}”.`,
        });
      });
  }

  protected reativar(documento: Documento): void {
    this.dialogos
      .confirmar({
        titulo: `Reativar “${documento.titulo}”?`,
        detalhe: 'O documento volta a ser vigente e o assistente pode citá-lo de novo.',
        confirmar: 'Reativar documento',
        perigo: false,
        andamento: 'Reativando…',
        executar: () => this.alterarStatus(documento, 'Vigente'),
      })
      .subscribe((reativou) => {
        this.focarLinha(documento.id);
        if (!reativou) return;
        this.notificacao.sucesso('Documento reativado', {
          detalhe: `“${documento.titulo}” voltou a ser vigente.`,
        });
      });
  }

  /**
   * O item do menu que abriu o diálogo já não existe para receber o foco de volta. Ele vai para o
   * botão da linha ou, se um filtro a escondeu, para a busca.
   */
  private focarLinha(id: Id, soSePerdido = false): void {
    if (this.destruicao.destroyed) return;
    afterNextRender(
      () => {
        const { activeElement, body } = document;
        if (soSePerdido && activeElement !== body) return;
        const alvo =
          document.getElementById(`acoes-${id}`) ??
          this.elemento.querySelector<HTMLElement>('[type=search]');
        alvo?.focus();
      },
      { injector: this.injector },
    );
  }

  private alterarStatus({ id }: Documento, status: StatusDocumentoEditavel) {
    return this.service.alterarStatus(this.equipeId(), id, status).pipe(
      tap((salvo) => {
        this.documentos.update((lista) => lista?.map((d) => (d.id === id ? salvo : d)));
        // Trocar a lista à mão interrompe a consulta periódica; recarregar a retoma.
        this.documentos.reload();
      }),
    );
  }
}
