import { Component, computed, input } from '@angular/core';

const MEDIDAS = {
  painel: { largura: 300, altura: 176 },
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
  `,
})
export class Ilustracao {
  readonly nome = input.required<NomeIlustracao>();
  protected readonly medida = computed(() => MEDIDAS[this.nome()]);
}
