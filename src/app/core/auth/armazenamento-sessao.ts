import { Injectable } from '@angular/core';
import type { Id } from '@core/models';

const CHAVE_TOKEN = 'gestia.token';
const chaveEquipe = (usuarioId: Id) => `gestia.equipe.${usuarioId}`;

/** Guarda no navegador o que precisa sobreviver a um recarregamento da página. */
@Injectable({ providedIn: 'root' })
export class ArmazenamentoSessao {
  lerToken(): string | null {
    return localStorage.getItem(CHAVE_TOKEN);
  }

  gravarToken(token: string): void {
    localStorage.setItem(CHAVE_TOKEN, token);
  }

  apagarToken(): void {
    localStorage.removeItem(CHAVE_TOKEN);
  }

  /** A última equipe é lembrada por pessoa e continua guardada depois do logout. */
  lerEquipe(usuarioId: Id): Id | null {
    return localStorage.getItem(chaveEquipe(usuarioId));
  }

  gravarEquipe(usuarioId: Id, equipeId: Id): void {
    localStorage.setItem(chaveEquipe(usuarioId), equipeId);
  }
}
