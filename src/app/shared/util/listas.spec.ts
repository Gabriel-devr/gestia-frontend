import { signal } from '@angular/core';
import { paginar } from './paginar';
import { saudar } from './saudacao';
import { contar, encontra } from './texto';

describe('busca e paginação no cliente', () => {
  it('encontra sem acento, sem maiúscula e em qualquer um dos textos', () => {
    expect(encontra('fabio', 'Fábio Moura')).toBe(true);
    expect(encontra(' MOURA ', 'Fábio Moura')).toBe(true);
    expect(encontra('aurora', 'Fábio Moura', 'fabio@aurora.com.br')).toBe(true);
    expect(encontra('zzz', 'Fábio Moura')).toBe(false);
    expect(encontra('  ', 'Fábio Moura')).toBe(true);
  });

  it('volta à primeira página ao filtrar e recua quando a lista encolhe', () => {
    const itens = signal(Array.from({ length: 17 }, (_, i) => i));
    const filtro = signal('');
    const { pagina, visiveis } = paginar(itens, filtro);

    pagina.set(3);
    expect(visiveis()).toEqual([16]);

    itens.update((atuais) => atuais.slice(0, 16));
    expect(pagina()).toBe(2);
    expect(visiveis()).toHaveLength(8);

    filtro.set('a');
    expect(pagina()).toBe(1);
  });

  it('concorda o número e cumprimenta conforme a hora', () => {
    expect(contar(1, 'usuário', 'usuários')).toBe('1 usuário');
    expect(contar(0, 'usuário', 'usuários')).toBe('0 usuários');
    expect(saudar('Helena Prado', 9)).toBe('Bom dia, Helena');
    expect(saudar('Helena Prado', 12)).toBe('Boa tarde, Helena');
    expect(saudar('Helena Prado', 2)).toBe('Boa noite, Helena');
  });
});
