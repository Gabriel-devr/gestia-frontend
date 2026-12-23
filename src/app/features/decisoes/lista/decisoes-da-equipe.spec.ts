import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import type { Decisao, StatusDecisao } from '@core/models';
import { of } from 'rxjs';
import { DecisoesService } from '../data-access/decisoes.service';
import { DecisoesDaEquipe } from './decisoes-da-equipe';

const decisao = (id: string, dia: number, status: StatusDecisao = 'AguardandoAprovacao') =>
  ({
    id,
    equipeId: 'e1',
    equipeNome: 'Jurídico',
    titulo: `Decisão ${id}`,
    status,
    propostaPor: { id: 'p1', nome: 'Marina Couto' },
    avaliadaPor: status === 'Aprovada' ? { id: 'p2', nome: 'Paulo Reis' } : null,
    avaliadaEm: status === 'Aprovada' ? '2026-12-20T13:00:00Z' : null,
    comentarioAvaliacao: null,
    fontes: [],
    criadoEm: `2026-12-${String(dia).padStart(2, '0')}T13:00:00Z`,
  }) as unknown as Decisao;

describe('DecisoesDaEquipe', () => {
  const listar = vi.fn();

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: DecisoesService, useValue: { listar } },
        {
          provide: AuthService,
          useValue: {
            equipes: () => [{ equipeId: 'e1', nome: 'Jurídico' }],
            usuario: () => ({ id: 'p1' }),
          },
        },
      ],
    });
  });

  async function abrir(decisoes: Decisao[], situacao?: string) {
    listar.mockReturnValue(of(decisoes));
    const fixture = TestBed.createComponent(DecisoesDaEquipe);
    fixture.componentRef.setInput('equipeId', 'e1');
    fixture.componentRef.setInput('situacao', situacao);
    await fixture.whenStable();
    const raiz = fixture.nativeElement as HTMLElement;
    const titulos = () => [...raiz.querySelectorAll('li h2')].map((h2) => h2.textContent.trim());
    return { fixture, raiz, titulos };
  }

  it('abre no que aguarda resposta, com o mais antigo primeiro', async () => {
    const { raiz, titulos } = await abrir([
      decisao('nova', 18),
      decisao('antiga', 10),
      decisao('pronta', 12, 'Aprovada'),
    ]);
    expect(titulos()).toEqual(['Decisão antiga', 'Decisão nova']);
    expect(raiz.querySelector('li')!.textContent).toContain(
      'Proposta por Marina Couto (você) em 10/12/2026 · Jurídico',
    );
  });

  it('nas outras abas, o mais recente vem primeiro, com quem avaliou', async () => {
    const { raiz, titulos } = await abrir(
      [decisao('a', 10, 'Aprovada'), decisao('b', 12, 'Aprovada')],
      'aprovadas',
    );
    expect(titulos()).toEqual(['Decisão b', 'Decisão a']);
    expect(raiz.querySelector('li')!.textContent).toContain('Avaliada por Paulo Reis em');
  });

  it('divide em páginas e guarda a aba no endereço', async () => {
    const { fixture, raiz, titulos } = await abrir(
      Array.from({ length: 9 }, (_, i) => decisao(String(i), i + 1)),
      'todas',
    );
    expect(titulos()).toHaveLength(7);
    raiz.querySelector<HTMLElement>('[aria-label="Próxima página"]')!.click();
    await fixture.whenStable();
    expect(titulos()).toHaveLength(2);

    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    raiz.querySelectorAll<HTMLElement>('[role=tab]')[2]!.click();
    expect(navegar.mock.calls[0]?.[1]?.queryParams).toEqual({ situacao: 'rejeitadas' });
  });
});
