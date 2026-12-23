import { HttpErrorResponse } from '@angular/common/http';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import type { Decisao } from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import type { OpcoesToast } from '@core/notificacoes/toast';
import { NEVER, of, throwError } from 'rxjs';
import { DecisoesService } from '../data-access/decisoes.service';
import { AvaliarDecisao } from './avaliar-decisao';

const pendente = {
  id: 'd1',
  equipeId: 'e1',
  equipeNome: 'Jurídico',
  titulo: 'Exigir parecer',
  contexto: 'Dois contratos.',
  alternativas: '',
  justificativa: 'O manual pede.',
  status: 'AguardandoAprovacao',
  propostaPor: { id: 'p2', nome: 'Camila Duarte' },
  avaliadaPor: null,
  avaliadaEm: null,
  comentarioAvaliacao: null,
  consultaOrigemId: null,
  fontes: [],
  criadoEm: '2026-12-21T19:20:00Z',
} as Decisao;

describe('AvaliarDecisao', () => {
  const service = { obter: vi.fn(), aprovar: vi.fn(), rejeitar: vi.fn() };
  const notificacao = {
    sucesso: vi.fn<(titulo: string, opcoes: OpcoesToast) => void>(),
    info: vi.fn<(titulo: string, opcoes: OpcoesToast) => void>(),
  };
  let fixture: ComponentFixture<AvaliarDecisao>;
  let raiz: HTMLElement;

  beforeEach(() => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: DecisoesService, useValue: service },
        { provide: NotificacaoService, useValue: notificacao },
        {
          provide: AuthService,
          useValue: { encerrada: NEVER, usuario: () => ({ id: 'p1', nome: 'Marina Couto' }) },
        },
      ],
    });
  });

  afterEach(() => document.querySelector('.cdk-overlay-container')?.replaceChildren());

  async function abrir(decisao: Decisao) {
    service.obter.mockReturnValue(of(decisao));
    fixture = TestBed.createComponent(AvaliarDecisao);
    document.body.append(fixture.nativeElement as HTMLElement);
    fixture.componentRef.setInput('equipeId', 'e1');
    fixture.componentRef.setInput('decisaoId', 'd1');
    await fixture.whenStable();
    raiz = fixture.nativeElement as HTMLElement;
  }

  const dialogo = () => document.querySelector<HTMLElement>('app-dialogo-avaliacao');
  async function clicar(texto: string, dentro: HTMLElement = raiz) {
    [...dentro.querySelectorAll<HTMLElement>('button')]
      .find((botao) => botao.textContent.trim() === texto)!
      .click();
    await fixture.whenStable();
  }
  async function responder(comentario: string) {
    const campo = dialogo()!.querySelector('textarea')!;
    campo.value = comentario;
    campo.dispatchEvent(new Event('input'));
    dialogo()!.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  }

  /** O diálogo só entrega a resposta depois da animação de saída. */
  async function fechar() {
    await vi.waitFor(() => expect(dialogo()).toBeNull());
    await fixture.whenStable();
  }

  it('mostra a equipe e o nome completo de quem propôs', async () => {
    await abrir(pendente);
    const origem = raiz.querySelector('header p')!.textContent;
    expect(origem).toContain('Proposta por Camila Duarte em 21/12/2026');
    expect(origem).toContain('Jurídico');
  });

  it('bloqueia quem propôs e explica por quê', async () => {
    await abrir({ ...pendente, propostaPor: { id: 'p1', nome: 'Marina Couto' } });
    expect(raiz.textContent).toContain('Quem propõe não pode aprovar');
    await clicar('Aprovar');
    await clicar('Rejeitar');
    expect(dialogo()).toBeNull();
  });

  it('exige o motivo para rejeitar', async () => {
    await abrir(pendente);
    await clicar('Rejeitar');
    await responder('   ');
    expect(service.rejeitar).not.toHaveBeenCalled();
    expect(dialogo()!.textContent).toContain('Escreva o motivo.');

    service.rejeitar.mockReturnValue(
      of({
        ...pendente,
        status: 'Rejeitada',
        avaliadaPor: { id: 'p1', nome: 'Marina Couto' },
        avaliadaEm: '2026-12-22T12:00:00Z',
        comentarioAvaliacao: 'Falta o parecer.',
      }),
    );
    await responder(' Falta o parecer. ');
    expect(service.rejeitar).toHaveBeenCalledWith('e1', 'd1', { comentario: 'Falta o parecer.' });
    await fechar();
    expect(raiz.querySelector('.avaliacao')!.textContent).toContain(
      'Rejeitada por Marina Couto (você)',
    );
    expect(document.activeElement?.textContent).toBe('Rejeitada por Marina Couto (você)');
  });

  it('aprova sem comentário e oferece criar a ação', async () => {
    await abrir(pendente);
    service.aprovar.mockReturnValue(
      of({
        ...pendente,
        status: 'Aprovada',
        avaliadaPor: { id: 'p1', nome: 'Marina Couto' },
        avaliadaEm: '2026-12-22T12:00:00Z',
      }),
    );
    await clicar('Aprovar');
    await responder('');
    expect(service.aprovar).toHaveBeenCalledWith('e1', 'd1', {});
    await fechar();
    expect(raiz.querySelector('.avaliacao a')!.getAttribute('href')).toBe(
      '/equipes/e1/acoes?decisao=d1',
    );
    expect(notificacao.sucesso.mock.calls[0]?.[1].acao?.rotulo).toBe('Criar ação');
  });

  it('em revisão, diz quem aprovou, e não que foi rejeitada', async () => {
    await abrir({
      ...pendente,
      status: 'EmRevisao',
      avaliadaPor: { id: 'p1', nome: 'Marina Couto' },
      avaliadaEm: '2026-12-22T12:00:00Z',
    });
    expect(raiz.querySelector('.avaliacao h2')!.textContent).toBe(
      'Aprovada por Marina Couto (você)',
    );
    expect(document.activeElement).toBe(document.body);
  });

  it('mostra a resposta da outra pessoa se ela avaliou antes', async () => {
    await abrir(pendente);
    service.aprovar.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 409 })));
    await clicar('Aprovar');
    await responder('');
    await fechar();
    expect(service.obter).toHaveBeenCalledTimes(2);
    expect(notificacao.info).toHaveBeenCalled();
  });
});
