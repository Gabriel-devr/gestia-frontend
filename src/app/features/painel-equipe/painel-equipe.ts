import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { AuthService } from '@core/auth/auth.service';
import type { Acao, Decisao, Id, PainelEquipe, StatusAcao } from '@core/models';
import { LinhaAcao } from '@shared/acoes/linha-acao';
import { ListaAcoesCarregando } from '@shared/acoes/lista-carregando';
import { estaAtrasada, estaEmAberto } from '@shared/acoes/prazo';
import { SeletorStatus } from '@shared/acoes/seletor-status';
import { MudarStatusDaAcao } from '@shared/data-access/mudar-status-da-acao';
import { Botao } from '@shared/ui/botao/botao';
import { CabecalhoPainel } from '@shared/ui/cabecalho/cabecalho-painel';
import { TituloSecao } from '@shared/ui/cabecalho/titulo-secao';
import { CardDecisao } from '@shared/ui/cards/card-decisao';
import { CardMetrica } from '@shared/ui/cards/card-metrica';
import { Esqueleto } from '@shared/ui/estados/esqueleto';
import { EsqueletoCardDecisao, EsqueletoCardMetrica } from '@shared/ui/estados/esqueletos-card';
import { EstadoErro } from '@shared/ui/estados/estado-erro';
import { EstadoVazio } from '@shared/ui/estados/estado-vazio';
import { saudar } from '@shared/util/saudacao';
import { haQuantosDias } from '@shared/util/tempo';
import { contar } from '@shared/util/texto';
import { PainelEquipeService } from './data-access/painel-equipe.service';

/** Decisões mostradas no painel; o resto está a um clique, em Decisões. */
const DECISOES_NO_PAINEL = 3;

/** Primeira tela do Diretor: o que espera por ele e o que passou do prazo. */
@Component({
  selector: 'app-painel-da-equipe',
  imports: [
    Botao,
    CabecalhoPainel,
    CardDecisao,
    CardMetrica,
    Esqueleto,
    EsqueletoCardDecisao,
    EsqueletoCardMetrica,
    EstadoErro,
    EstadoVazio,
    LinhaAcao,
    ListaAcoesCarregando,
    SeletorStatus,
    TituloSecao,
  ],
  templateUrl: './painel-equipe.html',
  styleUrl: './painel-equipe.scss',
})
export class PainelDaEquipe {
  private readonly service = inject(PainelEquipeService);
  private readonly mudanca = inject(MudarStatusDaAcao);
  private readonly auth = inject(AuthService);

  readonly equipeId = input.required<Id>();

  protected readonly painel = rxResource({
    params: () => this.equipeId(),
    stream: ({ params: equipeId }) => this.service.obter(equipeId),
  });
  protected readonly dados = computed(() =>
    this.painel.hasValue() && !this.painel.isLoading() ? this.painel.value() : null,
  );
  protected readonly falhou = computed(() => !!this.painel.error() && !this.painel.isLoading());

  protected readonly titulo = computed(() => saudar(this.auth.usuario()?.nome ?? ''));
  protected readonly descricao = computed(() => {
    const dados = this.dados();
    if (dados) return resumir(dados);
    const equipe = this.auth.equipes().find(({ equipeId }) => equipeId === this.equipeId());
    return `O resumo da equipe ${equipe?.nome ?? ''} não carregou.`;
  });

  protected readonly metricas = computed(() => {
    const totais = this.dados()?.totais;
    if (!totais) return [];
    const { decisoesPendentes, acoesAtrasadas, acoesEmAndamento, documentosComErro } = totais;
    return [
      {
        rotulo: 'Decisões aguardando',
        valor: decisoesPendentes,
        acao: decisoesPendentes ? 'Aprovar decisões' : 'Ver decisões',
        rota: this.rota('decisoes'),
        parametros: decisoesPendentes ? {} : { situacao: 'todas' },
      },
      {
        rotulo: 'Ações atrasadas',
        valor: acoesAtrasadas,
        acao: acoesAtrasadas ? 'Ver ações atrasadas' : 'Ver ações',
        rota: this.rota('acoes'),
        parametros: acoesAtrasadas ? { prazo: 'atrasadas' } : {},
      },
      {
        rotulo: 'Ações em andamento',
        valor: acoesEmAndamento,
        acao: acoesEmAndamento ? 'Ver em andamento' : 'Ver ações',
        rota: this.rota('acoes'),
        parametros: acoesEmAndamento ? { status: 'EmAndamento' } : {},
      },
      {
        rotulo: 'Documentos com erro',
        valor: documentosComErro,
        acao: documentosComErro === 1 ? 'Ver documento' : 'Ver documentos',
        rota: this.rota('documentos'),
        // Com um só, a lista já abre nele.
        parametros:
          documentosComErro === 1 ? { busca: this.dados()?.documentosComErro[0]?.titulo } : {},
      },
    ];
  });

  protected readonly decisoes = computed(
    () => this.dados()?.decisoesPendentes.slice(0, DECISOES_NO_PAINEL) ?? [],
  );
  protected readonly acoes = computed(() => this.dados()?.acoesAtrasadas ?? []);
  protected readonly emDia = computed(
    () => !!this.dados() && !this.decisoes().length && !this.acoes().length,
  );
  protected readonly haQuantosDias = haQuantosDias;

  protected rotaDaDecisao({ id }: Decisao): readonly unknown[] {
    return this.rota('decisoes', id);
  }

  protected autoria({ propostaPor, equipeNome }: Decisao): string {
    const voce = propostaPor.id === this.auth.usuario()?.id ? ' (você)' : '';
    return `Proposta por ${propostaPor.nome}${voce} · ${equipeNome}`;
  }

  protected mudarStatus(acao: Acao, status: StatusAcao): void {
    this.mudanca.mudar(acao, status, {
      mostrar: (nova) => this.painel.update((painel) => painel && trocarAcao(painel, nova)),
      aoConcluir: 'Ela sai do painel quando você sair desta página.',
    });
  }

  private rota(...partes: string[]): readonly unknown[] {
    return ['/equipes', this.equipeId(), ...partes];
  }
}

/** A linha continua na lista, para dar tempo de desfazer; só os contadores mudam. */
export function trocarAcao(painel: PainelEquipe, nova: Acao): PainelEquipe {
  const acoesAtrasadas = painel.acoesAtrasadas.map((acao) => (acao.id === nova.id ? nova : acao));
  const outras = painel.acoesEmAndamento.filter(({ id }) => id !== nova.id);
  const acoesEmAndamento = nova.status === 'EmAndamento' ? [...outras, nova] : outras;
  return {
    ...painel,
    acoesAtrasadas,
    acoesEmAndamento,
    totais: {
      ...painel.totais,
      acoesAtrasadas: acoesAtrasadas.filter((acao) => estaEmAberto(acao) && estaAtrasada(acao))
        .length,
      acoesEmAndamento: acoesEmAndamento.length,
    },
  };
}

/** "Jurídico tem 3 decisões aguardando aprovação e 2 ações atrasadas." */
export function resumir({ equipeNome, totais }: PainelEquipe): string {
  const { decisoesPendentes, acoesAtrasadas } = totais;
  const pendencias = [
    decisoesPendentes && `${contar(decisoesPendentes, 'decisão', 'decisões')} aguardando aprovação`,
    acoesAtrasadas && contar(acoesAtrasadas, 'ação atrasada', 'ações atrasadas'),
  ].filter(Boolean);
  return pendencias.length
    ? `${equipeNome} tem ${pendencias.join(' e ')}.`
    : `${equipeNome} não tem decisão aguardando nem ação atrasada.`;
}
