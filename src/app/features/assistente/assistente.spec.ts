import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AuthService } from '@core/auth/auth.service';
import type { Consulta } from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { of, Subject, throwError } from 'rxjs';
import { Assistente } from './assistente';
import { AssistenteService } from './data-access/assistente.service';

const consulta = (id: string, dados: Partial<Consulta> = {}) =>
  ({
    id,
    equipeId: 'e1',
    equipeNome: 'Compras',
    usuario: { id: 'p1', nome: 'Rafael Nunes' },
    pergunta: `Pergunta ${id}?`,
    resposta: 'O gestor aprova. [1]',
    encontrouEvidencia: true,
    citacoes: [
      {
        ordem: 1,
        trechoId: 't1',
        documentoId: 'd1',
        documentoTitulo: 'Política de Compras',
        tipo: 'Norma',
        vigencia: 'Vigente',
        enviadoPor: { id: 'p2', nome: 'Beatriz Lemos' },
        enviadoEm: '2026-03-10T13:00:00Z',
        pagina: 4,
        totalPaginas: 18,
        secao: null,
        trecho: 'Aditivos podem ser aprovados.',
        antes: [],
        depois: [],
      },
    ],
    criadoEm: new Date().toISOString(),
    ...dados,
  }) as unknown as Consulta;

describe('Assistente', () => {
  const service = {
    perguntar: vi.fn(),
    historico: vi.fn(),
    obter: vi.fn(),
    sugestoes: vi.fn(),
    totalDeDocumentos: vi.fn(),
  };

  beforeEach(() => {
    vi.resetAllMocks();
    service.historico.mockReturnValue(of([]));
    service.sugestoes.mockReturnValue(of(['Quem aprova?']));
    service.totalDeDocumentos.mockReturnValue(of(9));
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: 'equipes/:equipeId/assistente', component: Assistente },
            { path: 'minhas-acoes', children: [] },
          ],
          withComponentInputBinding(),
        ),
        { provide: AssistenteService, useValue: service },
        { provide: NotificacaoService, useValue: {} },
        {
          provide: AuthService,
          useValue: {
            papelEm: () => 'Colaborador',
            equipes: () => [{ equipeId: 'e1', nome: 'Compras' }],
            usuario: () => ({ id: 'p1' }),
          },
        },
      ],
    });
  });

  async function abrir(busca = '') {
    const harness = await RouterTestingHarness.create(`/equipes/e1/assistente${busca}`);
    await harness.fixture.whenStable();
    const raiz = harness.routeNativeElement!;
    const clicar = async (texto: string) => {
      const botoes = [...raiz.querySelectorAll<HTMLElement>('button')];
      botoes.find((botao) => botao.textContent?.includes(texto))!.click();
      await harness.fixture.whenStable();
    };
    return { harness, raiz, clicar };
  }

  it('pergunta, mostra a espera e deixa a resposta na URL', async () => {
    const chegada = new Subject<Consulta>();
    service.perguntar.mockReturnValue(chegada);
    const { harness, raiz, clicar } = await abrir();
    expect(raiz.textContent).toContain('Procura em 9 documentos vigentes de Compras');

    await clicar('Quem aprova?');
    expect(service.perguntar).toHaveBeenCalledWith('e1', { pergunta: 'Quem aprova?' });
    expect(raiz.textContent).toContain('Procurando nos 9 documentos vigentes de Compras…');

    chegada.next(consulta('c1'));
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/equipes/e1/assistente?consulta=c1');
    expect(raiz.textContent).toContain('1 trecho citado');
    const proposta = raiz.querySelector('a[href*="decisoes/nova"]');
    expect(proposta?.getAttribute('href')).toContain('consulta=c1');
    expect(service.obter).not.toHaveBeenCalled();
  });

  it('guarda a pergunta quando a resposta não chega', async () => {
    service.perguntar.mockReturnValueOnce(throwError(() => new Error()));
    const { raiz, clicar } = await abrir();
    await clicar('Quem aprova?');
    expect(raiz.textContent).toContain('A resposta não chegou');
    service.perguntar.mockReturnValue(of(consulta('c1')));
    await clicar('Tentar de novo');
    expect(service.perguntar).toHaveBeenLastCalledWith('e1', { pergunta: 'Quem aprova?' });
    expect(raiz.textContent).toContain('Pergunta c1?');
  });

  it('não troca a tela se a pessoa abriu outra resposta enquanto esperava', async () => {
    const chegada = new Subject<Consulta>();
    service.historico.mockReturnValue(of([consulta('antiga')]));
    service.perguntar.mockReturnValue(chegada);
    const { harness, raiz, clicar } = await abrir();
    await clicar('Quem aprova?');
    await clicar('Histórico');
    await clicar('Pergunta antiga?');
    chegada.next(consulta('nova'));
    await harness.fixture.whenStable();
    expect(raiz.querySelector('h1')?.textContent).toBe('Pergunta antiga?');
    expect(raiz.querySelector('app-painel-historico')?.textContent).toContain('Pergunta nova?');
  });

  it('não puxa de volta quem saiu da tela antes da resposta', async () => {
    const chegada = new Subject<Consulta>();
    service.perguntar.mockReturnValue(chegada);
    const { harness, clicar } = await abrir();
    await clicar('Quem aprova?');
    await harness.navigateByUrl('/minhas-acoes');
    expect(chegada.observed).toBe(true);
    chegada.next(consulta('c1'));
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/minhas-acoes');
  });

  it('nem quem já está a caminho de outra tela', async () => {
    const chegada = new Subject<Consulta>();
    service.perguntar.mockReturnValue(chegada);
    const { harness, clicar } = await abrir();
    await clicar('Quem aprova?');
    const saida = harness.navigateByUrl('/minhas-acoes');
    chegada.next(consulta('c1'));
    await saida;
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/minhas-acoes');
  });

  it('abre o trecho citado e fecha o histórico, que disputaria o espaço', async () => {
    service.historico.mockReturnValue(of([consulta('c1')]));
    const { raiz, clicar } = await abrir('?consulta=c1');
    await clicar('Histórico');
    await clicar('Ver trecho completo');
    expect(raiz.querySelector('app-painel-trecho')).not.toBeNull();
    expect(raiz.querySelector('app-painel-historico')).toBeNull();
  });

  it('sem evidência, leva a pergunta de volta ao campo', async () => {
    service.obter.mockReturnValue(of(consulta('c2', { encontrouEvidencia: false, citacoes: [] })));
    const { raiz, clicar } = await abrir('?consulta=c2');
    expect(raiz.textContent).toContain('Nenhum trecho responde “Pergunta c2?”');
    expect(raiz.querySelector('a[href*="decisoes/nova"]')).toBeNull();
    await clicar('Refazer a pergunta');
    expect(raiz.querySelector('textarea')?.value).toBe('Pergunta c2?');
  });

  it('não envia pergunta vazia', async () => {
    const { raiz, clicar } = await abrir();
    await clicar('Perguntar');
    expect(service.perguntar).not.toHaveBeenCalled();
    expect(raiz.querySelector('textarea')?.getAttribute('aria-invalid')).toBe('true');
  });
});
