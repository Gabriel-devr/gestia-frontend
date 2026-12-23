import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Id, StatusDecisao } from '@core/models';
import { ChipStatus } from '@shared/ui/chip/chip-status';

export interface ResumoDeDecisao {
  id: Id;
  equipeId: Id;
  titulo: string;
  status: StatusDecisao;
  /** "Proposta em 14/12/2026 · 2 fontes" */
  resumo: string;
  comentario: string | null;
  /** Quem escreveu o comentário. */
  autor?: string;
}

/** Decisão numa lista, com o comentário de quem avaliou. A linha inteira leva ao detalhe. */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector -- mantém o <li> da lista
  selector: 'li[appLinhaDecisao]',
  imports: [ChipStatus, RouterLink],
  template: `
    <div class="texto">
      <h2>
        <a [routerLink]="['/equipes', decisao().equipeId, 'decisoes', decisao().id]">
          {{ decisao().titulo }}
        </a>
      </h2>
      <p class="resumo">{{ decisao().resumo }}</p>
      @if (decisao().comentario) {
        <p class="autor">{{ decisao().autor }}</p>
        <p class="comentario">{{ decisao().comentario }}</p>
      }
    </div>
    <app-chip-status [status]="decisao().status" />
  `,
  styles: `
    :host {
      position: relative;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 32px;
      padding: 20px 24px;
      background: var(--cor-superficie);
      transition: background-color var(--tempo-cor) ease-out;
    }

    :host(:hover) {
      background: var(--cor-fundo);
    }

    :host(:has(a:focus-visible)) {
      outline: 2px solid var(--cor-foco);
      outline-offset: -3px;
    }

    .texto {
      min-width: 0;
      max-width: 820px;
      overflow-wrap: break-word;
    }

    h2 {
      font: var(--tipo-titulo-4);

      > a {
        color: inherit;
        text-decoration: none;

        /* A linha inteira leva ao detalhe. */
        &::after {
          position: absolute;
          inset: 0;
          content: '';
        }

        &:focus-visible {
          outline: none;
          box-shadow: none;
        }
      }
    }

    .resumo {
      margin-top: 4px;
      color: var(--cor-texto-secundario);
      font: var(--tipo-legenda);
    }

    .autor {
      margin-top: 12px;
      font: var(--tipo-rotulo);
    }

    .comentario {
      max-width: 720px;
      margin-top: 2px;
      color: var(--cor-texto-secundario);
    }
  `,
})
export class LinhaDecisao {
  readonly decisao = input.required<ResumoDeDecisao>({ alias: 'appLinhaDecisao' });
}
