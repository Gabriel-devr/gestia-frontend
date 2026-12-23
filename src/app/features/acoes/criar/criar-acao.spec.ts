import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { EMPTY, of, throwError } from 'rxjs';
import { AcoesService } from '../data-access/acoes.service';
import { CriarAcao } from './criar-acao';

describe('CriarAcao', () => {
  const service = {
    responsaveis: () =>
      of([
        { usuarioId: 'u1', nome: 'Camila Duarte', ativo: true },
        { usuarioId: 'u2', nome: 'Ex-colega', ativo: false },
      ]),
    decisoesAprovadas: () => of([{ id: 'd1', titulo: 'Exigir parecer' }]),
    criar: vi.fn(),
  };
  const fechar = vi.fn();

  async function abrir(decisaoId?: string) {
    vi.resetAllMocks();
    TestBed.configureTestingModule({
      providers: [
        { provide: AcoesService, useValue: service },
        { provide: MAT_DIALOG_DATA, useValue: { equipeId: 'e1', decisaoId } },
        {
          provide: MatDialogRef,
          useValue: { close: fechar, backdropClick: () => EMPTY, keydownEvents: () => EMPTY },
        },
      ],
    });
    const fixture = TestBed.createComponent(CriarAcao);
    document.body.append(fixture.nativeElement as HTMLElement);
    await fixture.whenStable();
    const raiz = fixture.nativeElement as HTMLElement;
    const digitar = (seletor: string, valor: string) => {
      const campo = raiz.querySelector<HTMLInputElement>(seletor)!;
      campo.value = valor;
      campo.dispatchEvent(new Event('input'));
    };
    const escolherPessoa = async () => {
      raiz
        .querySelector<HTMLElement>('[formcontrolname=responsavelId] .mat-mdc-select-trigger')!
        .click();
      await fixture.whenStable();
      const opcoes = [...document.querySelectorAll<HTMLElement>('mat-option')];
      const nomes = opcoes.map((opcao) => opcao.textContent.trim());
      opcoes[0]!.click();
      await fixture.whenStable();
      return nomes;
    };
    const enviar = async () => {
      raiz.querySelector('form')!.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
    };
    return { raiz, digitar, escolherPessoa, enviar };
  }

  afterEach(() => (document.body.innerHTML = ''));

  it('explica o que falta e não aceita prazo no passado', async () => {
    const { raiz, digitar, enviar } = await abrir();
    digitar('[type=date]', '2020-01-01');
    await enviar();
    expect(raiz.textContent).toContain('Escreva o que precisa ser feito.');
    expect(raiz.textContent).toContain('Escolha quem cuida da ação.');
    expect(raiz.textContent).toContain('Use uma data a partir de hoje.');
    expect(service.criar).not.toHaveBeenCalled();
  });

  it('cria a ação da decisão escolhida, só com gente ativa como opção', async () => {
    const { digitar, escolherPessoa, enviar } = await abrir('d1');
    service.criar.mockReturnValue(of({ id: 'nova' }));
    digitar('[formcontrolname=titulo]', '  Atualizar a lista ');
    digitar('[type=date]', '2999-01-15');
    expect(await escolherPessoa()).toEqual(['Camila Duarte']);
    await enviar();
    expect(service.criar).toHaveBeenCalledWith('e1', {
      titulo: 'Atualizar a lista',
      descricao: '',
      responsavelId: 'u1',
      prazo: '2999-01-15',
      decisaoId: 'd1',
    });
    expect(fechar).toHaveBeenCalledWith({ id: 'nova' });
  });

  it('mostra no campo o erro que vem da API', async () => {
    const { raiz, digitar, escolherPessoa, enviar } = await abrir();
    service.criar.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 400,
            error: { title: 'Dados inválidos.', errors: { prazo: ['Prazo recusado.'] } },
          }),
      ),
    );
    digitar('[formcontrolname=titulo]', 'Atualizar a lista');
    digitar('[type=date]', '2999-01-15');
    await escolherPessoa();
    await enviar();
    expect(service.criar.mock.calls[0]![1]).not.toHaveProperty('decisaoId');
    expect(raiz.textContent).toContain('Prazo recusado.');
    expect(fechar).not.toHaveBeenCalled();
  });
});
