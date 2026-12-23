import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  untracked,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatSelectModule } from '@angular/material/select';
import { Router } from '@angular/router';
import { type Acao, type Id, STATUS_ACAO, type StatusAcao } from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { LinhaAcao } from '@shared/acoes/linha-acao';
import { ListaAcoesCarregando } from '@shared/acoes/lista-carregando';
import { MudarStatusDaAcao } from '@shared/data-access/mudar-status-da-acao';
import { SeletorStatus } from '@shared/acoes/seletor-status';
import { Botao } from '@shared/ui/botao/botao';
import { CabecalhoPagina } from '@shared/ui/cabecalho/cabecalho-pagina';
import { Campo } from '@shared/ui/campo/campo';
import { Selecao } from '@shared/ui/campo/selecao';
import { rotuloDoStatus } from '@shared/ui/chip/chip-status';
import { Dialogos } from '@shared/ui/dialogo/dialogos';
import { EstadoErro } from '@shared/ui/estados/estado-erro';
import { EstadoVazio } from '@shared/ui/estados/estado-vazio';
import { SemResultado } from '@shared/ui/estados/sem-resultado';
import { acomodar } from '@shared/util/acomodar';
import { porNome } from '@shared/util/texto';
import { map } from 'rxjs';
import { CriarAcao, type DadosCriarAcao } from '../criar/criar-acao';
import { AcoesService } from '../data-access/acoes.service';
import { descrever, filtrar, lerPrazo, lerStatus, ordenar, PRAZOS } from './filtros';

/**
 * O que a equipe tem para fazer, com quem cuida de cada ação. Os filtros ficam no endereço, para
 * o painel abrir a lista já filtrada. Com `?decisao=id`, abre o formulário com ela escolhida.
 */
@Component({
  selector: 'app-acoes-da-equipe',
  imports: [
    Botao,
    CabecalhoPagina,
    Campo,
    EstadoErro,
    EstadoVazio,
    LinhaAcao,
    ListaAcoesCarregando,
    MatSelectModule,
    Selecao,
    SeletorStatus,
    SemResultado,
  ],
  templateUrl: './acoes-da-equipe.html',
  styleUrl: './acoes-da-equipe.scss',
})
export class AcoesDaEquipe {
  private readonly service = inject(AcoesService);
  private readonly mudanca = inject(MudarStatusDaAcao);
  private readonly dialogos = inject(Dialogos);
  private readonly notificacao = inject(NotificacaoService);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly equipeId = input.required<Id>();
  readonly responsavel = input<Id>();
  readonly status = input<string>();
  readonly prazo = input<string>();
  readonly decisao = input<Id>();

  protected readonly prazos = PRAZOS;
  protected readonly opcoesDeStatus = STATUS_ACAO.map((valor) => ({
    valor,
    rotulo: rotuloDoStatus(valor),
  }));

  protected readonly acoes = rxResource({
    params: () => this.equipeId(),
    // A ordem é a da chegada: mudar um status não pode tirar a linha de baixo do mouse.
    stream: ({ params: equipeId }) => this.service.listar(equipeId).pipe(map(ordenar)),
  });
  private readonly todas = computed(() => (this.acoes.hasValue() ? this.acoes.value() : []));
  protected readonly falhou = computed(() => !!this.acoes.error() && !this.acoes.isLoading());
  protected readonly vazio = computed(() => this.acoes.hasValue() && !this.acoes.value().length);

  /** Só quem tem alguma ação na equipe. */
  protected readonly responsaveis = computed(() =>
    [
      ...new Map(this.todas().map(({ responsavel }) => [responsavel.id, responsavel])).values(),
    ].sort(porNome),
  );
  protected readonly filtros = computed(() => ({
    responsavelId: this.responsaveis().find(({ id }) => id === this.responsavel())?.id,
    status: lerStatus(this.status()),
    prazo: lerPrazo(this.prazo()),
  }));
  protected readonly filtrando = computed(() => Object.values(this.filtros()).some(Boolean));
  protected readonly visiveis = computed(() => filtrar(this.todas(), this.filtros()));
  protected readonly resumo = computed(() =>
    descrever(
      this.visiveis().length,
      this.filtros(),
      this.responsaveis().find(({ id }) => id === this.filtros().responsavelId)?.nome,
    ),
  );

  constructor() {
    effect(() => {
      const decisaoId = this.decisao();
      if (decisaoId) untracked(() => this.criar(decisaoId));
    });
  }

  protected filtrar(filtro: 'responsavel' | 'status' | 'prazo', valor: string): void {
    this.trocarEndereco({ [filtro]: valor || null });
  }

  protected limparFiltros(): void {
    this.trocarEndereco({ responsavel: null, status: null, prazo: null, decisao: null });
  }

  protected criar(decisaoId?: Id): void {
    this.dialogos
      .abrir<CriarAcao, Acao, DadosCriarAcao>(CriarAcao, { equipeId: this.equipeId(), decisaoId })
      .afterClosed()
      .subscribe((nova) => {
        // A decisão sai do endereço, para recarregar a página não reabrir o formulário. Com a ação
        // criada, os filtros saem junto, para ela aparecer; duas navegações se cancelariam.
        if (nova) this.limparFiltros();
        else if (decisaoId) this.trocarEndereco({ decisao: null });
        if (!nova) return;
        if (!this.filtrando()) this.acomodarLinhas();
        this.acoes.update((acoes) => ordenar([...(acoes ?? []), nova]));
        this.notificacao.sucesso('Ação criada', {
          detalhe: `${nova.responsavel.nome} já vê a ação em Minhas ações.`,
        });
      });
  }

  protected mudarStatus(acao: Acao, status: StatusAcao): void {
    this.mudanca.mudar(acao, status, {
      mostrar: (nova) => {
        // Com filtro de status, a ação pode sair da lista ou, se a API recusar, voltar a ela.
        if (this.filtrando()) this.acomodarLinhas();
        this.acoes.update((acoes) => acoes?.map((atual) => (atual.id === nova.id ? nova : atual)));
      },
    });
  }

  private acomodarLinhas(): void {
    acomodar(() => this.elemento.querySelectorAll('li'), this.injector);
  }

  private trocarEndereco(queryParams: Record<string, string | null>): void {
    void this.router.navigate([], {
      queryParams,
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
