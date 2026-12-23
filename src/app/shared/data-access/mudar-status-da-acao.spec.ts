import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from '@core/auth/auth.service';
import { api } from '@core/http/api';
import type { Acao, StatusAcao } from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { MudarStatusDaAcao } from './mudar-status-da-acao';

const ABERTA = { id: 'a1', equipeId: 'e1', titulo: 'Comparar fretes', status: 'Aberta' } as Acao;

describe('MudarStatusDaAcao', () => {
  const sucesso = vi.fn();
  let servico: MudarStatusDaAcao;
  let http: HttpTestingController;
  let naTela: Acao;

  beforeEach(() => {
    sucesso.mockReset();
    naTela = ABERTA;
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: NotificacaoService, useValue: { sucesso } },
      ],
    });
    servico = TestBed.inject(MudarStatusDaAcao);
    http = TestBed.inject(HttpTestingController);
  });

  const mudar = (status: StatusAcao) =>
    servico.mudar(naTela, status, { mostrar: (acao) => (naTela = acao) });
  const pedido = () => http.expectOne(api('/equipes/e1/acoes/a1/status'));
  const salvar = () => {
    const req = pedido();
    const { status } = req.request.body as { status: StatusAcao };
    req.flush({ ...ABERTA, status });
    return status;
  };
  const recusar = () => pedido().flush(null, { status: 500, statusText: 'erro' });

  it('faz valer a última escolha feita durante o salvamento', () => {
    mudar('EmAndamento');
    mudar('Cancelada');
    mudar('Concluida');
    expect(naTela.status).toBe('Concluida');

    expect(salvar()).toBe('EmAndamento');
    expect(naTela.status).toBe('Concluida');
    expect(sucesso).not.toHaveBeenCalled();

    expect(salvar()).toBe('Concluida');
    expect(naTela.status).toBe('Concluida');
    expect(sucesso).toHaveBeenCalledOnce();
    expect(sucesso.mock.calls[0]?.[0]).toBe('Ação concluída');
    http.verify();
  });

  it('se a última falhar, volta ao que a API confirmou por último', () => {
    mudar('EmAndamento');
    mudar('Concluida');
    salvar();
    recusar();
    expect(naTela.status).toBe('EmAndamento');
    expect(sucesso).not.toHaveBeenCalled();
  });

  it('se a primeira falhar, ainda tenta a última', () => {
    mudar('EmAndamento');
    mudar('Concluida');
    recusar();
    expect(salvar()).toBe('Concluida');
    expect(naTela.status).toBe('Concluida');
  });

  it('não envia de novo quando a pessoa volta ao que já foi salvo', () => {
    mudar('EmAndamento');
    mudar('Concluida');
    mudar('EmAndamento');
    salvar();
    http.verify();
    expect(naTela.status).toBe('EmAndamento');
    expect(sucesso).toHaveBeenCalledOnce();
  });

  it('não fica preso ao que estava em curso quando a sessão acabou', () => {
    mudar('EmAndamento');
    pedido();
    TestBed.inject(AuthService).sair();
    naTela = ABERTA;
    mudar('Concluida');
    expect(salvar()).toBe('Concluida');
  });
});
