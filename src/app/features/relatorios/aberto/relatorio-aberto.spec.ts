import { Location } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import type { Relatorio } from '@core/models';
import { AbrirDocumentoService } from '@shared/data-access/abrir-documento.service';
import { of, throwError } from 'rxjs';
import { RelatoriosService } from '../data-access/relatorios.service';
import { RelatorioAberto } from './relatorio-aberto';

const periodo = { periodoInicio: '2026-12-01', periodoFim: '2026-12-22' };
const relatorio = {
  id: 'r1',
  equipeId: 'e1',
  equipeNome: 'Jurídico',
  ...periodo,
  geradoPor: { id: 'u1', nome: 'Marina Couto' },
  criadoEm: '2026-12-22T12:20:00Z',
  numeros: { acoes: 7, acoesConcluidas: 1 },
  conteudoMarkdown: '## Ações\n\nUma foi concluída.',
  fontes: [],
} as unknown as Relatorio;

describe('RelatorioAberto', () => {
  const service = { obter: vi.fn(), gerar: vi.fn() };

  async function abrir(estado: unknown, relatorioId?: string) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: RelatoriosService, useValue: service },
        { provide: AbrirDocumentoService, useValue: {} },
      ],
    });
    vi.spyOn(TestBed.inject(Location), 'getState').mockReturnValue(estado);
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(RelatorioAberto);
    fixture.componentRef.setInput('equipeId', 'e1');
    fixture.componentRef.setInput('relatorioId', relatorioId);
    await fixture.whenStable();
    return { fixture, raiz: fixture.nativeElement as HTMLElement, navegar };
  }

  beforeEach(() => vi.resetAllMocks());

  it('gera e leva ao relatório pronto, sem pedir tudo de novo', async () => {
    service.gerar.mockReturnValue(of(relatorio));
    const { navegar } = await abrir({ periodo });
    expect(service.gerar).toHaveBeenCalledWith('e1', periodo);
    expect(navegar).toHaveBeenCalledWith(
      ['/equipes', 'e1', 'relatorios', 'r1'],
      expect.objectContaining({ replaceUrl: true, state: { relatorio } }),
    );
  });

  it('sem período para gerar, volta para a lista', async () => {
    const { navegar } = await abrir(null);
    expect(service.gerar).not.toHaveBeenCalled();
    expect(navegar).toHaveBeenCalledWith(['/equipes', 'e1', 'relatorios'], expect.anything());
  });

  it('se a geração falhar, guarda o período e tenta de novo', async () => {
    service.gerar.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 503 })));
    const { fixture, raiz } = await abrir({ periodo });
    expect(raiz.querySelector('h1')!.textContent).toBe('Relatório de dezembro de 2026');
    expect(raiz.textContent).toContain('O relatório não ficou pronto');
    raiz.querySelector('button')!.click();
    await fixture.whenStable();
    expect(service.gerar).toHaveBeenCalledTimes(2);
  });

  it('mostra equipe, autoria, números e texto', async () => {
    service.obter.mockReturnValue(of(relatorio));
    const { raiz } = await abrir(null, 'r1');
    expect(raiz.querySelector('header')!.textContent).toContain('Gerado por Marina Couto');
    expect(raiz.querySelector('header')!.textContent).toContain('Jurídico');
    expect(raiz.querySelector('dl')!.textContent).toContain('1 de 7');
    expect(raiz.querySelector('article h2')!.textContent).toBe('Ações');
  });
});
