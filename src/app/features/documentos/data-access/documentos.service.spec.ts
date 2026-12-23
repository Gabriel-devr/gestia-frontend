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
});
