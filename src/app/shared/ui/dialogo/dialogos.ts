import type { ComponentType } from '@angular/cdk/portal';
import { inject, Injectable } from '@angular/core';
import { MatDialog, type MatDialogConfig, type MatDialogRef } from '@angular/material/dialog';
import { NavigationStart, Router } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { filter, map, merge, type Observable } from 'rxjs';
import { Confirmacao, type DadosConfirmacao } from './confirmacao';

const PADRAO = {
  autoFocus: 'first-tabbable',
  restoreFocus: true,
  enterAnimationDuration: 200,
  exitAnimationDuration: 140,
  // A 120 px do topo, e mais perto em janelas baixas. Se não couber, o diálogo rola.
  position: { top: 'min(120px, 13.4vh)' },
  maxHeight: 'calc(100vh - min(120px, 13.4vh) - 24px)',
} satisfies MatDialogConfig;

/** Abre diálogos com as medidas e os tempos do design. O componente usa `<app-dialogo>`. */
@Injectable({ providedIn: 'root' })
export class Dialogos {
  private readonly dialog = inject(MatDialog);

  constructor() {
    // Um diálogo não pode ficar sobre a tela de login nem sobre a de sem permissão, para onde um
    // 401 ou um 403 leva. Ouvir daqui deixa o Material fora do pacote inicial.
    const recusa = inject(Router).events.pipe(
      filter((e) => e instanceof NavigationStart && e.url.startsWith('/sem-permissao')),
    );
    merge(inject(AuthService).encerrada, recusa).subscribe(() => this.dialog.closeAll());
  }

  /** Formulário em diálogo, de 560 px. */
  abrir<C, R = unknown, D = unknown>(
    componente: ComponentType<C>,
    dados?: D,
    config: MatDialogConfig<D> = {},
  ): MatDialogRef<C, R> {
    return this.dialog.open<C, D, R>(componente, {
      ...PADRAO,
      width: '560px',
      data: dados,
      ...config,
    });
  }

  /** Confirmação de 480 px, com o foco em Cancelar. Emite `true` só se a pessoa confirmou. */
  confirmar(dados: DadosConfirmacao): Observable<boolean> {
    return this.dialog
      .open<Confirmacao, DadosConfirmacao, boolean>(Confirmacao, {
        ...PADRAO,
        width: '480px',
        role: 'alertdialog',
        autoFocus: '.cancelar',
        data: dados,
      })
      .afterClosed()
      .pipe(map((resposta) => resposta === true));
  }
}
