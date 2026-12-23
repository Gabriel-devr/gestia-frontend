import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuthService } from '@core/auth/auth.service';
import type { UsuarioDaEmpresa } from '@core/models';
import { DialogosDeEquipe } from '@shared/equipes/dialogos-de-equipe';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { Dialogos } from '@shared/ui/dialogo/dialogos';
import { NEVER, of, throwError } from 'rxjs';
import { UsuariosService } from './data-access/usuarios.service';
import { Usuarios } from './usuarios';

const usuario = (id: string, nome: string, mais: Partial<UsuarioDaEmpresa> = {}) => ({
  id,
  nome,
  email: `${id}@x.com.br`,
  papelSistema: 'Usuario' as const,
  ativo: true,
  criadoEm: '2026-01-08T12:00:00Z',
  equipes: [],
  ...mais,
});
const HELENA = usuario('helena', 'Helena Prado', { papelSistema: 'Admin' });
const FABIO = usuario('fabio', 'Fábio Moura');
const EDU = usuario('edu', 'Eduardo Pires', { ativo: false });

describe('Usuarios', () => {
  const service = { listar: vi.fn(), alterarSituacao: vi.fn() };
  const equipes = signal<unknown[]>([{}]);
  const dialogos = { cadastrarMembro: vi.fn(), redefinirSenha: vi.fn(), criarEquipe: vi.fn() };
  let confirmacao: { titulo: string; executar: () => unknown } | undefined;

  async function criar() {
    TestBed.configureTestingModule({
      providers: [
        { provide: NotificacaoService, useValue: { sucesso: vi.fn() } },
        { provide: UsuariosService, useValue: service },
        { provide: DialogosDeEquipe, useValue: dialogos },
        {
          provide: Dialogos,
          useValue: {
            confirmar: (dados: typeof confirmacao) => ((confirmacao = dados), of(false)),
          },
        },
        {
          provide: AuthService,
          useValue: {
            encerrada: NEVER,
            equipes,
            usuario: signal({ id: 'helena', organizacaoNome: 'Aurora' }),
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(Usuarios);
    await fixture.whenStable();
    const tela = fixture.nativeElement as HTMLElement;
    return {
      tela,
      estavel: () => fixture.whenStable(),
      linhas: () => [...tela.querySelectorAll('tbody tr')].map((l) => l.textContent),
      clicar: async (texto: string) => {
        [...tela.querySelectorAll('button')].find((b) => b.textContent.trim() === texto)!.click();
        await fixture.whenStable();
      },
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
    confirmacao = undefined;
    equipes.set([{}]);
    service.listar.mockReturnValue(of([EDU, FABIO, HELENA]));
  });

  it('não oferece ações na linha de quem está usando', async () => {
    const { tela } = await criar();
    const [, fabio, helena] = [...tela.querySelectorAll('tbody tr')];
    expect(fabio!.querySelectorAll('button')).toHaveLength(2);
    expect(helena!.querySelectorAll('button')).toHaveLength(0);
    expect(helena!.textContent).toContain('Você');
  });

  it('busca sem acento e, sem resultado, deixa limpar', async () => {
    const { linhas, buscar, tela, clicar } = await criar();
    await buscar('fabio');
    expect(linhas()).toHaveLength(1);
    await buscar('zzz');
    expect(tela.textContent).toContain('Nenhum usuário encontrado');
    await clicar('Limpar busca');
    expect(linhas()).toHaveLength(3);
  });

  it('ao cadastrar, limpa os filtros e mostra a pessoa', async () => {
    const muitos = Array.from({ length: 9 }, (_, i) => usuario(`u${i}`, `Ana ${i}`));
    service.listar.mockReturnValue(of([...muitos, HELENA]));
    dialogos.cadastrarMembro.mockReturnValue(of(usuario('caio', 'Caio Martins')));
    const { linhas, buscar, clicar } = await criar();
    await buscar('ana');
    await clicar('Cadastrar membro');
    expect(linhas().some((l) => l.includes('Caio Martins'))).toBe(true);
  });

  it('confirma antes de desativar e troca a linha quando a API responde', async () => {
    service.alterarSituacao.mockReturnValue(of({ ...FABIO, ativo: false }));
    const { linhas, clicar, estavel } = await criar();
    await clicar('Desativar');
    expect(confirmacao?.titulo).toBe('Desativar Fábio Moura?');
    expect(service.alterarSituacao).not.toHaveBeenCalled();

    (confirmacao!.executar() as ReturnType<typeof of>).subscribe();
    await estavel();
    expect(service.alterarSituacao).toHaveBeenCalledWith('fabio', false);
    expect(linhas()[1]).toContain('Inativo');
  });

  it('na empresa nova, leva a criar a primeira equipe antes de cadastrar', async () => {
    service.listar.mockReturnValue(of([HELENA]));
    equipes.set([]);
    const { tela } = await criar();
    expect(tela.textContent).toContain('Só você por aqui');
    expect(tela.textContent).toContain('Criar equipe');
    expect(tela.textContent).not.toContain('Cadastrar membro');
  });

  it('na falha, tenta de novo', async () => {
    service.listar.mockReturnValueOnce(throwError(() => new Error('500')));
    const { tela, linhas, clicar } = await criar();
    expect(tela.textContent).toContain('Os usuários não carregaram');
    await clicar('Tentar de novo');
    expect(linhas()).toHaveLength(3);
  });
});
