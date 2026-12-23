import { lerMarkdown } from './markdown';

const texto = (valor: string, forte = false) => ({ tipo: 'texto', texto: valor, forte });

describe('lerMarkdown', () => {
  it('separa seções, parágrafos e citações', () => {
    expect(lerMarkdown('## Decisões\n\nTrês foram\naprovadas. [1]\n\nOutro. [9]', [1])).toEqual([
      {
        titulo: 'Decisões',
        blocos: [
          {
            tipo: 'paragrafo',
            trechos: [texto('Três foram aprovadas.'), { tipo: 'citacao', ordem: 1 }],
          },
          { tipo: 'paragrafo', trechos: [texto('Outro. [9]')] },
        ],
      },
    ]);
  });

  it('lê listas e negrito', () => {
    const [secao] = lerMarkdown('- Um **forte**\n- Dois\n\n1. Primeiro', []);
    expect(secao!.titulo).toBeNull();
    expect(secao!.blocos).toEqual([
      {
        tipo: 'lista',
        numerada: false,
        itens: [[texto('Um '), texto('forte', true)], [texto('Dois')]],
      },
      { tipo: 'lista', numerada: true, itens: [[texto('Primeiro')]] },
    ]);
  });

  it('não interpreta HTML', () => {
    const html = '<img src=x onerror="alert(1)">';
    expect(lerMarkdown(html, [])[0]!.blocos).toEqual([
      { tipo: 'paragrafo', trechos: [texto(html)] },
    ]);
  });
});
