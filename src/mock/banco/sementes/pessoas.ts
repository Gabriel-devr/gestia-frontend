import type { PapelEquipe } from '@core/models';
import { noDesign } from '../datas';
import type { LinhaUsuario, LinhaVinculo } from '../tabelas';
import { EQUIPE, guid, ORG, PESSOA } from './ids';

/** Senha de todas as contas fictícias. */
export const SENHA_PADRAO = 'gestia123';

type Entrada = [equipeId: string, papel: PapelEquipe, entrouEm: string];

interface PessoaDaSemente {
  id: string;
  nome: string;
  criadoEm: string;
  equipes: Entrada[];
}

const { juridico, compras, projetos } = EQUIPE;

/** Aparecem pelo nome em alguma tela do design, ou existem para testar um papel. */
const DO_DESIGN: PessoaDaSemente[] = [
  pessoa(PESSOA.marina, 'Marina Couto', [
    [juridico, 'Diretor', '2025-01-10'],
    // Dirige o Jurídico e colabora nas outras duas.
    [compras, 'Colaborador', '2025-03-03'],
    [projetos, 'Colaborador', '2025-06-09'],
  ]),
  pessoa(PESSOA.beatriz, 'Beatriz Lemos', [[compras, 'Diretor', '2025-01-09']]),
  pessoa(PESSOA.andre, 'André Sales', [[projetos, 'Diretor', '2025-01-09']]),
  pessoa(PESSOA.rafael, 'Rafael Nunes', [
    [compras, 'Colaborador', '2025-02-17'],
    [projetos, 'Colaborador', '2025-08-11'],
  ]),
  pessoa(PESSOA.bruno, 'Bruno Teixeira', [[juridico, 'Colaborador', '2025-08-04']]),
  pessoa(PESSOA.camila, 'Camila Duarte', [[juridico, 'Colaborador', '2025-02-10']]),
  pessoa(PESSOA.daniela, 'Daniela Rocha', [[juridico, 'Colaborador', '2026-06-01']]),
  pessoa(PESSOA.igor, 'Igor Santana', [[juridico, 'Colaborador', '2025-03-17']]),
  pessoa(PESSOA.lucas, 'Lucas Ferraz', [
    [juridico, 'Colaborador', '2025-02-10'],
    [projetos, 'Colaborador', '2025-04-07'],
  ]),
  pessoa(PESSOA.paula, 'Paula Reis', [[juridico, 'Colaborador', '2025-05-12']]),
  pessoa(PESSOA.renata, 'Renata Alves', [[juridico, 'Colaborador', '2026-03-02']]),
  pessoa(PESSOA.fabio, 'Fábio Moura', [[projetos, 'Colaborador', '2025-01-20']]),
  pessoa(PESSOA.tiago, 'Tiago Moraes', [[compras, 'Colaborador', '2025-02-03']]),
  pessoa(PESSOA.joao, 'João Paiva', [[compras, 'Colaborador', '2025-04-14']]),
  pessoa(PESSOA.vitor, 'Vitor Sampaio', [], '2026-12-07'),
];

/** Completam as equipes até os 11 membros de Compras e os 23 de Engenharia de Projetos. */
const DEMAIS: PessoaDaSemente[] = [
  ...completar(130, compras, [
    ['Iara Campos', '2025-02-24'],
    ['Larissa Pinto', '2025-05-05'],
    ['Marcelo Vieira', '2025-07-01'],
    ['Nádia Freitas', '2025-09-15'],
    ['Otávio Brandão', '2026-01-12'],
    ['Simone Braga', '2026-04-22'],
  ]),
  ...completar(140, projetos, [
    ['Hugo Tavares', '2025-01-27'],
    ['Ícaro Bento', '2025-02-05'],
    ['Jéssica Lopes', '2025-02-12'],
    ['Jorge Amaro', '2025-03-10'],
    ['Karina Vidal', '2025-03-24'],
    ['Leandro Souza', '2025-04-02'],
    ['Lívia Barreto', '2025-04-28'],
    ['Luana Siqueira', '2025-05-19'],
    ['Mateus Rangel', '2025-06-02'],
    ['Milena Castro', '2025-06-23'],
    ['Natália Cruz', '2025-07-14'],
    ['Paulo Estrela', '2025-08-18'],
    ['Priscila Gomes', '2025-09-08'],
    ['Rodrigo Lacerda', '2025-10-20'],
    ['Sabrina Melo', '2026-01-19'],
    ['Sérgio Luz', '2026-02-23'],
    ['Thaís Nogueira', '2026-05-04'],
    ['Wagner Prado', '2026-08-10'],
  ]),
];

export function criarUsuarios(): LinhaUsuario[] {
  const { aurora, bosque, delta } = ORG;
  const admin = { papelSistema: 'Admin' } as const;
  return [
    usuario(PESSOA.carlos, null, 'Carlos Mendes', 'gestia', '2025-01-06', {
      papelSistema: 'SuperAdmin',
    }),
    usuario(PESSOA.helena, aurora, 'Helena Prado', 'aurora', '2025-01-08', admin),
    ...[...DO_DESIGN, ...DEMAIS].map((p) => usuario(p.id, aurora, p.nome, 'aurora', p.criadoEm)),
    usuario(PESSOA.eduardo, aurora, 'Eduardo Pires', 'aurora', '2025-01-13', { ativo: false }),
    usuario(PESSOA.silvia, aurora, 'Sílvia Ramos', 'aurora', '2025-03-17', { ativo: false }),
    usuario(PESSOA.nelson, bosque, 'Nelson Prates', 'bosque', '2026-05-19', admin),
    usuario(PESSOA.patricia, delta, 'Patrícia Duarte', 'delta', '2025-07-22', admin),
  ];
}

export function criarVinculos(): LinhaVinculo[] {
  const atuais = [...DO_DESIGN, ...DEMAIS].flatMap((p) =>
    p.equipes.map(([equipeId, papel, entrouEm]) => ({
      equipeId,
      usuarioId: p.id,
      papel,
      entrouEm: noDesign(entrouEm),
      saiuEm: null,
    })),
  );
  return [
    ...atuais,
    {
      equipeId: compras,
      usuarioId: PESSOA.eduardo,
      papel: 'Colaborador',
      entrouEm: noDesign('2025-01-13'),
      saiuEm: noDesign('2026-09-30'),
    },
  ];
}

function pessoa(id: string, nome: string, equipes: Entrada[], criadoEm?: string): PessoaDaSemente {
  return { id, nome, equipes, criadoEm: criadoEm ?? equipes[0]?.[2] ?? '2025-01-08' };
}

function completar(
  primeiroId: number,
  equipeId: string,
  pessoas: [nome: string, entrouEm: string][],
): PessoaDaSemente[] {
  return pessoas.map(([nome, entrouEm], i) =>
    pessoa(guid(primeiroId + i), nome, [[equipeId, 'Colaborador', entrouEm]]),
  );
}

/** "Fábio Moura" na Aurora vira `fabio.moura@aurora.com.br`. */
function emailDe(nome: string, dominio: string): string {
  const semAcentos = nome.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  return `${semAcentos.replace(/\s+/g, '.')}@${dominio}.com.br`;
}

function usuario(
  id: string,
  organizacaoId: string | null,
  nome: string,
  dominio: string,
  criadoEm: string,
  outros: Partial<LinhaUsuario> = {},
): LinhaUsuario {
  return {
    id,
    organizacaoId,
    nome,
    email: emailDe(nome, dominio),
    senha: SENHA_PADRAO,
    papelSistema: 'Usuario',
    ativo: true,
    criadoEm: noDesign(criadoEm),
    ...outros,
  };
}
