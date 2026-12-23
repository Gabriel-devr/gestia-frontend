import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { DialogosDeEquipe } from '@shared/equipes/dialogos-de-equipe';
import { NEVER, of, throwError } from 'rxjs';
import { PainelEmpresaService } from './data-access/painel-empresa.service';
import { PainelDaEmpresa } from './painel-empresa';

const TOTAIS = {
  usuarios: 5,
  equipes: 2,
  documentos: 60,
  documentosNoMes: 9,
  consultasNoMes: 3,
  decisoesNoMes: 1,
};
const DOCUMENTO = {
  id: 'd1',
  equipeId: 'e1',
  equipeNome: 'Jurídico',
  titulo: 'Manual',
  tipo: 'Manual',
  erroIndexacao: 'O PDF está protegido por senha.',
  criadoEm: '2026-12-18T12:00:00Z',
};

describe('PainelDaEmpresa', () => {
  async function criar(resposta: unknown) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: PainelEmpresaService, useValue: { obter: () => resposta } },
        { provide: DialogosDeEquipe, useValue: {} },
        {
          provide: AuthService,
          useValue: {
            encerrada: NEVER,
            usuario: signal({ nome: 'Helena Prado', organizacaoNome: 'Aurora' }),
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(PainelDaEmpresa);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('mostra equipe e motivo de cada documento com erro, com o atalho', async () => {
    const tela = await criar(of({ totais: TOTAIS, documentosComErro: [DOCUMENTO] }));
    expect(tela.textContent).toContain('1 documento falhou na indexação');
    const linha = tela.querySelector('tbody tr')!;
    expect(linha.textContent).toContain('Jurídico');
    expect(linha.textContent).toContain('protegido por senha');
    expect(linha.querySelector('a')?.getAttribute('href')).toBe(
      '/equipes/e1/documentos?busca=Manual',
    );
  });

  it('sem erros, diz isso no lugar da tabela', async () => {
    const tela = await criar(of({ totais: TOTAIS, documentosComErro: [] }));
    expect(tela.querySelector('table')).toBeNull();
    expect(tela.textContent).toContain('Nenhum documento com erro');
  });

  it('na empresa nova, convida a criar a primeira equipe', async () => {
    const tela = await criar(of({ totais: { ...TOTAIS, equipes: 0 }, documentosComErro: [] }));
    expect(tela.querySelector('h1')?.textContent).toContain('Boas-vindas, Helena');
    expect(tela.textContent).toContain('Criar equipe');
  });

  it('na falha, oferece tentar de novo', async () => {
    const tela = await criar(throwError(() => new Error('500')));
    expect(tela.textContent).toContain('O painel não carregou');
    expect(tela.textContent).toContain('Tentar de novo');
  });
});
