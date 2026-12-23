import { Component, DestroyRef, inject } from '@angular/core';
import { MAT_SNACK_BAR_DATA, MatSnackBarRef } from '@angular/material/snack-bar';
import type { DadosToast } from '@core/notificacoes/toast';
import { BotaoIcone } from '../botao/botao-icone';
import { Icone } from '../icone/icone';

const DURACAO = 6000;
const ICONES = { sucesso: 'sucesso', erro: 'alerta', info: 'informacao' } as const;

/** Aberto só pelo `NotificacaoService`. O tempo para enquanto o mouse ou o foco está nele. */
@Component({
  selector: 'app-toast',
  imports: [BotaoIcone, Icone],
  template: `
    <app-icone [class]="dados.tipo" [nome]="icone" [tamanho]="20" />
    <div class="mensagem">
      <p class="titulo">{{ dados.titulo }}</p>
      @if (dados.detalhe) {
        <p class="detalhe">{{ dados.detalhe }}</p>
      }
      @if (dados.acao; as acao) {
        <button type="button" class="ligacao" (click)="agir()">{{ acao.rotulo }}</button>
      }
    </div>
    <button appBotaoIcone="fechar" rotulo="Fechar" (click)="ref.dismiss()"></button>
  `,
  styles: `
    :host {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px 8px 16px 16px;
      font: var(--tipo-corpo);
    }

    app-icone {
      margin-top: 1px;
    }

    .sucesso {
      color: var(--cor-sucesso);
    }

    .erro {
      color: var(--cor-erro);
    }

    .info {
      color: var(--cor-info);
    }

    .mensagem {
      flex: 1;
      min-width: 0;
      overflow-wrap: break-word;
    }

    .titulo {
      font: var(--tipo-corpo-destaque);
    }

    .detalhe {
      margin-top: 2px;
      color: var(--cor-texto-secundario);
    }

    .ligacao {
      margin-top: 8px;
    }
  `,
  host: {
    '(pointerenter)': "parar('mouse')",
    '(pointerleave)': "retomar('mouse')",
    '(focusin)': "parar('foco')",
    '(focusout)': "retomar('foco')",
  },
})
export class Toast {
  protected readonly dados = inject<DadosToast>(MAT_SNACK_BAR_DATA);
  protected readonly ref = inject<MatSnackBarRef<Toast>>(MatSnackBarRef);
  protected readonly icone = ICONES[this.dados.tipo];

  private readonly motivos = new Set<'mouse' | 'foco'>();
  private relogio?: ReturnType<typeof setTimeout>;

  constructor() {
    this.contar();
    inject(DestroyRef).onDestroy(() => clearTimeout(this.relogio));
  }

  protected agir(): void {
    this.dados.acao?.executar();
    this.ref.dismiss();
  }

  protected parar(motivo: 'mouse' | 'foco'): void {
    this.motivos.add(motivo);
    clearTimeout(this.relogio);
  }

  protected retomar(motivo: 'mouse' | 'foco'): void {
    this.motivos.delete(motivo);
    if (this.motivos.size === 0) this.contar();
  }

  private contar(): void {
    clearTimeout(this.relogio);
    if (this.dados.tipo !== 'erro') {
      this.relogio = setTimeout(() => this.ref.dismiss(), DURACAO);
    }
  }
}
