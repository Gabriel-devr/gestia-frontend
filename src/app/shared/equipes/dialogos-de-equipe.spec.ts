import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuthService } from '@core/auth/auth.service';
import type { ProblemDetails } from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { EquipesService } from '@shared/data-access/equipes.service';
import { PessoasService } from '@shared/data-access/pessoas.service';
import { NEVER, of, throwError } from 'rxjs';
import { DialogosDeEquipe } from './dialogos-de-equipe';

const ANA = { id: 'ana', nome: 'Ana Dias', email: 'ana@x.com.br' };
const BIA = { id: 'bia', nome: 'Bia Luz', email: 'bia@x.com.br' };
const SENHA = 'segredo123';

const falha = (problema: ProblemDetails) =>
  throwError(() => new HttpErrorResponse({ status: problema.status, error: problema }));

describe('DialogosDeEquipe', () => {
  const pessoas = { listarParaEquipe: vi.fn(), cadastrar: vi.fn(), redefinirSenha: vi.fn() };
  const equipes = { criar: vi.fn(), adicionarMembro: vi.fn() };
  const notificacao = { sucesso: vi.fn(), erro: vi.fn() };
  const equipesDaSessao = signal<{ equipeId: string; nome: string; papel: string | null }[]>([]);

  const dialogo = () => document.querySelector<HTMLElement>('mat-dialog-container')!;
  const estavel = async () => {
    TestBed.tick();
    await new Promise((r) => setTimeout(r));
    TestBed.tick();
  };
  const digitar = (seletor: string, valor: string) => {
    const campo = dialogo().querySelector<HTMLInputElement>(seletor)!;
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
  };
  const escolher = async (indice: number, opcao: string) => {
    dialogo().querySelectorAll<HTMLElement>('.mat-mdc-select-trigger')[indice]!.click();
    await estavel();
    [...document.querySelectorAll<HTMLElement>('mat-option')]
      .find((o) => o.textContent.includes(opcao))!
      .click();
    await estavel();
  };
  const enviar = async () => {
    dialogo().querySelector('form')!.dispatchEvent(new Event('submit'));
    await estavel();
  };

  beforeEach(() => {
    vi.resetAllMocks();
    pessoas.listarParaEquipe.mockReturnValue(of([ANA, BIA]));
    equipesDaSessao.set([
      { equipeId: 'e1', nome: 'Jurídico', papel: null },
      { equipeId: 'e2', nome: 'Compras', papel: null },
    ]);
    TestBed.configureTestingModule({
      providers: [
        { provide: PessoasService, useValue: pessoas },
        { provide: EquipesService, useValue: equipes },
        { provide: NotificacaoService, useValue: notificacao },
        {
          provide: AuthService,
          useValue: {
            encerrada: NEVER,
            equipes: equipesDaSessao,
            usuario: signal({ id: 'eu' }),
            papelSistema: signal('Admin'),
          },
        },
      ],
    });
  });

  afterEach(() => document.querySelector('.cdk-overlay-container')?.remove());

  describe('cadastrar membro', () => {
    async function preencher() {
      digitar('[formcontrolname=nome]', ' Caio Martins ');
      digitar('[formcontrolname=email]', 'caio@x.com.br');
      digitar('[formcontrolname=senha]', SENHA);
      await escolher(0, 'Compras');
      await escolher(1, 'Diretor');
    }

    it('exige todos os campos', async () => {
      TestBed.inject(DialogosDeEquipe).cadastrarMembro().subscribe();
      await estavel();
      await enviar();

      expect(pessoas.cadastrar).not.toHaveBeenCalled();
      for (const mensagem of [
        'Escreva o nome da pessoa.',
        'Complete o e-mail',
        'Escolha a equipe.',
        'Escolha Diretor ou Colaborador.',
        'Use pelo menos 8 caracteres',
      ]) {
        expect(dialogo().textContent).toContain(mensagem);
      }
    });

    it('avisa que a pessoa já entra e que é preciso repassar a senha, sem mostrá-la', async () => {
      pessoas.cadastrar.mockReturnValue(of({ id: 'c', nome: 'Caio Martins' }));
      const cadastrado = vi.fn();
      TestBed.inject(DialogosDeEquipe).cadastrarMembro().subscribe(cadastrado);
      await estavel();
      await preencher();
      await enviar();

      expect(pessoas.cadastrar).toHaveBeenCalledWith({
        nome: 'Caio Martins',
        email: 'caio@x.com.br',
        equipeId: 'e2',
        papel: 'Diretor',
        senha: SENHA,
      });
      const aviso = JSON.stringify(notificacao.sucesso.mock.calls);
      expect(aviso).toContain('já pode entrar com o e-mail e a senha inicial');
      expect(aviso).toContain('Repasse a senha');
      expect(aviso).not.toContain(SENHA);
      await vi.waitFor(() => expect(cadastrado).toHaveBeenCalled());
    });

    it('mostra no campo que o e-mail já está em uso e continua aberto', async () => {
      pessoas.cadastrar.mockReturnValue(
        falha({ status: 409, title: 'Conflito', codigo: 'email_cadastrado' }),
      );
      TestBed.inject(DialogosDeEquipe).cadastrarMembro().subscribe();
      await estavel();
      await preencher();
      await enviar();
      expect(dialogo().textContent).toContain('Este e-mail já está em uso.');
      expect(notificacao.sucesso).not.toHaveBeenCalled();
    });

    it('só oferece ao Diretor as equipes que ele dirige', async () => {
      equipesDaSessao.set([
        { equipeId: 'e1', nome: 'Jurídico', papel: 'Diretor' },
        { equipeId: 'e2', nome: 'Compras', papel: 'Colaborador' },
      ]);
      TestBed.inject(DialogosDeEquipe).cadastrarMembro().subscribe();
      await estavel();
      expect(dialogo().querySelector('mat-select')?.textContent).toContain('Jurídico');
      dialogo().querySelector<HTMLElement>('.mat-mdc-select-trigger')!.click();
      await estavel();
      expect(document.querySelectorAll('mat-option')).toHaveLength(1);
    });

    it('sem nenhuma equipe, explica o que falta em vez do formulário', async () => {
      equipesDaSessao.set([]);
      TestBed.inject(DialogosDeEquipe).cadastrarMembro().subscribe();
      await estavel();
      expect(dialogo().querySelector('form')).toBeNull();
      expect(dialogo().textContent).toContain('Crie uma equipe primeiro');
    });
  });

  it('redefine a senha sem repeti-la no aviso', async () => {
    pessoas.redefinirSenha.mockReturnValue(of(undefined));
    TestBed.inject(DialogosDeEquipe).redefinirSenha(ANA).subscribe();
    await estavel();
    expect(dialogo().textContent).toContain('ana@x.com.br');
    expect(dialogo().textContent).toContain('A senha atual deixa de funcionar');

    digitar('[formcontrolname=novaSenha]', 'curta');
    await enviar();
    expect(pessoas.redefinirSenha).not.toHaveBeenCalled();

    digitar('[formcontrolname=novaSenha]', SENHA);
    await enviar();
    expect(pessoas.redefinirSenha).toHaveBeenCalledWith('ana', SENHA);
    expect(JSON.stringify(notificacao.sucesso.mock.calls)).not.toContain(SENHA);
  });

  it.each([403, 409])(
    'no %s, mostra o motivo da API no diálogo, que continua aberto',
    async (status) => {
      pessoas.redefinirSenha.mockReturnValue(
        falha({ status, title: 'Recusado', detail: 'Fale com o Admin.' }),
      );
      TestBed.inject(DialogosDeEquipe).redefinirSenha(ANA).subscribe();
      await estavel();
      digitar('[formcontrolname=novaSenha]', SENHA);
      await enviar();
      const alerta = dialogo().querySelector('app-alerta')!;
      expect(alerta.textContent).toContain('A senha não foi redefinida');
      expect(alerta.textContent).toContain('Fale com o Admin.');
      expect(document.activeElement).toBe(alerta);
    },
  );

  describe('criar equipe', () => {
    const marcar = async (indice: number) => {
      dialogo().querySelectorAll<HTMLInputElement>('[type=checkbox]')[indice]!.click();
      await estavel();
    };

    it('envia os escolhidos com o papel de cada um e avisa se ninguém dirige', async () => {
      equipes.criar.mockReturnValue(of({ id: 'n', nome: 'Obras', totalMembros: 2 }));
      TestBed.inject(DialogosDeEquipe).criarEquipe().subscribe();
      await estavel();
      digitar('[formcontrolname=nome]', 'Obras');
      await marcar(0);
      await marcar(1);
      expect(dialogo().textContent).toContain('Sem diretor, ninguém aprova decisões.');
      await escolher(0, 'Diretor');
      expect(dialogo().textContent).not.toContain('Sem diretor');

      await enviar();
      expect(equipes.criar).toHaveBeenCalledWith({
        nome: 'Obras',
        descricao: '',
        membros: [
          { usuarioId: 'ana', papel: 'Diretor' },
          { usuarioId: 'bia', papel: 'Colaborador' },
        ],
      });
    });

    it('mantém marcado quem a busca esconde', async () => {
      TestBed.inject(DialogosDeEquipe).criarEquipe().subscribe();
      await estavel();
      await marcar(0);
      digitar('[type=search]', 'bia');
      await estavel();
      expect(dialogo().textContent).not.toContain('Ana Dias');
      expect(dialogo().textContent).toContain('1 pessoa escolhida');
    });

    it('mostra o nome repetido no campo', async () => {
      equipes.criar.mockReturnValue(
        falha({ status: 409, title: 'Conflito', detail: 'Já existe uma equipe com esse nome.' }),
      );
      TestBed.inject(DialogosDeEquipe).criarEquipe().subscribe();
      await estavel();
      digitar('[formcontrolname=nome]', 'Jurídico');
      await enviar();
      expect(dialogo().querySelector('app-campo')?.textContent).toContain('Já existe uma equipe');
    });

    it('se as pessoas não carregam, ainda deixa criar a equipe', async () => {
      pessoas.listarParaEquipe.mockReturnValue(falha({ status: 500, title: 'Erro' }));
      equipes.criar.mockReturnValue(of({ id: 'n', nome: 'Obras', totalMembros: 0 }));
      TestBed.inject(DialogosDeEquipe).criarEquipe().subscribe();
      await estavel();
      expect(dialogo().textContent).toContain('As pessoas não carregaram');
      digitar('[formcontrolname=nome]', 'Obras');
      await enviar();
      expect(equipes.criar).toHaveBeenCalled();
    });
  });

  it('ao adicionar, não oferece quem já está na equipe', async () => {
    equipes.adicionarMembro.mockReturnValue(of({ usuarioId: 'bia', nome: 'Bia Luz' }));
    TestBed.inject(DialogosDeEquipe)
      .adicionarMembro({ equipe: { id: 'e1', nome: 'Jurídico' }, membros: ['ana'] })
      .subscribe();
    await estavel();
    dialogo().querySelector<HTMLElement>('.mat-mdc-select-trigger')!.click();
    await estavel();
    const opcoes = [...document.querySelectorAll<HTMLElement>('mat-option')];
    expect(opcoes.map((o) => o.textContent.includes('Bia Luz'))).toEqual([true]);
    opcoes[0]!.click();
    await estavel();
    await escolher(1, 'Colaborador');
    await enviar();
    expect(equipes.adicionarMembro).toHaveBeenCalledWith('e1', {
      usuarioId: 'bia',
      papel: 'Colaborador',
    });
  });
});
