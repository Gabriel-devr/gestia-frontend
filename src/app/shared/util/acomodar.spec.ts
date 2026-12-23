import { Component, inject, Injector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { acomodar } from './acomodar';

@Component({ template: '<p></p>' })
class Lista {
  readonly injector = inject(Injector);
}

it('não falha quando a mudança chega depois de a tela fechar', () => {
  // O jsdom não anima; sem isto, a função sairia antes de chegar ao que interessa.
  vi.stubGlobal('Element', class extends Element {});
  Object.assign(Element.prototype, { animate: vi.fn() });
  const fixture = TestBed.createComponent(Lista);
  const { injector } = fixture.componentInstance;
  const item = (fixture.nativeElement as HTMLElement).querySelector('p')!;
  fixture.destroy();
  expect(() => acomodar(() => [item], injector)).not.toThrow();
  vi.unstubAllGlobals();
});
