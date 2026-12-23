import { diasAtras } from '../datas';
import type { LinhaEquipe, LinhaOrganizacao, LinhaUsuario, LinhaVinculo } from '../tabelas';
import { EQUIPE, ORG, PESSOA } from './ids';

/** Senha de todas as contas fictícias. O domínio .example é reservado e não recebe e-mail. */
export const SENHA_PADRAO = 'gestia123';

const SEM_USO = { usuarios: 0, documentos: 0, consultasNoMes: 0 };

export function criarOrganizacoes(): LinhaOrganizacao[] {
  return [
    {
      id: ORG.cedro,
      nome: 'Cedro Logística',
      cnpj: '11.222.333/0001-81',
      status: 'Ativa',
      criadoEm: diasAtras(210),
      usoInicial: SEM_USO,
    },
    {
      id: ORG.aurora,
      nome: 'Aurora Engenharia',
      cnpj: '22.333.444/0001-81',
      status: 'Ativa',
      criadoEm: diasAtras(96),
      usoInicial: { usuarios: 17, documentos: 42, consultasNoMes: 128 },
    },
    {
      id: ORG.valeVerde,
      nome: 'Vale Verde Alimentos',
      cnpj: '33.444.555/0001-81',
      status: 'Suspensa',
      criadoEm: diasAtras(158),
      usoInicial: { usuarios: 8, documentos: 23, consultasNoMes: 0 },
    },
    {
      id: ORG.litoral,
      nome: 'Clínica Litoral',
      cnpj: '44.555.666/0001-81',
      status: 'Ativa',
      criadoEm: diasAtras(12),
      usoInicial: { usuarios: 5, documentos: 6, consultasNoMes: 19 },
    },
  ];
}

export function criarUsuarios(): LinhaUsuario[] {
  const pessoa = (
    id: string,
    organizacaoId: string | null,
    nome: string,
    email: string,
    dias: number,
    outros: Partial<LinhaUsuario> = {},
  ): LinhaUsuario => ({
    id,
    organizacaoId,
    nome,
    email,
    senha: SENHA_PADRAO,
    papelSistema: 'Usuario',
    ativo: true,
    criadoEm: diasAtras(dias),
    ...outros,
  });

  return [
    pessoa(PESSOA.helena, null, 'Helena Prado', 'helena@gestia.example', 240, {
      papelSistema: 'SuperAdmin',
    }),
    pessoa(PESSOA.marcos, ORG.cedro, 'Marcos Teixeira', 'marcos@cedro.example', 210, {
      papelSistema: 'Admin',
    }),
    pessoa(PESSOA.renata, ORG.cedro, 'Renata Lopes', 'renata@cedro.example', 205),
    pessoa(PESSOA.diego, ORG.cedro, 'Diego Martins', 'diego@cedro.example', 180),
    pessoa(PESSOA.camila, ORG.cedro, 'Camila Duarte', 'camila@cedro.example', 172),
    pessoa(PESSOA.paulo, ORG.cedro, 'Paulo Nogueira', 'paulo@cedro.example', 95),
    pessoa(PESSOA.lucas, ORG.cedro, 'Lucas Azevedo', 'lucas@cedro.example', 6),
    pessoa(PESSOA.sonia, ORG.cedro, 'Sônia Barros', 'sonia@cedro.example', 204, { ativo: false }),
    pessoa(PESSOA.beatriz, ORG.aurora, 'Beatriz Amaral', 'beatriz@aurora.example', 96, {
      papelSistema: 'Admin',
    }),
    pessoa(PESSOA.otavio, ORG.valeVerde, 'Otávio Reis', 'otavio@valeverde.example', 158, {
      papelSistema: 'Admin',
    }),
  ];
}

export function criarEquipes(): LinhaEquipe[] {
  return [
    {
      id: EQUIPE.operacoes,
      organizacaoId: ORG.cedro,
      nome: 'Operações',
      descricao: 'Docas, carregamento, rotas e devoluções.',
      ativa: true,
    },
    {
      id: EQUIPE.qualidade,
      organizacaoId: ORG.cedro,
      nome: 'Qualidade',
      descricao: 'Inspeção de recebimento, indicadores e não conformidades.',
      ativa: true,
    },
    {
      id: EQUIPE.obras,
      organizacaoId: ORG.aurora,
      nome: 'Obras',
      descricao: 'Acompanhamento dos canteiros.',
      ativa: true,
    },
  ];
}

export function criarVinculos(): LinhaVinculo[] {
  return [
    vinculo(EQUIPE.operacoes, PESSOA.renata, 'Diretor', 205),
    vinculo(EQUIPE.operacoes, PESSOA.diego, 'Colaborador', 180),
    // Camila colabora em Operações e dirige Qualidade.
    vinculo(EQUIPE.operacoes, PESSOA.camila, 'Colaborador', 172),
    vinculo(EQUIPE.qualidade, PESSOA.camila, 'Diretor', 120),
    vinculo(EQUIPE.qualidade, PESSOA.paulo, 'Colaborador', 95),
    { ...vinculo(EQUIPE.operacoes, PESSOA.sonia, 'Colaborador', 204), saiuEm: diasAtras(40) },
  ];
}

function vinculo(
  equipeId: string,
  usuarioId: string,
  papel: LinhaVinculo['papel'],
  dias: number,
): LinhaVinculo {
  return { equipeId, usuarioId, papel, entrouEm: diasAtras(dias), saiuEm: null };
}
