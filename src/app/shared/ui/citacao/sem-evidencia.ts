import { Component, input } from '@angular/core';
import { Ilustracao } from '../ilustracao/ilustracao';

/** O assistente não achou base nos documentos. Diz onde procurou e sugere o próximo passo. */
@Component({
  selector: 'app-sem-evidencia',
  imports: [Ilustracao],
  template: `
    <div class="ilustracao"><app-ilustracao nome="nao-encontrei" /></div>
    <div class="texto">
      <div>
        <h3>Não encontrei isso nos documentos</h3>
        <p>{{ descricao() }}</p>
      </div>
      <div class="sugestao">
        <h4>O que você pode fazer</h4>
        <p>{{ sugestao() }}</p>
      </div>
      <ng-content />
    </div>
  `,
  styles: `
    :host {
      display: flex;
      align-items: flex-start;
      gap: 24px;
      padding: 23px;
      border: 1px solid var(--cor-borda);
      border-radius: var(--raio-3);
      background: var(--cor-superficie);
    }

    /* A moldura já estava na tela com o esqueleto; só o conteúdo surge. */
    :host > * {
      animation: surgir 200ms ease-out;
    }

    .ilustracao {
      flex: none;
      overflow: hidden;
      border-radius: var(--raio-bloco);
      background: var(--cor-lilas-claro);
    }

    .texto {
      display: flex;
      flex: 1;
      flex-direction: column;
      align-items: flex-start;
      gap: 16px;
      max-width: 560px;
    }

    p {
      color: var(--cor-texto-secundario);
    }

    h3 + p {
      margin-top: 6px;
    }

    h4 {
      font: var(--tipo-corpo-destaque);
    }

    h4 + p {
      margin-top: 4px;
    }
  `,
  host: { role: 'status' },
})
export class SemEvidencia {
  /** Onde procurou e o que não achou. */
  readonly descricao = input.required<string>();
  readonly sugestao = input(
    'Tente outras palavras ou peça ao diretor para enviar o documento que falta.',
  );
}
