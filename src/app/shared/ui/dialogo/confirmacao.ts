import { Component, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import type { Observable } from 'rxjs';
import { Alerta } from '../alerta/alerta';
import { Botao } from '../botao/botao';
import { Dialogo } from './dialogo';

export interface DadosConfirmacao {
  /** A pergunta: "Suspender a Aurora Engenharia?". */
  titulo: string;
  /** A consequência, antes do botão. */
  detalhe: string;
  /** Efeito que a pessoa pode não esperar, como deixar a equipe sem diretor. */
  aviso?: { titulo: string; texto: string };
  /** Repete o verbo da pergunta: "Suspender empresa". */
  confirmar: string;
  /** Vermelho por padrão. Use `false` no que é reversível e inofensivo, como reativar. */
  perigo?: boolean;
  /**
   * O que fazer ao confirmar. O diálogo mostra o andamento e só fecha se der certo; numa falha,
   * continua aberto para tentar de novo.
   */
  executar?: () => Observable<unknown>;
  /** "Suspendendo…" */
  andamento?: string;
}

@Component({
  selector: 'app-confirmacao',
  imports: [Alerta, Botao, Dialogo],
  template: `
    <app-dialogo [titulo]="dados.titulo" [detalhe]="dados.detalhe" [ocupado]="executando()">
      @if (dados.aviso; as aviso) {
        <app-alerta tipo="aviso" [titulo]="aviso.titulo">{{ aviso.texto }}</app-alerta>
      }
      <ng-container acoes>
        <button
          appBotao
          variante="texto"
          type="button"
          class="cancelar"
          [bloqueado]="executando()"
          (click)="ref.close(false)"
        >
          Cancelar
        </button>
        <button
          appBotao
          type="button"
          [variante]="dados.perigo === false ? 'primario' : 'perigo'"
          [carregando]="executando()"
          [rotuloCarregando]="dados.andamento ?? 'Aguarde…'"
          (click)="confirmar()"
        >
          {{ dados.confirmar }}
        </button>
      </ng-container>
    </app-dialogo>
  `,
})
export class Confirmacao {
  protected readonly dados = inject<DadosConfirmacao>(MAT_DIALOG_DATA);
  protected readonly ref = inject<MatDialogRef<Confirmacao, boolean>>(MatDialogRef);
  protected readonly executando = signal(false);

  protected confirmar(): void {
    const { executar } = this.dados;
    if (!executar) {
      this.ref.close(true);
      return;
    }
    this.executando.set(true);
    executar().subscribe({
      // O interceptor já mostrou o toast do erro.
      error: () => this.executando.set(false),
      complete: () => this.ref.close(true),
    });
  }
}
