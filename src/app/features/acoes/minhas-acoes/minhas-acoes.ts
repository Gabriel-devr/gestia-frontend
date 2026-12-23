import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import type { Acao, Id, StatusAcao } from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { Botao } from '@shared/ui/botao/botao';
import { CabecalhoPagina } from '@shared/ui/cabecalho/cabecalho-pagina';
import { EstadoErro } from '@shared/ui/estados/estado-erro';
import { EstadoVazio } from '@shared/ui/estados/estado-vazio';
import { finalize, map } from 'rxjs';
import { LinhaAcao } from '../componentes/linha-acao';
import { SeletorStatus } from '../componentes/seletor-status';
import { AcoesService } from '../data-access/acoes.service';
import { estaEmAberto, type GrupoDePrazo, grupoDoPrazo } from '../prazo';
import { AcoesCarregando } from './acoes-carregando';

const GRUPOS: readonly { id: GrupoDePrazo; titulo: string }[] = [
  { id: 'atrasadas', titulo: 'Atrasadas' },
  { id: 'semana', titulo: 'Esta semana' },
  { id: 'depois', titulo: 'Depois' },
];

/** O que está no nome da pessoa, em todas as equipes dela, agrupado pelo prazo. */
@Component({
  selector: 'app-minhas-acoes',
  imports: [
    AcoesCarregando,
    Botao,
    CabecalhoPagina,
    EstadoErro,
    EstadoVazio,
    LinhaAcao,
    SeletorStatus,
  ],
  templateUrl: './minhas-acoes.html',
  styleUrl: './minhas-acoes.scss',
})
export class MinhasAcoes {
  private readonly service = inject(AcoesService);
  private readonly notificacao = inject(NotificacaoService);

  /** Só traz o que está em aberto. O que for concluído aqui fica na lista até a pessoa sair. */
  protected readonly acoes = rxResource({
    stream: () => this.service.listarMinhas().pipe(map((acoes) => acoes.filter(estaEmAberto))),
  });
  private readonly lista = computed(() => (this.acoes.hasValue() ? this.acoes.value() : []));
  private readonly salvando = new Set<Id>();

  protected readonly grupos = computed(() =>
    GRUPOS.map(({ id, titulo }) => {
      const acoes = this.lista().filter((acao) => grupoDoPrazo(acao.prazo) === id);
      return { id, titulo, acoes, emAberto: acoes.filter(estaEmAberto).length };
    }).filter(({ acoes }) => acoes.length > 0),
  );

  /** Mostra a mudança na hora e a desfaz se a API recusar. */
  protected mudarStatus(acao: Acao, status: StatusAcao, avisar = true): void {
    if (this.salvando.has(acao.id)) return;
    this.salvando.add(acao.id);
    const concluidaEm = status === 'Concluida' ? new Date().toISOString() : null;
    this.trocar({ ...acao, status, concluidaEm });

    this.service
      .alterarStatus(acao.equipeId, acao.id, status)
      .pipe(finalize(() => this.salvando.delete(acao.id)))
      .subscribe({
        next: (salva) => {
          this.trocar(salva);
          if (avisar) this.avisar(salva, acao.status);
        },
        // O interceptor já mostrou o toast do erro.
        error: () => this.trocar(acao),
      });
  }

  private trocar(nova: Acao): void {
    this.acoes.update((acoes) => acoes?.map((acao) => (acao.id === nova.id ? nova : acao)));
  }

  private avisar(acao: Acao, anterior: StatusAcao): void {
    const titulos: Partial<Record<StatusAcao, string>> = {
      Aberta: 'Ação reaberta',
      EmAndamento: 'Ação em andamento',
      Concluida: 'Ação concluída',
    };
    this.notificacao.sucesso(titulos[acao.status] ?? 'Status alterado', {
      detalhe:
        acao.status === 'Concluida'
          ? 'Ela sai da lista quando você sair desta página.'
          : `${acao.titulo}.`,
      acao: { rotulo: 'Desfazer', executar: () => this.mudarStatus(acao, anterior, false) },
    });
  }
}
