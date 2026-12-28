import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import type { MembroEquipe, PapelEquipe } from '@core/models';
import { NotificacaoService } from '@core/notificacoes/notificacao.service';
import { EquipesService } from '@shared/data-access/equipes.service';
import { DialogosDeEquipe } from '@shared/equipes/dialogos-de-equipe';
import { Dialogos } from '@shared/ui/dialogo/dialogos';
import { NEVER, of, throwError } from 'rxjs';
import { DetalheEquipe } from './detalhe-equipe';

const membro = (
  nome: string,
  papel: PapelEquipe,
  ativo = true,
  podeRedefinirSenha = papel === 'Colaborador',
): MembroEquipe => ({
  usuarioId: nome.toLowerCase(),
  nome,
  email: `${nome.toLowerCase()}@x.com.br`,
  papel,
  ativo,
  entrouEm: '2026-01-08T12:00:00Z',
  podeRedefinirSenha,
});

describe('DetalheEquipe', () => {
  const service = { obter: vi.fn(), encerrarVinculo: vi.fn() };
  const confirmar = vi.fn();
  const adicionarMembro = vi.fn();
  const redefinirSenha = vi.fn();
  const recarregar = vi.fn();
  let euId: string;

  async function criar(membros: MembroEquipe[], daDirecao = false) {
    service.obter.mockReturnValue(
      of({ id: 'e1', nome: 'Jurídico', descricao: '', ativa: true, membros }),
    );
    return abrir(daDirecao);
  }

  async function abrir(daDirecao = false) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: EquipesService, useValue: service },
        { provide: Dialogos, useValue: { confirmar } },
        { provide: DialogosDeEquipe, useValue: { adicionarMembro, redefinirSenha } },
        {
          provide: AuthService,
          useValue: { encerrada: NEVER, usuario: () => ({ id: euId }), recarregar },
        },
        { provide: NotificacaoService, useValue: { sucesso: vi.fn() } },
      ],
    });
    const fixture = TestBed.createComponent(DetalheEquipe);
    fixture.componentRef.setInput('equipeId', 'e1');
    fixture.componentRef.setInput('daDirecao', daDirecao);
    await fixture.whenStable();
    const tela = fixture.nativeElement as HTMLElement;
    return {
      tela,
      nomes: () => [...tela.querySelectorAll('tbody .nome')].map((n) => n.textContent.trim()),
      encerrar: async (nome: string) => {
        tela.querySelector<HTMLElement>(`[aria-label="Encerrar vínculo de ${nome}"]`)!.click();
        await fixture.whenStable();
      },
      clicar: async (texto: string) => {
        [...tela.querySelectorAll('button')].find((b) => b.textContent.trim() === texto)!.click();
        await fixture.whenStable();
      },
    };
  }

  beforeEach(() => {
    vi.resetAllMocks();
    euId = 'eu';
    confirmar.mockReturnValue(of(false));
  });

  const aviso = () => (confirmar.mock.lastCall?.[0] as { aviso?: { titulo: string } }).aviso;

  it('avisa ao encerrar o vínculo da única direção ativa', async () => {
    const { encerrar } = await criar([
      membro('Ana', 'Diretor'),
      membro('Bia', 'Diretor', false),
      membro('Caio', 'Colaborador'),
    ]);
    await encerrar('Ana');
    expect(aviso()?.titulo).toBe('Ana é a única pessoa na direção');
    await encerrar('Caio');
    expect(aviso()).toBeUndefined();
  });

  it('não avisa quando outra pessoa também dirige', async () => {
    const { encerrar } = await criar([membro('Ana', 'Diretor'), membro('Bia', 'Diretor')]);
    await encerrar('Ana');
    expect(aviso()).toBeUndefined();
  });

  it('tira a linha de quem saiu e põe quem entrou na ordem da API', async () => {
    confirmar.mockReturnValue(of(true));
    adicionarMembro.mockReturnValue(of(membro('Bia', 'Diretor')));
    const { nomes, encerrar, clicar } = await criar([
      membro('Ana', 'Colaborador'),
      membro('Caio', 'Colaborador'),
    ]);
    await encerrar('Ana');
    expect(nomes()).toEqual(['Caio']);
    await clicar('Adicionar membro');
    expect(nomes()).toEqual(['Bia', 'Caio']);
  });

  it('ao Diretor, oferece a senha só de colaboradores e não deixa editar a equipe', async () => {
    redefinirSenha.mockReturnValue(of());
    const { tela } = await criar(
      [
        membro('Bia', 'Diretor'),
        membro('Caio', 'Colaborador'),
        membro('Davi', 'Colaborador', true, false),
      ],
      true,
    );
    const senha = (nome: string) =>
      tela.querySelector<HTMLElement>(`[aria-label="Redefinir senha de ${nome}"]`)!;
    expect(senha('Bia').getAttribute('aria-disabled')).toBe('true');
    expect(senha('Davi').getAttribute('aria-disabled')).toBe('true');
    senha('Bia').click();
    senha('Davi').click();
    expect(redefinirSenha).not.toHaveBeenCalled();
    senha('Caio').click();
    expect(redefinirSenha).toHaveBeenCalledWith({
      id: 'caio',
      nome: 'Caio',
      email: 'caio@x.com.br',
    });
    expect(tela.textContent).toContain('Cadastrar membro');
    expect(tela.textContent).not.toContain('Editar equipe');
  });

  it('quem encerra o próprio vínculo volta para o início', async () => {
    confirmar.mockReturnValue(of(true));
    recarregar.mockReturnValue(of(null));
    euId = 'ana';
    const { encerrar } = await criar([membro('Ana', 'Diretor'), membro('Bia', 'Diretor')], true);
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    await encerrar('Ana');
    expect(navegar).toHaveBeenCalledWith('/');
  });

  it('mostra a equipe sem membros e a falha', async () => {
    expect((await criar([])).tela.textContent).toContain('Nenhum membro ainda');
    TestBed.resetTestingModule();
    service.obter.mockReturnValue(throwError(() => new Error('500')));
    expect((await abrir()).tela.textContent).toContain('A equipe não carregou');
  });
});
