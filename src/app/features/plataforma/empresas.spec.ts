import { TestBed } from '@angular/core/testing';
import type { EmpresaDaPlataforma } from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { Dialogos } from '@shared/ui/dialogo/dialogos';
import { of, throwError } from 'rxjs';
import { EmpresasService } from './data-access/empresas.service';
import { Empresas } from './empresas';

const empresa = (
  id: string,
  nome: string,
  cnpj: string,
  status: EmpresaDaPlataforma['status'],
) => ({
  id,
  nome,
  cnpj,
  status,
  criadoEm: '2026-01-08T12:00:00Z',
  totalUsuarios: 4,
  totalDocumentos: 7,
  consultasNoMes: 9,
});
const AURORA = empresa('a', 'Aurora', '12.345.678/0001-90', 'Ativa');
const DELTA = empresa('d', 'Delta Logística', '17.560.338/0001-71', 'Suspensa');

describe('Empresas', () => {
  const service = { listar: vi.fn(), alterarStatus: vi.fn() };
  const confirmar = vi.fn();

  async function criar() {
    TestBed.configureTestingModule({
      providers: [
        { provide: NotificacaoService, useValue: { sucesso: vi.fn() } },
        { provide: EmpresasService, useValue: service },
        { provide: Dialogos, useValue: { confirmar } },
      ],
    });
    const fixture = TestBed.createComponent(Empresas);
    await fixture.whenStable();
    const tela = fixture.nativeElement as HTMLElement;
    return {
      tela,
      linhas: () => [...tela.querySelectorAll('tbody tr')].map((l) => l.textContent),
      estavel: () => fixture.whenStable(),
      buscar: async (termo: string) => {
        const campo = tela.querySelector<HTMLInputElement>('[type=search]')!;
        campo.value = termo;
        campo.dispatchEvent(new Event('input'));
        await fixture.whenStable();
      },
    };
  }

  beforeEach(() => {
    vi.resetAllMocks();
    service.listar.mockReturnValue(of([AURORA, DELTA]));
    confirmar.mockReturnValue(of(false));
  });

  it('acha o CNPJ com ou sem pontuação', async () => {
    const { linhas, buscar } = await criar();
    for (const termo of ['17.560', '17560338']) {
      await buscar(termo);
      expect(linhas()).toHaveLength(1);
      expect(linhas()[0]).toContain('Delta');
    }
  });

  it('suspende só depois de confirmar, avisando que os dados ficam', async () => {
    service.alterarStatus.mockReturnValue(of({ ...AURORA, status: 'Suspensa' }));
    const { tela, linhas, estavel } = await criar();
    tela.querySelector<HTMLButtonElement>('[aria-label="Suspender Aurora"]')!.click();

    const [dados] = confirmar.mock.calls[0] as [
      { detalhe: string; perigo: boolean; executar: () => ReturnType<typeof of> },
    ];
    expect(dados.detalhe).toContain('Os dados ficam preservados');
    expect(dados.perigo).toBe(true);
    expect(service.alterarStatus).not.toHaveBeenCalled();

    dados.executar().subscribe();
    await estavel();
    expect(service.alterarStatus).toHaveBeenCalledWith('a', 'Suspensa');
    expect(linhas()[0]).toContain('Ativar');
  });

  it('mostra o vazio e a falha', async () => {
    service.listar.mockReturnValue(of([]));
    expect((await criar()).tela.textContent).toContain('Nenhuma empresa ainda');
    TestBed.resetTestingModule();
    service.listar.mockReturnValue(throwError(() => new Error('500')));
    expect((await criar()).tela.textContent).toContain('As empresas não carregaram');
  });
});
