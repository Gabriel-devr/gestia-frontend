import { booleanAttribute, Component, input, output } from '@angular/core';
import { BotaoIcone } from '../botao/botao-icone';
import type { Fonte } from './fonte';
import { Marcador } from './marcador';

/** Fonte de uma decisão, em versão compacta. Clicar abre o painel do trecho. */
@Component({
  selector: 'app-fonte-vinculada',
  imports: [BotaoIcone, Marcador],
  template: `
    <span aria-hidden="true" [appMarcador]="fonte().ordem"></span>
    <div class="conteudo">
      <p class="topo">
        <button type="button" class="titulo" (click)="abrir.emit()">
          <span class="so-leitor">Ver trecho da fonte {{ fonte().ordem }}: </span
          >{{ fonte().documentoTitulo }}
        </button>
        <span class="pagina">p. {{ fonte().pagina }}</span>
      </p>
      <p class="trecho">“{{ fonte().trecho }}”</p>
    </div>
    @if (editavel()) {
      <button
        appBotaoIcone="fechar"
        [disabled]="travada()"
        [rotulo]="'Remover fonte ' + fonte().ordem"
        (click)="remover.emit()"
      ></button>
    }
  `,
  styles: `
    :host {
      position: relative;
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px 16px;
      border-radius: var(--raio-3);
      background: var(--cor-papel);
      box-shadow: inset 0 0 0 1px var(--cor-papel-borda);
      transition: box-shadow var(--tempo-cor) ease-out;
    }

    :host(.editavel) {
      padding-right: 8px;
    }

    :host(:has(.titulo:hover)) {
      box-shadow: inset 0 0 0 1px var(--cor-borda-forte);
    }

    :host(:has(.titulo:focus-visible)) {
      outline: 2px solid var(--cor-foco);
      outline-offset: 2px;
    }

    .marcador {
      margin-top: 2px;
    }

    .conteudo {
      flex: 1;
      min-width: 0;
      overflow-wrap: break-word;
    }

    .topo {
      display: flex;
      align-items: baseline;
      gap: 8px;
    }

    .titulo {
      padding: 0;
      border: 0;
      background: none;
      color: var(--cor-tinta);
      font: var(--tipo-corpo-destaque);
      text-align: left;
      cursor: pointer;

      &:focus-visible {
        outline: none;
        box-shadow: none;
      }

      &::after {
        position: absolute;
        inset: 0;
        content: '';
      }
    }

    .pagina {
      flex: none;
      color: var(--cor-texto-secundario);
      font: var(--tipo-legenda);
    }

    /* Três linhas bastam para reconhecer o trecho; ele inteiro está a um clique. */
    .trecho {
      display: -webkit-box;
      overflow: hidden;
      margin-top: 4px;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 3;
      color: var(--cor-texto-secundario);
      font: var(--tipo-trecho);
    }

    /* Fica acima da área clicável do título. */
    [appBotaoIcone] {
      z-index: 1;
    }
  `,
  host: { '[class.editavel]': 'editavel()' },
})
export class FonteVinculada {
  readonly fonte = input.required<Fonte>();
  readonly editavel = input(false, { transform: booleanAttribute });
  /** Durante um envio: o botão de remover continua no lugar, sem funcionar. */
  readonly travada = input(false, { transform: booleanAttribute });
  readonly abrir = output<void>();
  readonly remover = output<void>();
}
