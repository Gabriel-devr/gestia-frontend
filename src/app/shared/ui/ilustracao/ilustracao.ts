import { Component, computed, input } from '@angular/core';

const MEDIDAS = {
  painel: { largura: 300, altura: 176 },
  'conta-criada': { largura: 420, altura: 300 },
  'acervo-vazio': { largura: 240, altura: 280 },
  'sem-acoes': { largura: 240, altura: 280 },
  falha: { largura: 240, altura: 280 },
  'sem-permissao': { largura: 240, altura: 280 },
  'nao-encontrei': { largura: 176, altura: 168 },
} as const;

export type NomeIlustracao = keyof typeof MEDIDAS;

/** Desenhos exportados do Penpot, com as cores vindas dos tokens. Sempre decorativos. */
@Component({
  selector: 'app-ilustracao',
  templateUrl: './ilustracao.html',
  styles: `
    :host,
    svg {
      display: block;
      flex: none;
    }

    text {
      dominant-baseline: text-after-edge;
    }
  `,
})
export class Ilustracao {
  readonly nome = input.required<NomeIlustracao>();
  /** Só para `conta-criada`: o nome no letreiro do prédio, cortado no que cabe. */
  readonly empresa = input('');
  protected readonly letreiro = computed(() => {
    const nome = this.empresa();
    return nome.length > 24 ? `${nome.slice(0, 23).trimEnd()}…` : nome;
  });
  protected readonly medida = computed(() => MEDIDAS[this.nome()]);
}
