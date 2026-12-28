import type {
  Acao,
  Consulta,
  Decisao,
  Documento,
  EquipeDetalhe,
  EquipeDoUsuario,
  EquipeResumo,
  Id,
  MembroEquipe,
  MinhaEquipe,
  PapelEquipe,
  Relatorio,
  RelatorioResumo,
  StatusIndexacao,
  TrechoFonte,
  UsuarioDaEmpresa,
} from '@core/models';
import type { BancoMock } from './banco';
import { noMesAtual } from './datas';
import type {
  LinhaAcao,
  LinhaConsulta,
  LinhaDecisao,
  LinhaDocumento,
  LinhaEquipe,
  LinhaRelatorio,
  LinhaUsuario,
  LinhaVinculo,
} from './tabelas';

/** A direção vem antes; dentro de cada papel, por nome. */
const direcaoPrimeiro = (
  a: { papel: PapelEquipe; nome: string },
  b: { papel: PapelEquipe; nome: string },
) =>
  Number(b.papel === 'Diretor') - Number(a.papel === 'Diretor') ||
  a.nome.localeCompare(b.nome, 'pt-BR');

/** Montam as respostas da API a partir das linhas, já com os nomes de equipe e pessoas. */

const SEGUNDOS_PENDENTE = 4;
const SEGUNDOS_ATE_INDEXAR = 12;

/** O tempo decorrido decide o andamento, então não há timer para cancelar nem estado a sincronizar. */
export function statusIndexacao(linha: LinhaDocumento): StatusIndexacao {
  const segundos = (Date.now() - linha.naFilaDesde) / 1000;
  if (segundos < SEGUNDOS_PENDENTE) return 'Pendente';
  if (segundos < (linha.segundosIndexando ?? SEGUNDOS_ATE_INDEXAR)) return 'Processando';
  return linha.erroIndexacao ? 'Erro' : 'Indexado';
}

export function verDocumento(banco: BancoMock, linha: LinhaDocumento): Documento {
  const indexacao = statusIndexacao(linha);
  return {
    id: linha.id,
    equipeId: linha.equipeId,
    equipeNome: banco.nomeDaEquipe(linha.equipeId),
    titulo: linha.titulo,
    tipo: linha.tipo,
    status: linha.status,
    statusIndexacao: indexacao,
    erroIndexacao: indexacao === 'Erro' ? linha.erroIndexacao : null,
    substituiDocumentoId: linha.substituiDocumentoId,
    nomeArquivo: linha.nomeArquivo,
    mimeType: linha.mimeType,
    tamanhoBytes: linha.tamanhoBytes,
    enviadoPor: banco.pessoa(linha.enviadoPorId),
    criadoEm: linha.criadoEm,
  };
}

export function verTrechos(banco: BancoMock, trechoIds: Id[]): TrechoFonte[] {
  return trechoIds.flatMap((id) => {
    const trecho = banco.trechos.find((t) => t.id === id);
    const documento = banco.documentos.find((d) => d.id === trecho?.documentoId);
    if (!trecho || !documento) return [];
    const nova = banco.documentos.find((d) => d.substituiDocumentoId === documento.id);
    return {
      trechoId: trecho.id,
      documentoId: documento.id,
      documentoTitulo: documento.titulo,
      tipo: documento.tipo,
      vigencia: documento.status,
      substituidoPor: nova ? { titulo: nova.titulo, em: nova.criadoEm } : null,
      enviadoPor: banco.pessoa(documento.enviadoPorId),
      enviadoEm: documento.criadoEm,
      pagina: trecho.pagina,
      totalPaginas: documento.totalPaginas,
      secao: trecho.secao,
      trecho: trecho.conteudo,
      antes: trecho.antes,
      depois: trecho.depois,
    };
  });
}

export function verConsulta(banco: BancoMock, linha: LinhaConsulta): Consulta {
  return {
    id: linha.id,
    equipeId: linha.equipeId,
    equipeNome: banco.nomeDaEquipe(linha.equipeId),
    usuario: banco.pessoa(linha.usuarioId),
    pergunta: linha.pergunta,
    resposta: linha.resposta,
    encontrouEvidencia: linha.trechoIds.length > 0,
    citacoes: verTrechos(banco, linha.trechoIds).map((t, i) => ({ ...t, ordem: i + 1 })),
    criadoEm: linha.criadoEm,
  };
}

export function verDecisao(banco: BancoMock, linha: LinhaDecisao): Decisao {
  const { propostaPorId, avaliadaPorId, trechoIds, ...campos } = linha;
  return {
    ...campos,
    equipeNome: banco.nomeDaEquipe(linha.equipeId),
    propostaPor: banco.pessoa(propostaPorId),
    avaliadaPor: avaliadaPorId ? banco.pessoa(avaliadaPorId) : null,
    fontes: verTrechos(banco, trechoIds),
  };
}

export function verAcao(banco: BancoMock, linha: LinhaAcao): Acao {
  const { responsavelId, criadaPorId, decisaoId, ...campos } = linha;
  const decisao = banco.decisoes.find((d) => d.id === decisaoId);
  return {
    ...campos,
    equipeNome: banco.nomeDaEquipe(linha.equipeId),
    decisao: decisao ? { id: decisao.id, titulo: decisao.titulo } : null,
    responsavel: banco.pessoa(responsavelId),
    criadaPor: banco.pessoa(criadaPorId),
  };
}

export function verRelatorioResumo(banco: BancoMock, linha: LinhaRelatorio): RelatorioResumo {
  return {
    id: linha.id,
    equipeId: linha.equipeId,
    equipeNome: banco.nomeDaEquipe(linha.equipeId),
    tipo: linha.tipo,
    periodoInicio: linha.periodoInicio,
    periodoFim: linha.periodoFim,
    geradoPor: banco.pessoa(linha.geradoPorId),
    criadoEm: linha.criadoEm,
  };
}

export function verRelatorio(banco: BancoMock, linha: LinhaRelatorio): Relatorio {
  return {
    ...verRelatorioResumo(banco, linha),
    numeros: linha.numeros,
    conteudoMarkdown: linha.conteudoMarkdown,
    fontes: verTrechos(banco, linha.trechoIds),
  };
}

/** Depende de quem pergunta. As visões que não mostram os membros não precisam dela. */
type PodeRedefinirSenha = (usuarioId: Id) => boolean;
const ninguem: PodeRedefinirSenha = () => false;

export function verMembro(
  banco: BancoMock,
  vinculo: LinhaVinculo,
  podeRedefinirSenha = ninguem,
): MembroEquipe {
  const usuario = banco.usuarios.find((u) => u.id === vinculo.usuarioId);
  return {
    usuarioId: vinculo.usuarioId,
    nome: usuario?.nome ?? 'Pessoa removida',
    email: usuario?.email ?? '',
    papel: vinculo.papel,
    ativo: usuario?.ativo ?? false,
    entrouEm: vinculo.entrouEm,
    podeRedefinirSenha: podeRedefinirSenha(vinculo.usuarioId),
  };
}

export function verMembros(
  banco: BancoMock,
  equipeId: Id,
  podeRedefinirSenha = ninguem,
): MembroEquipe[] {
  return banco.vinculos
    .filter((v) => v.equipeId === equipeId && !v.saiuEm)
    .map((v) => verMembro(banco, v, podeRedefinirSenha))
    .sort(direcaoPrimeiro);
}

export function verEquipe(
  banco: BancoMock,
  linha: LinhaEquipe,
  podeRedefinirSenha = ninguem,
): EquipeDetalhe {
  const membros = verMembros(banco, linha.id, podeRedefinirSenha);
  return {
    id: linha.id,
    nome: linha.nome,
    descricao: linha.descricao,
    ativa: linha.ativa,
    diretores: membros
      .filter((m) => m.papel === 'Diretor')
      .map((m) => ({ id: m.usuarioId, nome: m.nome })),
    totalMembros: membros.length,
    membros,
  };
}

export function verEquipeResumo(banco: BancoMock, linha: LinhaEquipe): EquipeResumo {
  const { id, nome, descricao, ativa, diretores, totalMembros } = verEquipe(banco, linha);
  return { id, nome, descricao, ativa, diretores, totalMembros };
}

export function verEquipesDoUsuario(banco: BancoMock, usuarioId: Id): EquipeDoUsuario[] {
  return banco.vinculos
    .filter((v) => v.usuarioId === usuarioId && !v.saiuEm)
    .map((v) => ({
      equipeId: v.equipeId,
      nome: banco.nomeDaEquipe(v.equipeId),
      papel: v.papel,
    }))
    .sort(direcaoPrimeiro);
}

export function verMinhasEquipes(banco: BancoMock, usuarioId: Id): MinhaEquipe[] {
  return verEquipesDoUsuario(banco, usuarioId).map((equipe) => ({
    ...equipe,
    totalMembros: verMembros(banco, equipe.equipeId).length,
  }));
}

export function verUsuario(banco: BancoMock, linha: LinhaUsuario): UsuarioDaEmpresa {
  return {
    id: linha.id,
    nome: linha.nome,
    email: linha.email,
    papelSistema: linha.papelSistema === 'Admin' ? 'Admin' : 'Usuario',
    ativo: linha.ativo,
    criadoEm: linha.criadoEm,
    equipes: verEquipesDoUsuario(banco, linha.id),
  };
}

/** Compara datas ISO, da mais recente para a mais antiga. */
export const maisRecentes = (a: { criadoEm: string }, b: { criadoEm: string }) =>
  b.criadoEm.localeCompare(a.criadoEm);

export const maisAntigas = (a: { criadoEm: string }, b: { criadoEm: string }) =>
  a.criadoEm.localeCompare(b.criadoEm);

export function consultasNoMes(banco: BancoMock, organizacaoId: Id): number {
  const equipes = new Set(
    banco.equipes.filter((e) => e.organizacaoId === organizacaoId).map((e) => e.id),
  );
  const inicial = banco.organizacoes.find((o) => o.id === organizacaoId)?.usoInicial;
  const daEmpresa = banco.consultas.filter((c) => equipes.has(c.equipeId));
  return (inicial?.consultasNoMes ?? 0) + daEmpresa.filter((c) => noMesAtual(c.criadoEm)).length;
}
