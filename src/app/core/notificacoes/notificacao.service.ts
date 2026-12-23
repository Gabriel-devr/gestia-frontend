import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

/** Ponto único dos toasts, para que o visual mude num só lugar. */
@Injectable({ providedIn: 'root' })
export class NotificacaoService {
  private readonly snackBar = inject(MatSnackBar);

  sucesso(mensagem: string): void {
    this.snackBar.open(mensagem, 'Fechar', {
      duration: 4000,
      politeness: 'polite',
      panelClass: 'toast-sucesso',
    });
  }

  erro(mensagem: string): void {
    this.snackBar.open(mensagem, 'Fechar', {
      duration: 8000,
      politeness: 'assertive',
      panelClass: 'toast-erro',
    });
  }
}
