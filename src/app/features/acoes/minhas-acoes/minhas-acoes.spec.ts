import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import type { Acao } from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import type { OpcoesToast } from '@core/notificacoes/toast';
import { MudarStatusDaAcao } from '@shared/data-access/mudar-status-da-acao';
import { paraDataSemHora } from '@shared/util/datas';
import { of, Subject, throwError } from 'rxjs';
import type { Mock } from 'vitest';
import { AcoesService } from '../data-access/acoes.service';
import { MinhasAcoes } from './minhas-acoes';

function dataEm(dias: number): string {
  const data = new Date();
  data.setDate(data.getDate() + dias);
  return paraDataSemHora(data);
}

const pessoa = { id: 'p1', nome: 'Rafael Nunes' };
const acao = (id: string, dias: number, dados: Partial<Acao> = {}): Acao => ({
  id,
  equipeId: 'e1',
  equipeNome: 'Compras',
  titulo: `Ação ${id}`,
  descricao: '',
  decisao: null,
  responsavel: pessoa,
  criadaPor: pessoa,
  prazo: dataEm(dias),
  status: 'Aberta',
  concluidaEm: null,
  criadoEm: new Date().toISOString(),
  ...dados,
});

describe('MinhasAcoes', () => {
  const service = { listarMinhas: vi.fn() };
  let salvar: Mock<MudarStatusDaAcao['salvar']>;
  const notificacao = { sucesso: vi.fn<(titulo: string, opcoes: OpcoesToast) => void>() };

  beforeEach(() => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        { provide: AcoesService, useValue: service },
        { provide: NotificacaoService, useValue: notificacao },
      ],
    });
    salvar = vi.spyOn(TestBed.inject(MudarStatusDaAcao), 'salvar');
  });

  async function abrir() {
    const fixture = TestBed.createComponent(MinhasAcoes);
    await fixture.whenStable();
    const raiz = fixture.nativeElement as HTMLElement;
    const escolher = async (rotulo: string) => {
      raiz.querySelector<HTMLElement>('app-seletor-status button')!.click();
      await fixture.whenStable();
      const opcoes = [...document.querySelectorAll<HTMLElement>('[role=menuitemradio]')];
      opcoes.find((opcao) => opcao.textContent?.includes(rotulo))!.click();
      await fixture.whenStable();
    };
    return { fixture, raiz, escolher };
  }

  it('mostra só o que está em aberto, no grupo do prazo', async () => {
    service.listarMinhas.mockReturnValue(
      of([acao('1', -3), acao('2', 60), acao('3', -1, { status: 'Concluida' })]),
    );
    const { raiz } = await abrir();
    const titulos = [...raiz.querySelectorAll('h2')].map((h2) => h2.textContent);
    expect(titulos).toEqual(['Atrasadas', 'Depois']);
    expect(raiz.textContent).not.toContain('Ação 3');
  });

  it('atualiza a linha na hora, tira da contagem e permite desfazer', async () => {
    const original = acao('1', -3);
    const resposta = new Subject<Acao>();
    service.listarMinhas.mockReturnValue(of([original]));
    salvar.mockReturnValue(resposta);
    const { fixture, raiz, escolher } = await abrir();

    await escolher('Concluída');
    expect(salvar).toHaveBeenCalledWith(expect.objectContaining({ id: '1' }), 'Concluida');
    expect(raiz.querySelector('app-linha-acao')?.textContent).toContain('Concluída hoje');
    expect(raiz.querySelector('header')?.textContent).toContain('0');
    expect(notificacao.sucesso).not.toHaveBeenCalled();

    resposta.next({ ...original, status: 'Concluida', concluidaEm: new Date().toISOString() });
    resposta.complete();
    expect(notificacao.sucesso.mock.calls[0]?.[0]).toBe('Ação concluída');

    salvar.mockReturnValue(of(original));
    notificacao.sucesso.mock.calls[0]?.[1].acao?.executar();
    await fixture.whenStable();
    expect(salvar).toHaveBeenLastCalledWith(expect.objectContaining({ id: '1' }), 'Aberta');
    expect(raiz.textContent).toContain('Venceu há 3 dias');
  });

  it('volta ao status anterior se a API recusar', async () => {
    service.listarMinhas.mockReturnValue(of([acao('1', -3)]));
    salvar.mockReturnValue(throwError(() => new Error()));
    const { raiz, escolher } = await abrir();
    await escolher('Em andamento');
    expect(raiz.querySelector('app-seletor-status button')?.textContent).toContain('Aberta');
    expect(notificacao.sucesso).not.toHaveBeenCalled();
  });

  it('oferece tentar de novo quando a lista não chega', async () => {
    service.listarMinhas.mockReturnValueOnce(throwError(() => new Error()));
    const { fixture, raiz } = await abrir();
    expect(raiz.textContent).toContain('Suas ações não carregaram');
    service.listarMinhas.mockReturnValue(of([]));
    raiz.querySelector<HTMLElement>('app-estado-erro button')!.click();
    await fixture.whenStable();
    expect(raiz.textContent).toContain('Nenhuma ação no seu nome');
  });
});
