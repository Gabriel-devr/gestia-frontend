import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { COMPONENTE_TOAST, type DadosToast, type OpcoesToast } from './toast';

/** Ponto único dos toasts. Sucesso e info somem sozinhos; erro fica até a pessoa fechar. */
@Injectable({ providedIn: 'root' })
export class NotificacaoService {
  private readonly snackBar = inject(MatSnackBar);
  private readonly componente = inject(COMPONENTE_TOAST);

  sucesso(titulo: string, opcoes?: OpcoesToast): void {
    this.mostrar({ tipo: 'sucesso', titulo, ...opcoes });
  }

  info(titulo: string, opcoes?: OpcoesToast): void {
    this.mostrar({ tipo: 'info', titulo, ...opcoes });
  }

  erro(titulo: string, opcoes?: OpcoesToast): void {
    this.mostrar({ tipo: 'erro', titulo, ...opcoes });
  }

  private mostrar(dados: DadosToast): void {
    this.snackBar.openFromComponent(this.componente, {
      data: dados,
      horizontalPosition: 'end',
      verticalPosition: 'bottom',
      politeness: dados.tipo === 'erro' ? 'assertive' : 'polite',
    });
  }
}
