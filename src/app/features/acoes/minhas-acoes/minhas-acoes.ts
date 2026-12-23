import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import type { Acao, StatusAcao } from '@core/models';
import { LinhaAcao } from '@shared/acoes/linha-acao';
import { MudarStatusDaAcao } from '@shared/data-access/mudar-status-da-acao';
import { estaEmAberto, type GrupoDePrazo, grupoDoPrazo } from '@shared/acoes/prazo';
import { SeletorStatus } from '@shared/acoes/seletor-status';
import { Botao } from '@shared/ui/botao/botao';
import { CabecalhoPagina } from '@shared/ui/cabecalho/cabecalho-pagina';
import { EstadoErro } from '@shared/ui/estados/estado-erro';
import { EstadoVazio } from '@shared/ui/estados/estado-vazio';
import { map } from 'rxjs';
import { AcoesService } from '../data-access/acoes.service';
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
  private readonly status = inject(MudarStatusDaAcao);

  /** Só traz o que está em aberto. O que for concluído aqui fica na lista até a pessoa sair. */
  protected readonly acoes = rxResource({
    stream: () => this.service.listarMinhas().pipe(map((acoes) => acoes.filter(estaEmAberto))),
  });
  private readonly lista = computed(() => (this.acoes.hasValue() ? this.acoes.value() : []));

  protected readonly grupos = computed(() =>
    GRUPOS.map(({ id, titulo }) => {
      const acoes = this.lista().filter((acao) => grupoDoPrazo(acao.prazo) === id);
      return { id, titulo, acoes, emAberto: acoes.filter(estaEmAberto).length };
    }).filter(({ acoes }) => acoes.length > 0),
  );

  protected mudarStatus(acao: Acao, status: StatusAcao): void {
    this.status.mudar(acao, status, {
      mostrar: (nova) =>
        this.acoes.update((acoes) => acoes?.map((atual) => (atual.id === nova.id ? nova : atual))),
      aoConcluir: 'Ela sai da lista quando você sair desta página.',
    });
  }
}
