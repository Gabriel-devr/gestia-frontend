import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import type { DadosToast, ExibidorDeToast } from '@core/notificacoes/toast';
import { Toast } from './toast';

/** Parte do toast que depende do Material. Carregada sob demanda pelo `NotificacaoService`. */
@Injectable({ providedIn: 'root' })
export class ExibidorToast implements ExibidorDeToast {
  private readonly snackBar = inject(MatSnackBar);

  mostrar(dados: DadosToast): void {
    this.snackBar.openFromComponent(Toast, {
      data: dados,
      horizontalPosition: 'end',
      verticalPosition: 'bottom',
      politeness: dados.tipo === 'erro' ? 'assertive' : 'polite',
    });
  }

  fechar(): void {
    this.snackBar.dismiss();
  }
}
