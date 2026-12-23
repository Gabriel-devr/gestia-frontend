import { HttpErrorResponse } from '@angular/common/http';
import type { ProblemDetails } from '@core/models';

function ehProblema(corpo: unknown): corpo is ProblemDetails {
  return typeof corpo === 'object' && corpo !== null && 'title' in corpo;
}

/** Lê qualquer falha de requisição como `ProblemDetails`, sempre com um texto que dá para exibir. */
export function lerProblema(erro: unknown): ProblemDetails {
  if (erro instanceof HttpErrorResponse) {
    if (ehProblema(erro.error)) return { ...erro.error, status: erro.status };
    if (erro.status === 0) {
      return {
        status: 0,
        title: 'Sem conexão com o servidor',
        detail: 'Não foi possível falar com o servidor. Verifique sua internet e tente de novo.',
      };
    }
    return {
      status: erro.status,
      title: 'Erro inesperado',
      detail: 'Algo deu errado. Tente de novo em instantes.',
    };
  }
  return { status: 0, title: 'Erro inesperado', detail: 'Algo deu errado. Tente de novo.' };
}

export function mensagemDoErro(erro: unknown): string {
  const problema = lerProblema(erro);
  return problema.detail ?? problema.title;
}
