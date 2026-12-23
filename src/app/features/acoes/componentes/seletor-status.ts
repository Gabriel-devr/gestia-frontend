import { Component, computed, input, output } from '@angular/core';
import { MatMenuModule } from '@angular/material/menu';
import type { Acao, StatusAcao } from '@core/models';
import { ChipStatus, rotuloDoStatus } from '@shared/ui/chip/chip-status';
import { Icone } from '@shared/ui/icone/icone';

/** Status da ação que abre o menu para trocá-lo. */
@Component({
  selector: 'app-seletor-status',
  imports: [ChipStatus, Icone, MatMenuModule],
  template: `
    <button type="button" class="gatilho" [matMenuTriggerFor]="menu" [attr.aria-label]="rotulo()">
      <app-chip-status [status]="acao().status" />
      <app-icone nome="seta-baixo" [tamanho]="16" />
    </button>
    <mat-menu #menu="matMenu" class="menu-status-acao">
      @for (opcao of opcoes; track opcao) {
        <button
          mat-menu-item
          class="opcao"
          role="menuitemradio"
          [attr.aria-checked]="opcao === acao().status"
          (click)="escolher(opcao)"
        >
          <span class="linha">
            <app-chip-status [status]="opcao" />
            @if (opcao === acao().status) {
              <app-icone nome="visto" [tamanho]="16" />
            }
          </span>
        </button>
      }
    </mat-menu>
  `,
  styles: `
    .gatilho {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 40px;
      padding: 0 7px;
      border: 1px solid var(--cor-borda);
      border-radius: var(--raio-2);
      background: var(--cor-superficie);
      color: var(--cor-tinta);
      cursor: pointer;
      transition:
        background-color var(--tempo-cor) ease-out,
        border-color var(--tempo-cor) ease-out;

      &:hover {
        border-color: var(--cor-borda-forte);
      }

      &[aria-expanded='true'] {
        background: var(--cor-rebaixada);
      }
    }

    .opcao.mat-mdc-menu-item {
      padding: 0 12px 0 8px;
    }

    .linha {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 196px;
    }
  `,
})
export class SeletorStatus {
  readonly acao = input.required<Pick<Acao, 'titulo' | 'status'>>();
  readonly mudar = output<StatusAcao>();

  /** Cancelar não é de quem executa a ação. */
  protected readonly opcoes: readonly StatusAcao[] = ['Aberta', 'EmAndamento', 'Concluida'];
  protected readonly rotulo = computed(
    () => `Status: ${rotuloDoStatus(this.acao().status)}. Mudar o status de ${this.acao().titulo}`,
  );

  protected escolher(status: StatusAcao): void {
    if (status !== this.acao().status) this.mudar.emit(status);
  }
}
