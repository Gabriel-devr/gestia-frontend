import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Celula } from './celula';
import { Paginacao } from './paginacao';
import { type Coluna, type Ordem, Tabela } from './tabela';

@Component({
  imports: [Celula, Paginacao, Tabela],
  template: `
    <app-tabela
      rotulo="Documentos"
      clicavel
      [colunas]="colunas"
      [linhas]="linhas()"
      [carregando]="carregando()"
      [(ordem)]="ordem"
      (abrir)="abertas.push($event)"
    >
      <ng-template appCelula="titulo" [appCelulaDe]="linhas()" let-linha>{{ linha }}</ng-template>
      <ng-template appCelula="acoes"><button type="button">Mais</button></ng-template>
      <p vazio>Nada por aqui</p>
    </app-tabela>
  `,
})
class Anfitriao {
  readonly colunas: Coluna[] = [
    { id: 'titulo', titulo: 'Título', ordenavel: true },
    { id: 'acoes', titulo: 'Ações', tituloOculto: true },
  ];
  readonly linhas = signal(['Norma', 'Ata']);
  readonly carregando = signal(false);
  readonly ordem = signal<Ordem | null>(null);
  readonly abertas: string[] = [];
}

describe('Tabela', () => {
  async function criar() {
    const fixture = TestBed.createComponent(Anfitriao);
    await fixture.whenStable();
    return {
      fixture,
      anfitriao: fixture.componentInstance,
      raiz: fixture.nativeElement as HTMLElement,
    };
  }

  it('alterna a ordem e avisa o leitor de tela', async () => {
    const { fixture, anfitriao, raiz } = await criar();
    const th = raiz.querySelector('th')!;
    expect(th.getAttribute('aria-sort')).toBe('none');
    th.querySelector('button')!.click();
    await fixture.whenStable();
    expect(th.getAttribute('aria-sort')).toBe('ascending');
    th.querySelector('button')!.click();
    await fixture.whenStable();
    expect(anfitriao.ordem()).toEqual({ coluna: 'titulo', direcao: 'desc' });
  });

  it('a linha abre no clique e no Enter, mas o botão dentro dela não', async () => {
    const { anfitriao, raiz } = await criar();
    const linha = raiz.querySelector<HTMLElement>('.linha')!;
    linha.querySelector('button')!.click();
    linha
      .querySelector('button')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(anfitriao.abertas).toEqual([]);
    linha.querySelector('td')!.click();
    linha.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(anfitriao.abertas).toEqual(['Norma', 'Norma']);
  });

  it('mostra o vazio só quando terminou de carregar', async () => {
    const { fixture, anfitriao, raiz } = await criar();
    anfitriao.linhas.set([]);
    anfitriao.carregando.set(true);
    await fixture.whenStable();
    expect(raiz.textContent).not.toContain('Nada por aqui');
    expect(raiz.querySelectorAll('.fantasma')).toHaveLength(5);
    anfitriao.carregando.set(false);
    await fixture.whenStable();
    expect(raiz.textContent).toContain('Nada por aqui');
  });
});

describe('Paginacao', () => {
  async function criar(total: number, pagina = 1) {
    const fixture = TestBed.createComponent(Paginacao);
    fixture.componentRef.setInput('itens', 'documentos');
    fixture.componentRef.setInput('total', total);
    fixture.componentRef.setInput('pagina', pagina);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('conta o que está na tela, inclusive na última página', async () => {
    expect((await criar(19)).textContent).toContain('1 a 8 de 19 documentos');
    expect((await criar(19, 3)).textContent).toContain('17 a 19 de 19 documentos');
  });

  it('esconde a navegação quando cabe tudo em uma página', async () => {
    expect((await criar(8)).querySelector('nav')).toBeNull();
    expect((await criar(9)).querySelector('nav')).not.toBeNull();
  });
});
