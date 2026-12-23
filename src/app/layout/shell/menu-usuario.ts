import { CdkMenu, CdkMenuItem, CdkMenuTrigger } from '@angular/cdk/menu';
import type { ConnectedPosition } from '@angular/cdk/overlay';
import { Component, input, output, signal } from '@angular/core';
import type { UsuarioAtual } from '@core/models';
import { Avatar } from '@shared/ui/avatar/avatar';
import { Icone } from '@shared/ui/icone/icone';

@Component({
  selector: 'app-menu-usuario',
  imports: [Avatar, CdkMenu, CdkMenuItem, CdkMenuTrigger, Icone],
  template: `
    <button
      type="button"
      class="gatilho"
      [cdkMenuTriggerFor]="lista"
      [cdkMenuPosition]="posicao"
      (pointerdown)="animar.set(true)"
      (keydown)="animar.set(false)"
    >
      <app-avatar [nome]="usuario().nome" />
      <span class="nome"><span class="so-leitor">Sua conta: </span>{{ usuario().nome }}</span>
      <app-icone nome="seta-baixo" [tamanho]="16" />
    </button>

    <ng-template #lista>
      <div
        class="folha"
        [class.animada]="animar()"
        animate.leave="saindo"
        cdkMenu
        aria-label="Sua conta"
      >
        <div class="conta" role="presentation">
          <p class="nome">{{ usuario().nome }}</p>
          <p class="legenda">{{ usuario().email }}</p>
          <p class="legenda">{{ usuario().organizacaoNome ?? 'Administração da plataforma' }}</p>
        </div>
        <hr />
        <button type="button" class="item" cdkMenuItem (cdkMenuItemTriggered)="sair.emit()">
          <app-icone nome="sair" [tamanho]="18" />
          Sair
        </button>
      </div>
    </ng-template>
  `,
  styles: `
    @use 'app/layout/shell/menu-suspenso' as m;

    .gatilho {
      @include m.gatilho;
      gap: 10px;
      max-width: 320px;
      padding: 0 10px 0 8px;
    }

    .folha {
      @include m.folha;
      width: 280px;
    }

    .item {
      @include m.item;
      height: 40px;
    }

    .conta {
      display: grid;
      gap: 2px;
      padding: 8px 12px;
      overflow-wrap: anywhere;
    }

    .nome {
      font: var(--tipo-corpo-destaque);
    }

    .gatilho .nome {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .legenda {
      color: var(--cor-texto-secundario);
      font: var(--tipo-legenda);
    }
  `,
})
export class MenuUsuario {
  readonly usuario = input.required<UsuarioAtual>();
  readonly sair = output<void>();

  protected readonly animar = signal(false);
  protected readonly posicao: ConnectedPosition[] = [
    { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 8 },
  ];
}
