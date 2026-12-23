import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import type { Decisao } from '@core/models';
import { of } from 'rxjs';
import { DecisoesService } from '../data-access/decisoes.service';
import { MinhasDecisoes } from './minhas-decisoes';

const decisao = (id: string, dados: Partial<Decisao> = {}) =>
  ({
    id,
    equipeId: 'e1',
    titulo: `Decisão ${id}`,
    status: 'AguardandoAprovacao',
    fontes: [],
    avaliadaPor: null,
    avaliadaEm: null,
    comentarioAvaliacao: null,
    criadoEm: '2026-12-14T13:00:00Z',
    ...dados,
  }) as unknown as Decisao;

describe('MinhasDecisoes', () => {
  const listar = vi.fn();

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: DecisoesService, useValue: { listar } },
        {
          provide: AuthService,
          useValue: {
            equipes: () => [{ equipeId: 'e1', nome: 'Compras' }],
            usuario: () => ({ id: 'p1' }),
          },
        },
      ],
    });
  });

  async function abrir(decisoes: Decisao[]) {
    listar.mockReturnValue(of(decisoes));
    const fixture = TestBed.createComponent(MinhasDecisoes);
    fixture.componentRef.setInput('equipeId', 'e1');
    await fixture.whenStable();
    return { fixture, raiz: fixture.nativeElement as HTMLElement };
  }

  it('pede só as decisões da pessoa, conta por situação e filtra', async () => {
    const { fixture, raiz } = await abrir([
      decisao('1'),
      decisao('2', {
        status: 'Rejeitada',
        avaliadaPor: { id: 'p2', nome: 'Beatriz Lemos' } as Decisao['avaliadaPor'],
        avaliadaEm: '2026-12-16T13:00:00Z',
        comentarioAvaliacao: 'Falta comparar.',
      }),
    ]);
    expect(listar).toHaveBeenCalledWith('e1', { propostaPorId: 'p1' });
    const abas = [...raiz.querySelectorAll<HTMLElement>('[role=tab]')];
    expect(abas.map((aba) => aba.querySelector('.contagem')?.textContent)).toEqual([
      '2',
      '1',
      '0',
      '1',
    ]);

    abas[3]!.click();
    await fixture.whenStable();
    expect(raiz.querySelectorAll('li')).toHaveLength(1);
    expect(raiz.querySelector('li')?.textContent).toContain('Falta comparar.');
    expect(raiz.querySelector('li')?.textContent).toContain('Avaliada em 16/12/2026');

    abas[2]!.click();
    await fixture.whenStable();
    expect(raiz.textContent).toContain('Nenhuma decisão aprovada');
  });

  it('sem nenhuma, leva ao assistente em vez de abrir um formulário vazio', async () => {
    const { raiz } = await abrir([]);
    expect(raiz.querySelector('a[href="/equipes/e1/assistente"]')).not.toBeNull();
    expect(raiz.querySelector('a[href$="/nova"]')).toBeNull();
  });
});
