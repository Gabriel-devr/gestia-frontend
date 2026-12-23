import { provideHttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuthService } from '@core/auth/auth.service';
import { NotificacaoService } from './notificacao.service';
import { CARREGAR_TOAST, type ExibidorDeToast } from './toast';

const mostrar = vi.fn();
const fechar = vi.fn();

@Injectable({ providedIn: 'root' })
class ExibidorFalso implements ExibidorDeToast {
  mostrar = mostrar;
  fechar = fechar;
}

describe('NotificacaoService', () => {
  const carregar = vi.fn();
  const pronto = () => new Promise((r) => setTimeout(r));
  let notificacao: NotificacaoService;

  beforeEach(() => {
    vi.resetAllMocks();
    carregar.mockResolvedValue(ExibidorFalso);
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), { provide: CARREGAR_TOAST, useValue: carregar }],
    });
    notificacao = TestBed.inject(NotificacaoService);
  });

  it('carrega o exibidor uma vez e mostra os avisos na ordem', async () => {
    notificacao.preparar();
    notificacao.sucesso('Um');
    notificacao.erro('Dois', { detalhe: 'x' });
    await pronto();
    expect(carregar).toHaveBeenCalledOnce();
    expect(mostrar.mock.calls).toEqual([
      [{ tipo: 'sucesso', titulo: 'Um' }],
      [{ tipo: 'erro', titulo: 'Dois', detalhe: 'x' }],
    ]);
  });

  it('tenta carregar de novo depois de uma falha de rede', async () => {
    carregar.mockRejectedValueOnce(new Error('sem rede'));
    notificacao.preparar();
    await pronto();
    notificacao.info('Voltou');
    await pronto();
    expect(mostrar).toHaveBeenCalledOnce();
  });

  it('fecha o aviso quando a sessão acaba e não mostra o que ainda carregava', async () => {
    notificacao.sucesso('Da sessão anterior');
    TestBed.inject(AuthService).sair();
    await pronto();
    expect(mostrar).not.toHaveBeenCalled();

    notificacao.sucesso('Na tela');
    await pronto();
    TestBed.inject(AuthService).sair();
    expect(fechar).toHaveBeenCalledOnce();
  });
});
