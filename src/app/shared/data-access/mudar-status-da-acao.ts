import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { api } from '@core/http/api';
import type { Acao, Id, StatusAcao } from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { finalize, type Observable } from 'rxjs';

interface Opcoes {
  /** Troca a ação na lista de quem chamou. */
  mostrar: (acao: Acao) => void;
  /** Detalhe do aviso ao concluir, quando a lista precisa explicar algo. */
  aoConcluir?: string;
}

const TITULOS: Record<StatusAcao, string> = {
  Aberta: 'Ação reaberta',
  EmAndamento: 'Ação em andamento',
  Concluida: 'Ação concluída',
  Cancelada: 'Ação cancelada',
};

/**
 * Troca do status de uma ação, igual em todas as listas: aparece na hora, volta atrás se a API
 * recusar e pode ser desfeita pelo aviso.
 */
@Injectable({ providedIn: 'root' })
export class MudarStatusDaAcao {
  private readonly http = inject(HttpClient);
  private readonly notificacao = inject(NotificacaoService);
  private readonly salvando = new Set<Id>();

  mudar(acao: Acao, status: StatusAcao, opcoes: Opcoes): void {
    this.executar(acao, status, opcoes, (salva) =>
      this.notificacao.sucesso(TITULOS[salva.status], {
        detalhe:
          (salva.status === 'Concluida' ? opcoes.aoConcluir : undefined) ?? `${salva.titulo}.`,
        acao: {
          rotulo: 'Desfazer',
          executar: () => this.executar(salva, acao.status, opcoes),
        },
      }),
    );
  }

  salvar({ equipeId, id }: Acao, status: StatusAcao): Observable<Acao> {
    return this.http.patch<Acao>(api(`/equipes/${equipeId}/acoes/${id}/status`), { status });
  }

  private executar(
    acao: Acao,
    status: StatusAcao,
    { mostrar }: Opcoes,
    aoSalvar?: (salva: Acao) => void,
  ): void {
    if (this.salvando.has(acao.id)) return;
    this.salvando.add(acao.id);
    const concluidaEm = status === 'Concluida' ? new Date().toISOString() : null;
    mostrar({ ...acao, status, concluidaEm });

    this.salvar(acao, status)
      .pipe(finalize(() => this.salvando.delete(acao.id)))
      .subscribe({
        next: (salva) => {
          mostrar(salva);
          aoSalvar?.(salva);
        },
        // O interceptor já mostrou o toast do erro.
        error: () => mostrar(acao),
      });
  }
}
