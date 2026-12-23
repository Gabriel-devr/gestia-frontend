import { CdkMenu, CdkMenuItemRadio, CdkMenuTrigger } from '@angular/cdk/menu';
import type { ConnectedPosition } from '@angular/cdk/overlay';
import { Component, input, output, signal } from '@angular/core';
import type { EquipeDaSessao } from '@core/auth/auth.service';
import { ChipStatus } from '@shared/ui/chip/chip-status';
import { Icone } from '@shared/ui/icone/icone';

/** Equipe em que a pessoa está, com o papel dela ali. O Admin vê todas, sem ser membro. */
@Component({
  selector: 'app-seletor-equipe',
  imports: [CdkMenu, CdkMenuItemRadio, CdkMenuTrigger, ChipStatus, Icone],
  template: `
    <button
      type="button"
      class="gatilho"
      [cdkMenuTriggerFor]="lista"
      [cdkMenuPosition]="posicao"
      (pointerdown)="animar.set(true)"
      (keydown)="animar.set(false)"
    >
      <span class="equipe">
        <span class="legenda">Equipe</span>
        <span class="nome">{{ atual().nome }}</span>
      </span>
      <app-chip-status [status]="atual().papel ?? 'Admin'" />
      <app-icone nome="seta-baixo" [tamanho]="16" />
    </button>

    <ng-template #lista>
      <div
        class="folha"
        [class.animada]="animar()"
        animate.leave="saindo"
        cdkMenu
        aria-label="Suas equipes"
      >
        <p class="titulo" aria-hidden="true">
          {{ ehAdmin() ? 'Equipes da empresa' : 'Suas equipes' }}
        </p>
        @for (equipe of equipes(); track equipe.equipeId) {
          <button
            type="button"
            class="item"
            cdkMenuItemRadio
            [cdkMenuItemChecked]="equipe.equipeId === atual().equipeId"
            [cdkMenuitemTypeaheadLabel]="equipe.nome"
            (cdkMenuItemTriggered)="escolher.emit(equipe)"
          >
            <span class="equipe">
              <span class="nome">{{ equipe.nome }}</span>
              <span class="legenda">
                {{ equipe.totalMembros }} {{ equipe.totalMembros === 1 ? 'membro' : 'membros' }}
              </span>
            </span>
            <app-chip-status [status]="equipe.papel ?? 'Admin'" />
            <span class="marca">
              @if (equipe.equipeId === atual().equipeId) {
                <app-icone nome="visto" [tamanho]="16" />
              }
            </span>
          </button>
        }
        @if (!ehAdmin()) {
          <hr />
          <p class="nota legenda">O menu muda conforme o seu papel na equipe.</p>
        }
      </div>
    </ng-template>
  `,
  styles: `
    @use 'app/layout/shell/menu-suspenso' as m;

    .gatilho {
      @include m.gatilho;
      gap: 12px;
      max-width: 420px;
      padding: 0 12px;
      box-shadow: inset 0 0 0 1px var(--cor-borda-forte);
    }

    .folha {
      @include m.folha;
      width: 344px;
    }

    .item {
      @include m.item;
      height: 56px;

      &[aria-checked='true'] {
        background: var(--cor-azul-suave);

        .nome,
        .marca {
          color: var(--cor-azul);
        }
      }
    }

    .equipe {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-width: 0;
    }

    .nome {
      overflow: hidden;
      font: var(--tipo-corpo-destaque);
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .legenda {
      color: var(--cor-texto-secundario);
      font: var(--tipo-legenda);
    }

    .marca {
      width: 16px;
      height: 16px;
    }

    .titulo {
      padding: 8px 12px 4px;
      color: var(--cor-texto-secundario);
      font: var(--tipo-rotulo);
    }

    .nota {
      padding: 6px 12px;
    }
  `,
})
export class SeletorEquipe {
  readonly equipes = input.required<readonly EquipeDaSessao[]>();
  readonly atual = input.required<EquipeDaSessao>();
  readonly ehAdmin = input(false);
  readonly escolher = output<EquipeDaSessao>();

  /** Pelo teclado, a lista abre sem animação. */
  protected readonly animar = signal(false);
  protected readonly posicao: ConnectedPosition[] = [
    { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 8 },
  ];
}
