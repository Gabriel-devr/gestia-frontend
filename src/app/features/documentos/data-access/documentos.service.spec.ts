import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { api } from '@core/http/api';
import { DocumentosService } from './documentos.service';

describe('DocumentosService', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  afterEach(() => vi.useRealTimers());

  it('consulta a cada 5 s só enquanto houver indexação em andamento', () => {
    const servidor = TestBed.inject(HttpTestingController);
    const concluir = vi.fn();
    const responder = (statusIndexacao: string) =>
      servidor.expectOne(api('/equipes/e1/documentos')).flush([{ statusIndexacao }]);

    TestBed.inject(DocumentosService).acompanhar('e1').subscribe({ complete: concluir });
    responder('Pendente');
    vi.advanceTimersByTime(4999);
    servidor.expectNone(api('/equipes/e1/documentos'));
    vi.advanceTimersByTime(1);
    responder('Processando');
    expect(concluir).not.toHaveBeenCalled();
    vi.advanceTimersByTime(5000);
    responder('Indexado');
    expect(concluir).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(10_000);
    servidor.expectNone(api('/equipes/e1/documentos'));
  });

  it('mantém a lista e espera a próxima consulta se uma delas falhar', () => {
    const servidor = TestBed.inject(HttpTestingController);
    const receber = vi.fn();
    const falhar = vi.fn();
    const chamada = () => servidor.expectOne(api('/equipes/e1/documentos'));

    TestBed.inject(DocumentosService).acompanhar('e1').subscribe({ next: receber, error: falhar });
    chamada().flush([{ statusIndexacao: 'Pendente' }]);
    vi.advanceTimersByTime(5000);
    chamada().flush(null, { status: 503, statusText: 'Fora do ar' });
    vi.advanceTimersByTime(5000);
    chamada().flush([{ statusIndexacao: 'Indexado' }]);
    expect(receber).toHaveBeenCalledTimes(2);
    expect(falhar).not.toHaveBeenCalled();
  });

  it('avisa na hora quando a primeira consulta falha', () => {
    const falhar = vi.fn();
    TestBed.inject(DocumentosService).acompanhar('e1').subscribe({ error: falhar });
    TestBed.inject(HttpTestingController)
      .expectOne(api('/equipes/e1/documentos'))
      .flush(null, { status: 503, statusText: 'Fora do ar' });
    expect(falhar).toHaveBeenCalledOnce();
  });
});
