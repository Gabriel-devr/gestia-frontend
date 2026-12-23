import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AuthService } from '@core/auth/auth.service';
import type { Consulta, Decisao, TrechoFonte } from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { Dialogos } from '@shared/ui/dialogo/dialogos';
import { of, Subject, throwError } from 'rxjs';
import { DecisoesService } from '../data-access/decisoes.service';
import { decisoesRoutes } from '../decisoes.routes';

const trecho = (trechoId: string) =>
  ({ trechoId, documentoId: 'd1', documentoTitulo: `Documento ${trechoId}` }) as TrechoFonte;
const consulta = {
  id: 'c1',
  pergunta: 'Quem aprova?',
  resposta: 'O gestor. [1]',
  citacoes: [trecho('t1'), trecho('t2')],
} as unknown as Consulta;

/** A rota de verdade, com a pergunta ao sair, mas sem o guard de papel. */
const nova = decisoesRoutes.find(({ path }) => path === 'nova');

describe('ProporDecisao', () => {
  const service = { consultaDeOrigem: vi.fn(), obter: vi.fn(), propor: vi.fn() };
  const dialogos = { abrir: vi.fn(), confirmar: vi.fn() };
  const token = vi.fn();
  const notificacao = { sucesso: vi.fn(), erro: vi.fn() };

  beforeEach(() => {
    vi.resetAllMocks();
    token.mockReturnValue('t');
    service.consultaDeOrigem.mockReturnValue(of(consulta));
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { ...nova, path: 'equipes/:equipeId/decisoes/nova', canActivate: [] },
            { path: '**', children: [] },
          ],
          withComponentInputBinding(),
        ),
        { provide: DecisoesService, useValue: service },
        { provide: Dialogos, useValue: dialogos },
        { provide: NotificacaoService, useValue: notificacao },
        {
          provide: AuthService,
          useValue: {
            equipes: () => [{ equipeId: 'e1', nome: 'Compras' }],
            token,
            usuario: () => ({ id: 'p1' }),
          },
        },
      ],
    });
  });

  async function abrir(busca = '?consulta=c1') {
    const harness = await RouterTestingHarness.create(`/equipes/e1/decisoes/nova${busca}`);
    const estavel = () => harness.fixture.whenStable();
    await estavel();
    const raiz = harness.routeNativeElement!;
    const campo = (nome: string) =>
      raiz.querySelector<HTMLInputElement>(`[formControlName=${nome}]`)!;
    const preencher = async (nome: string, valor: string) => {
      campo(nome).value = valor;
      campo(nome).dispatchEvent(new Event('input'));
      await estavel();
    };
    const enviar = async () => {
      raiz.querySelector<HTMLElement>('[type=submit]')!.click();
      await estavel();
    };
    return { harness, raiz, campo, preencher, enviar, estavel };
  }

  it('abre com o contexto e as fontes da resposta e envia a proposta', async () => {
    const { raiz, campo, preencher, enviar } = await abrir();
    expect(campo('contexto').value).toBe('Quem aprova?\nO gestor.');
    expect(raiz.querySelectorAll('app-fonte-vinculada')).toHaveLength(2);

    service.propor.mockReturnValue(of({ id: 'd9', equipeId: 'e1', equipeNome: 'Compras' }));
    await preencher('titulo', '  Encaminhar ao Jurídico ');
    await preencher('justificativa', 'A política exige.');
    await enviar();
    expect(service.propor).toHaveBeenCalledWith('e1', {
      titulo: 'Encaminhar ao Jurídico',
      contexto: 'Quem aprova?\nO gestor.',
      alternativas: '',
      justificativa: 'A política exige.',
      trechoIds: ['t1', 't2'],
      consultaOrigemId: 'c1',
    });
    expect(TestBed.inject(Router).url).toBe('/equipes/e1/decisoes/d9');
    expect(notificacao.sucesso).toHaveBeenCalledOnce();
  });

  it('não envia sem os campos obrigatórios e explica cada um', async () => {
    const { raiz, preencher, enviar } = await abrir('');
    await preencher('titulo', '   ');
    await enviar();
    expect(service.propor).not.toHaveBeenCalled();
    expect(raiz.textContent).toContain('Escreva um título que diga o que será feito.');
    expect(raiz.textContent).toContain('O diretor avalia com base nisso.');
    expect(raiz.textContent).toContain('Nenhuma fonte vinculada.');
  });

  it('mostra os erros da API em cada campo e na lista de fontes', async () => {
    const { raiz, campo, preencher, enviar } = await abrir();
    await preencher('titulo', 'Título');
    await preencher('justificativa', 'Porque sim');
    const errors = { titulo: ['Já existe.'], trechoIds: ['Fonte de outra equipe.'] };
    const corpo = { title: 'Dados inválidos', status: 400, errors };
    service.propor.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 400, error: corpo })),
    );
    await enviar();
    expect(campo('titulo').closest('app-campo')?.textContent).toContain('Já existe.');
    expect(raiz.querySelector('.fontes')?.textContent).toContain('Fonte de outra equipe.');
    expect(raiz.querySelector('app-alerta')).toBeNull();
  });

  it('trava o formulário enquanto envia e não envia duas vezes', async () => {
    const { campo, preencher, enviar } = await abrir();
    await preencher('titulo', 'Título');
    await preencher('justificativa', 'Porque sim');
    service.propor.mockReturnValue(new Subject());
    await enviar();
    await enviar();
    expect(service.propor).toHaveBeenCalledOnce();
    expect(campo('titulo').readOnly).toBe(true);
  });

  it('avisa do envio sem tirar a pessoa da tela para onde ela foi', async () => {
    const chegada = new Subject<Pick<Decisao, 'id' | 'equipeId' | 'equipeNome'>>();
    service.propor.mockReturnValue(chegada);
    const { harness, preencher, enviar } = await abrir();
    await preencher('titulo', 'Título');
    await preencher('justificativa', 'Porque sim');
    await enviar();
    await harness.navigateByUrl('/minhas-acoes');
    expect(chegada.observed).toBe(true);
    chegada.next({ id: 'd9', equipeId: 'e1', equipeNome: 'Compras' });
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/minhas-acoes');
    expect(notificacao.sucesso).toHaveBeenCalledOnce();
  });

  it('avisa da recusa que chega depois de a pessoa sair da tela', async () => {
    const chegada = new Subject<never>();
    service.propor.mockReturnValue(chegada);
    const { harness, preencher, enviar } = await abrir();
    await preencher('titulo', 'Título');
    await preencher('justificativa', 'Porque sim');
    await enviar();
    await harness.navigateByUrl('/minhas-acoes');
    const corpo = { title: 'Dados inválidos', status: 400, errors: { titulo: ['Já existe.'] } };
    chegada.error(new HttpErrorResponse({ status: 400, error: corpo }));
    expect(notificacao.erro).toHaveBeenCalledWith('A decisão não foi enviada', {
      detalhe: 'Já existe.',
    });
  });

  describe('ao sair', () => {
    const url = () => TestBed.inject(Router).url;

    it('pergunta só se algo foi digitado, e fica se a pessoa desistir', async () => {
      const { harness, preencher } = await abrir();
      await preencher('titulo', 'Título');
      dialogos.confirmar.mockReturnValue(of(false));
      await harness.navigateByUrl('/minhas-acoes');
      expect(url()).toContain('/decisoes/nova');
      dialogos.confirmar.mockReturnValue(of(true));
      await harness.navigateByUrl('/minhas-acoes');
      expect(url()).toBe('/minhas-acoes');
      expect(dialogos.confirmar).toHaveBeenCalledTimes(2);
    });

    it.each([
      ['sem nada digitado', '', '/minhas-acoes', 't'],
      ['só com espaços', '  ', '/minhas-acoes', 't'],
      ['ao sair da conta', 'Título', '/login', null],
      ['ao perder o acesso', 'Título', '/sem-permissao', 't'],
    ])('não pergunta %s', async (_caso, titulo, destino, comToken) => {
      const { harness, preencher } = await abrir('');
      if (titulo) await preencher('titulo', titulo);
      token.mockReturnValue(comToken);
      await harness.navigateByUrl(destino);
      expect(url()).toBe(destino);
      expect(dialogos.confirmar).not.toHaveBeenCalled();
    });
  });

  it('remove e adiciona fontes, renumerando', async () => {
    const { raiz, estavel } = await abrir();
    raiz.querySelector<HTMLElement>('[aria-label="Remover fonte 1"]')!.click();
    await estavel();
    dialogos.abrir.mockReturnValue({ afterClosed: () => of([trecho('t3')]) });
    raiz.querySelector<HTMLElement>('.adicionar')!.click();
    await estavel();
    expect(dialogos.abrir.mock.calls[0]?.[1]).toMatchObject({ vinculados: ['t2'] });
    const titulos = [...raiz.querySelectorAll('app-fonte-vinculada .titulo')];
    expect(titulos.map((titulo) => titulo.textContent?.trim())).toEqual([
      'Ver trecho da fonte 1: Documento t2',
      'Ver trecho da fonte 2: Documento t3',
    ]);
  });

  it('reabre uma decisão rejeitada com todo o texto', async () => {
    service.obter.mockReturnValue(
      of({
        titulo: 'Comprar cimento',
        contexto: 'C',
        alternativas: 'A',
        justificativa: 'J',
        fontes: [],
        consultaOrigemId: null,
      } as unknown as Decisao),
    );
    const { campo } = await abrir('?decisao=d1');
    expect(campo('titulo').value).toBe('Comprar cimento');
    expect(campo('justificativa').value).toBe('J');
  });
});
