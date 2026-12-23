import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { nomeDaEquipe } from '@core/auth/nome-da-equipe';
import type { Decisao, Id, StatusDecisao } from '@core/models';
import { type Aba, Abas } from '@shared/ui/abas/abas';
import { Botao } from '@shared/ui/botao/botao';
import { CabecalhoPagina } from '@shared/ui/cabecalho/cabecalho-pagina';
import { EstadoErro } from '@shared/ui/estados/estado-erro';
import { EstadoVazio } from '@shared/ui/estados/estado-vazio';
import { SemResultado } from '@shared/ui/estados/sem-resultado';
import { Paginacao } from '@shared/ui/tabela/paginacao';
import { paginar } from '@shared/util/paginar';
import { LinhaDecisao } from '../componentes/linha-decisao';
import { DecisoesService } from '../data-access/decisoes.service';
import { resumirParaDirecao } from '../resumo';
import { ListaCarregando } from './lista-carregando';

type Situacao = 'aguardando' | 'aprovadas' | 'rejeitadas' | 'todas';

interface Filtro {
  valor: Situacao;
  rotulo: string;
  status?: StatusDecisao;
  vazio: string;
  /** Menos linhas nas abas em que todas trazem o comentário e ficam mais altas. */
  porPagina: number;
}

const FILTROS: readonly Filtro[] = [
  {
    valor: 'aguardando',
    rotulo: 'Aguardando aprovação',
    status: 'AguardandoAprovacao',
    vazio: 'Nenhuma decisão aguardando aprovação',
    porPagina: 7,
  },
  {
    valor: 'aprovadas',
    rotulo: 'Aprovadas',
    status: 'Aprovada',
    vazio: 'Nenhuma decisão aprovada',
    porPagina: 3,
  },
  {
    valor: 'rejeitadas',
    rotulo: 'Rejeitadas',
    status: 'Rejeitada',
    vazio: 'Nenhuma decisão rejeitada',
    porPagina: 3,
  },
  { valor: 'todas', rotulo: 'Todas', vazio: '', porPagina: 7 },
];

/** Tudo o que a equipe propôs. Abre no que espera a resposta do Diretor. */
@Component({
  selector: 'app-decisoes-da-equipe',
  imports: [
    Abas,
    Botao,
    CabecalhoPagina,
    EstadoErro,
    EstadoVazio,
    LinhaDecisao,
    ListaCarregando,
    Paginacao,
    SemResultado,
  ],
  templateUrl: './decisoes-da-equipe.html',
  styleUrl: './decisoes-da-equipe.scss',
})
export class DecisoesDaEquipe {
  private readonly service = inject(DecisoesService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly equipeId = input.required<Id>();
  /** A aba fica no endereço, para voltar do detalhe na mesma. */
  readonly situacao = input<string>();

  protected readonly equipe = computed(() => nomeDaEquipe(this.auth, this.equipeId()));
  protected readonly decisoes = rxResource({
    params: () => this.equipeId(),
    stream: ({ params: equipeId }) => this.service.listar(equipeId),
  });
  private readonly todas = computed(() => (this.decisoes.hasValue() ? this.decisoes.value() : []));
  protected readonly vazia = computed(
    () => this.decisoes.hasValue() && this.decisoes.value().length === 0,
  );

  protected readonly filtro = computed(
    () => FILTROS.find(({ valor }) => valor === this.situacao()) ?? FILTROS[0]!,
  );
  protected readonly abas = computed<Aba<Situacao>[]>(() =>
    FILTROS.map((filtro) => ({
      valor: filtro.valor,
      rotulo: filtro.rotulo,
      contagem: this.filtrar(filtro).length,
    })),
  );
  protected readonly filtradas = computed(() => {
    const euId = this.auth.usuario()?.id;
    return this.filtrar(this.filtro()).map((decisao) => ({
      ...decisao,
      resumo: resumirParaDirecao(decisao, euId),
      comentario: decisao.comentarioAvaliacao,
      autor: `${decisao.avaliadaPor?.nome}, direção`,
    }));
  });
  protected readonly porPagina = computed(() => this.filtro().porPagina);
  private readonly paginado = paginar(
    this.filtradas,
    computed(() => `${this.equipeId()}|${this.filtro().valor}`),
    this.porPagina,
  );
  protected readonly pagina = this.paginado.pagina;
  protected readonly visiveis = this.paginado.visiveis;

  protected mostrar(situacao: Situacao): void {
    void this.router.navigate([], {
      queryParams: { situacao: situacao === 'aguardando' ? null : situacao },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  /** Quem espera há mais tempo vem primeiro; no resto, o mais recente. */
  private filtrar({ status }: Filtro): Decisao[] {
    const sinal = status === 'AguardandoAprovacao' ? 1 : -1;
    return this.todas()
      .filter((decisao) => !status || decisao.status === status)
      .sort((a, b) => sinal * (Date.parse(a.criadoEm) - Date.parse(b.criadoEm)));
  }
}
