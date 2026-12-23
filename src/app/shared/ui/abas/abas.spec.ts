import { TestBed } from '@angular/core/testing';
import { Abas } from './abas';

describe('Abas', () => {
  async function criar() {
    const fixture = TestBed.createComponent(Abas);
    document.body.append(fixture.nativeElement as HTMLElement);
    fixture.componentRef.setInput('rotulo', 'Decisões');
    fixture.componentRef.setInput('abas', [
      { valor: 'a', rotulo: 'Aguardando', contagem: 0 },
      { valor: 'b', rotulo: 'Aprovadas' },
      { valor: 'c', rotulo: 'Todas' },
    ]);
    fixture.componentRef.setInput('selecionada', 'a');
    await fixture.whenStable();
    const abas = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[role=tab]'),
    ];
    const teclar = async (key: string) => {
      document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      await fixture.whenStable();
    };
    return { fixture, abas, teclar };
  }

  it('só a aba ativa entra no Tab, e a contagem zero aparece', async () => {
    const { abas } = await criar();
    expect(abas.map((aba) => aba.tabIndex)).toEqual([0, -1, -1]);
    expect(abas[0].textContent).toContain('0');
    expect(abas[1].querySelector('.contagem')).toBeNull();
  });

  it('as setas dão a volta; Home e End vão às pontas', async () => {
    const { fixture, abas, teclar } = await criar();
    abas[0].focus();
    await teclar('ArrowLeft');
    expect(fixture.componentInstance.selecionada()).toBe('c');
    expect(document.activeElement).toBe(abas[2]);
    await teclar('ArrowRight');
    expect(fixture.componentInstance.selecionada()).toBe('a');
    await teclar('End');
    expect(fixture.componentInstance.selecionada()).toBe('c');
    await teclar('Home');
    expect(abas[0].getAttribute('aria-selected')).toBe('true');
  });
});
