import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Botao } from './botao';

@Component({
  imports: [Botao],
  template: `
    <button
      appBotao
      [carregando]="carregando()"
      [bloqueado]="bloqueado()"
      rotuloCarregando="Salvando…"
      (click)="cliques = cliques + 1"
    >
      Salvar
    </button>
  `,
})
class Anfitriao {
  readonly carregando = signal(false);
  readonly bloqueado = signal(false);
  cliques = 0;
}

describe('Botao', () => {
  function criar() {
    const fixture = TestBed.createComponent(Anfitriao);
    fixture.detectChanges();
    const botao = (fixture.nativeElement as HTMLElement).querySelector('button')!;
    return { fixture, botao, anfitriao: fixture.componentInstance };
  }

  it('clica normalmente em repouso', () => {
    const { botao, anfitriao } = criar();
    botao.click();
    expect(anfitriao.cliques).toBe(1);
    expect(botao.hasAttribute('aria-disabled')).toBe(false);
  });

  it('ignora o clique enquanto carrega, para não enviar duas vezes', () => {
    const { fixture, botao, anfitriao } = criar();
    anfitriao.carregando.set(true);
    fixture.detectChanges();
    botao.click();
    expect(anfitriao.cliques).toBe(0);
    expect(botao.textContent).toContain('Salvando…');
    expect(botao.getAttribute('aria-busy')).toBe('true');
  });

  it('bloqueado não clica, mas continua recebendo foco para explicar o motivo', () => {
    const { fixture, botao, anfitriao } = criar();
    document.body.append(fixture.nativeElement as HTMLElement);
    anfitriao.bloqueado.set(true);
    fixture.detectChanges();
    botao.click();
    botao.focus();
    expect(anfitriao.cliques).toBe(0);
    expect(botao.disabled).toBe(false);
    expect(document.activeElement).toBe(botao);
  });
});
