import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import type { Acao } from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { MudarStatusDaAcao } from '@shared/data-access/mudar-status-da-acao';
import { Dialogos } from '@shared/ui/dialogo/dialogos';
import { of } from 'rxjs';
import { AcoesService } from '../data-access/acoes.service';
import { AcoesDaEquipe } from './acoes-da-equipe';

const acao = (id: string, prazo: string, resto: Partial<Acao> = {}): Acao => ({
  id,
  equipeId: 'e1',
  equipeNome: 'Jurídico',
  titulo: `Ação ${id}`,
  descricao: '',
  decisao: null,
  responsavel: { id: 'u1', nome: 'Camila Duarte' },
  criadaPor: { id: 'u9', nome: 'Marina Couto' },
  prazo,
  status: 'Aberta',
  concluidaEm: null,
  criadoEm: '2026-12-01T12:00:00Z',
  ...resto,
});

describe('AcoesDaEquipe', () => {
  const nova = acao('nova', '2999-01-01');
  const dialogos = { abrir: vi.fn(() => ({ afterClosed: () => of<Acao | undefined>(nova) })) };
  const notificacao = { sucesso: vi.fn() };
  const mudar = vi.fn();

  async function abrir(acoes: Acao[], endereco: Record<string, string> = {}) {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AcoesService, useValue: { listar: () => of(acoes) } },
        { provide: Dialogos, useValue: dialogos },
        { provide: NotificacaoService, useValue: notificacao },
        { provide: MudarStatusDaAcao, useValue: { mudar } },
      ],
    });
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(AcoesDaEquipe);
    fixture.componentRef.setInput('equipeId', 'e1');
    for (const [nome, valor] of Object.entries(endereco)) {
      fixture.componentRef.setInput(nome, valor);
    }
    await fixture.whenStable();
    const raiz = fixture.nativeElement as HTMLElement;
    const titulos = () => [...raiz.querySelectorAll('li h3')].map((h) => h.textContent.trim());
    return { fixture, raiz, titulos, navegar };
  }

  it('mostra equipe, responsável e quem criou, com as atrasadas primeiro', async () => {
    const { raiz, titulos } = await abrir([acao('b', '2999-01-01'), acao('a', '2020-01-01')]);
    expect(titulos()).toEqual(['Ação a', 'Ação b']);
    const linha = raiz.querySelector('li')!.textContent;
    expect(linha).toContain('Jurídico');
    expect(linha).toContain('Camila Duarte');
    expect(linha).toContain('Criada por Marina Couto');
  });

  it('abre filtrada pelo endereço e explica quando nada combina', async () => {
    const { fixture, raiz, titulos } = await abrir(
      [acao('b', '2999-01-01'), acao('a', '2020-01-01')],
      { prazo: 'atrasadas' },
    );
    expect(titulos()).toEqual(['Ação a']);
    expect(raiz.textContent).toContain('1 ação atrasada');
    fixture.componentRef.setInput('status', 'Concluida');
    await fixture.whenStable();
    expect(raiz.textContent).toContain('Nenhuma ação concluída e atrasada');
  });

  it('com a decisão no endereço, abre o formulário e mostra a ação criada', async () => {
    const { titulos, navegar } = await abrir([acao('a', '2020-01-01')], { decisao: 'd1' });
    expect(dialogos.abrir).toHaveBeenCalledWith(expect.anything(), {
      equipeId: 'e1',
      decisaoId: 'd1',
    });
    expect(navegar).toHaveBeenCalledTimes(1);
    expect(navegar).toHaveBeenCalledWith(
      [],
      expect.objectContaining({
        queryParams: { responsavel: null, status: null, prazo: null, decisao: null },
      }),
    );
    expect(notificacao.sucesso).toHaveBeenCalledWith('Ação criada', {
      detalhe: 'Camila Duarte já vê a ação em Minhas ações.',
    });
    expect(titulos()).toContain('Ação nova');
  });

  it('sem nenhuma ação, convida a criar a primeira', async () => {
    const { raiz } = await abrir([]);
    expect(raiz.textContent).toContain('Nenhuma ação ainda');
    expect(raiz.querySelectorAll('button')).toHaveLength(1);
  });
});
