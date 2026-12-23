import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PainelLateral } from './painel-lateral';

@Component({
  imports: [PainelLateral],
  template: `
    <button type="button" (click)="aberto.set(true)">Abrir</button>
    <input />
    @if (aberto()) {
      <app-painel-lateral rotulo="Trecho" (fechar)="aberto.set(false)">Conteúdo</app-painel-lateral>
    }
  `,
})
class Anfitriao {
  readonly aberto = signal(false);
}

describe('PainelLateral', () => {
  async function abrir() {
    const fixture = TestBed.createComponent(Anfitriao);
    const raiz = fixture.nativeElement as HTMLElement;
    document.body.append(raiz);
    await fixture.whenStable();
    const botao = raiz.querySelector('button')!;
    botao.focus();
    botao.click();
    await fixture.whenStable();
    return { fixture, raiz, botao, painel: raiz.querySelector<HTMLElement>('app-painel-lateral')! };
  }

  it('recebe o foco, fecha com Esc e o devolve a quem abriu', async () => {
    const { fixture, painel, botao } = await abrir();
    expect(document.activeElement).toBe(painel);
    painel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(fixture.componentInstance.aberto()).toBe(false);
    expect(document.activeElement).toBe(botao);
  });

  it('não tira o foco de quem já foi para outro lugar da tela', async () => {
    const { fixture, raiz } = await abrir();
    const outro = raiz.querySelector('input')!;
    outro.focus();
    fixture.componentInstance.aberto.set(false);
    await fixture.whenStable();
    expect(document.activeElement).toBe(outro);
  });
});
