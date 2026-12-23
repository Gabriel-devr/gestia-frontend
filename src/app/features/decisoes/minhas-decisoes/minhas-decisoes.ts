import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { nomeDaEquipe } from '@core/auth/nome-da-equipe';
import type { Decisao, Id, StatusDecisao } from '@core/models';
import { type Aba, Abas } from '@shared/ui/abas/abas';
import { Botao } from '@shared/ui/botao/botao';
import { CabecalhoPagina } from '@shared/ui/cabecalho/cabecalho-pagina';
import { EstadoErro } from '@shared/ui/estados/estado-erro';
import { EstadoVazio } from '@shared/ui/estados/estado-vazio';
import { SemResultado } from '@shared/ui/estados/sem-resultado';
import { dataCurta, quando } from '@shared/util/tempo';
import { LinhaDecisao } from '../componentes/linha-decisao';
import { contarFontes } from '../resumo';
import { DecisoesService } from '../data-access/decisoes.service';
import { DecisoesCarregando } from './decisoes-carregando';

type Filtro = 'Todas' | Extract<StatusDecisao, 'AguardandoAprovacao' | 'Aprovada' | 'Rejeitada'>;

const FILTROS: readonly { valor: Filtro; rotulo: string; vazio: string }[] = [
  { valor: 'Todas', rotulo: 'Todas', vazio: '' },
  {
    valor: 'AguardandoAprovacao',
    rotulo: 'Aguardando aprovação',
    vazio: 'Nenhuma decisão aguardando aprovação',
  },
  { valor: 'Aprovada', rotulo: 'Aprovadas', vazio: 'Nenhuma decisão aprovada' },
  { valor: 'Rejeitada', rotulo: 'Rejeitadas', vazio: 'Nenhuma decisão rejeitada' },
];

/** O que a pessoa propôs na equipe e a resposta da direção. */
@Component({
  selector: 'app-minhas-decisoes',
  imports: [
    Abas,
    Botao,
    CabecalhoPagina,
    DecisoesCarregando,
    EstadoErro,
    EstadoVazio,
    LinhaDecisao,
    RouterLink,
    SemResultado,
  ],
  templateUrl: './minhas-decisoes.html',
  styleUrl: './minhas-decisoes.scss',
})
export class MinhasDecisoes {
  private readonly service = inject(DecisoesService);
  private readonly auth = inject(AuthService);

  readonly equipeId = input.required<Id>();

  protected readonly equipe = computed(() => nomeDaEquipe(this.auth, this.equipeId()));
  protected readonly decisoes = rxResource({
    params: () => {
      const propostaPorId = this.auth.usuario()?.id;
      return propostaPorId ? { equipeId: this.equipeId(), propostaPorId } : undefined;
    },
    stream: ({ params: { equipeId, propostaPorId } }) =>
      this.service.listar(equipeId, { propostaPorId }),
  });
  private readonly lista = computed(() => (this.decisoes.hasValue() ? this.decisoes.value() : []));
  protected readonly vazia = computed(
    () => this.decisoes.hasValue() && this.decisoes.value().length === 0,
  );

  protected readonly filtro = linkedSignal<Id, Filtro>({
    source: this.equipeId,
    computation: () => 'Todas',
  });
  protected readonly abas = computed<Aba<Filtro>[]>(() =>
    FILTROS.map(({ valor, rotulo }) => ({ valor, rotulo, contagem: this.filtrar(valor).length })),
  );
  protected readonly visiveis = computed(() =>
    this.filtrar(this.filtro()).map((decisao) => ({
      ...decisao,
      resumo: resumir(decisao),
      comentario: decisao.comentarioAvaliacao,
      autor: `${decisao.avaliadaPor?.nome}, direção`,
    })),
  );
  protected readonly semResultado = computed(
    () => FILTROS.find(({ valor }) => valor === this.filtro())?.vazio ?? '',
  );

  private filtrar(filtro: Filtro): Decisao[] {
    return filtro === 'Todas' ? this.lista() : this.lista().filter((d) => d.status === filtro);
  }
}

/** "Proposta em 14/12/2026 · Avaliada em 16/12/2026 · 2 fontes" */
function resumir({ criadoEm, avaliadaEm, fontes }: Decisao): string {
  const partes = [`Proposta ${quando(criadoEm)}`];
  if (avaliadaEm) partes.push(`Avaliada em ${dataCurta(avaliadaEm)}`);
  partes.push(contarFontes(fontes.length));
  return partes.join(' · ');
}
