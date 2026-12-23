import type { EquipeDaSessao } from '@core/auth/auth.service';
import { estaNoItem, montarMenu, telaNaOutraEquipe } from './menus';

const equipe = (papel: EquipeDaSessao['papel'], equipeId = 'e1'): EquipeDaSessao => ({
  equipeId,
  nome: 'Compras',
  papel,
  totalMembros: 11,
});
const rotulos = (...args: Parameters<typeof montarMenu>) =>
  montarMenu(...args).flatMap((g) => g.itens.map((i) => i.rotulo));

describe('menu por papel', () => {
  it('o Diretor vê a gestão da equipe', () => {
    expect(rotulos('Usuario', equipe('Diretor'))).toEqual([
      'Painel',
      'Assistente',
      'Documentos',
      'Decisões',
      'Ações',
      'Relatórios',
      'Equipes',
      'Minhas ações',
      'Minhas decisões',
    ]);
  });

  it('o Colaborador vê só o assistente e o que é dele', () => {
    expect(rotulos('Usuario', equipe('Colaborador'))).toEqual([
      'Assistente',
      'Minhas ações',
      'Minhas decisões',
    ]);
    expect(rotulos('Usuario', null)).toEqual(['Minhas ações']);
  });

  it('o SuperAdmin não vê nada das empresas além do cadastro', () => {
    expect(rotulos('SuperAdmin', null)).toEqual(['Empresas']);
  });

  it('o detalhe da decisão pertence a Minhas decisões para o Colaborador', () => {
    const itens = montarMenu('Usuario', equipe('Colaborador')).flatMap((g) => g.itens);
    const ativo = itens.filter((i) => estaNoItem('/equipes/e1/decisoes/d1', i));
    expect(ativo.map((i) => i.rotulo)).toEqual(['Minhas decisões']);
  });
});

describe('troca de equipe', () => {
  const menu = montarMenu('Usuario', equipe('Colaborador', 'e2'));

  it.each([
    ['/equipes/e1/assistente/c1', '/equipes/e2/assistente'],
    ['/equipes/e1/relatorios', 'inicio'],
    ['/equipes/e1/decisoes/d1', 'inicio'],
    ['/sem-permissao', 'inicio'],
    ['/minhas-acoes', null],
  ])('de %s vai para %s', (caminho, destino) => {
    expect(telaNaOutraEquipe(caminho, menu, 'e2')).toBe(destino);
  });
});
