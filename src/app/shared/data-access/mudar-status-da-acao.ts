import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthService } from '@core/auth/auth.service';
import { api } from '@core/http/api';
import type { Acao, Id, StatusAcao } from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import type { Observable } from 'rxjs';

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

interface Pedido {
  acao: Acao;
  status: StatusAcao;
  mostrar: (acao: Acao) => void;
  aoSalvar?: (salva: Acao) => void;
}

/** O que está em curso para uma ação. */
interface EmCurso {
  /** A última versão que a API confirmou. */
  confirmada: Acao;
  /** Escolha feita durante o salvamento. Só a última importa. */
  proximo?: Pedido;
}

/**
 * Troca do status de uma ação, igual em todas as listas: aparece na hora, volta atrás se a API
 * recusar e pode ser desfeita pelo aviso. Quem muda de ideia durante o salvamento não espera: a
 * última escolha aparece na hora e é enviada em seguida.
 */
@Injectable({ providedIn: 'root' })
export class MudarStatusDaAcao {
  private readonly http = inject(HttpClient);
  private readonly notificacao = inject(NotificacaoService);
  private readonly emCurso = new Map<Id, EmCurso>();

  constructor() {
    // As respostas da sessão que acabou são descartadas e não limpariam o que ficou em curso.
    inject(AuthService).encerrada.subscribe(() => this.emCurso.clear());
  }

  mudar(acao: Acao, status: StatusAcao, opcoes: Opcoes): void {
    const aoSalvar = (salva: Acao) =>
      this.notificacao.sucesso(TITULOS[salva.status], {
        detalhe:
          (salva.status === 'Concluida' ? opcoes.aoConcluir : undefined) ?? `${salva.titulo}.`,
        acao: {
          rotulo: 'Desfazer',
          executar: () => this.pedir({ acao: salva, status: acao.status, mostrar: opcoes.mostrar }),
        },
      });
    this.pedir({ acao, status, mostrar: opcoes.mostrar, aoSalvar });
  }

  salvar({ equipeId, id }: Acao, status: StatusAcao): Observable<Acao> {
    return this.http.patch<Acao>(api(`/equipes/${equipeId}/acoes/${id}/status`), { status });
  }

  private pedir(pedido: Pedido): void {
    const { acao, status, mostrar } = pedido;
    const concluidaEm = status === 'Concluida' ? new Date().toISOString() : null;
    mostrar({ ...acao, status, concluidaEm });

    const emCurso = this.emCurso.get(acao.id);
    if (emCurso) emCurso.proximo = pedido;
    else this.enviar(pedido, acao);
  }

  private enviar(pedido: Pedido, confirmada: Acao): void {
    const emCurso: EmCurso = { confirmada };
    this.emCurso.set(confirmada.id, emCurso);
    this.salvar(pedido.acao, pedido.status).subscribe({
      next: (salva) => {
        emCurso.confirmada = salva;
        this.seguir(pedido, emCurso, true);
      },
      // O interceptor já mostrou o toast do erro.
      error: () => this.seguir(pedido, emCurso, false),
    });
  }

  private seguir(pedido: Pedido, { confirmada, proximo }: EmCurso, salvou: boolean): void {
    if (proximo && proximo.status !== confirmada.status) {
      this.enviar(proximo, confirmada);
      return;
    }
    this.emCurso.delete(confirmada.id);
    (proximo ?? pedido).mostrar(confirmada);
    if (salvou) pedido.aoSalvar?.(confirmada);
  }
}
