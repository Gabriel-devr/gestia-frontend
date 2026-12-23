import {
  type Id,
  TAMANHO_MAXIMO_ARQUIVO,
  TIPOS_ARQUIVO_ACEITOS,
  TIPOS_DOCUMENTO,
  type StatusDocumentoEditavel,
} from '@core/models';
import { agora } from '../banco/datas';
import type { LinhaDocumento } from '../banco/tabelas';
import { maisRecentes, verDocumento } from '../banco/visoes';
import type { Contexto } from '../servidor/contexto';
import { falha, naoEncontrado, obrigatorio, validar } from '../servidor/erros';
import { aceito, rota, type Rota } from '../servidor/roteador';

function daRota(ctx: Contexto, equipeId: Id): LinhaDocumento {
  const documento = ctx.banco.documentos.find(
    (d) => d.id === ctx.param('id') && d.equipeId === equipeId,
  );
  if (!documento) throw naoEncontrado('Este documento');
  return documento;
}

function receber(ctx: Contexto, equipeId: Id, substituiDocumentoId: Id | null): LinhaDocumento {
  const formulario = ctx.formulario();
  const arquivo = formulario.get('arquivo');
  const titulo = formulario.get('titulo');
  const tipo = TIPOS_DOCUMENTO.find((t) => t === formulario.get('tipo'));
  validar({
    arquivo:
      (!(arquivo instanceof File) && 'Escolha um arquivo.') ||
      (arquivo instanceof File &&
        ((!TIPOS_ARQUIVO_ACEITOS.includes(arquivo.type) && 'Envie um arquivo PDF ou DOCX.') ||
          (arquivo.size > TAMANHO_MAXIMO_ARQUIVO && 'O arquivo passa do limite de 20 MB.'))),
    titulo: obrigatorio(titulo, 'Informe o título.'),
    tipo: !tipo && 'Escolha o tipo.',
  });
  if (!(arquivo instanceof File) || typeof titulo !== 'string' || !tipo) {
    throw falha(400, 'Dados inválidos.');
  }
  // A API compara o SHA-256 do conteúdo; aqui, nome e tamanho bastam para simular.
  const duplicado = ctx.banco.documentos.some(
    (d) =>
      d.equipeId === equipeId && d.nomeArquivo === arquivo.name && d.tamanhoBytes === arquivo.size,
  );
  if (duplicado) {
    throw falha(409, 'Este arquivo já foi enviado para a equipe.', 'documento_duplicado');
  }

  const documento: LinhaDocumento = {
    id: ctx.banco.novoId(),
    equipeId,
    titulo: titulo.trim(),
    tipo,
    status: 'Vigente',
    naFilaDesde: Date.now(),
    erroIndexacao: /erro/i.test(arquivo.name)
      ? 'Não foi possível extrair o texto do arquivo.'
      : null,
    substituiDocumentoId,
    nomeArquivo: arquivo.name,
    mimeType: arquivo.type,
    tamanhoBytes: arquivo.size,
    totalPaginas: 1,
    enviadoPorId: ctx.usuario.id,
    criadoEm: agora(),
    arquivo,
  };
  ctx.banco.documentos.push(documento);
  // O mock não lê o arquivo; este trecho deixa o documento ser achado pelo título.
  ctx.banco.trechos.push({
    id: ctx.banco.novoId(),
    documentoId: documento.id,
    equipeId,
    pagina: 1,
    secao: null,
    antes: [],
    depois: [],
    conteudo: `Trecho simulado de "${documento.titulo}". O conteúdo real do arquivo não é lido nos dados de teste.`,
    afirmacao: `O documento "${documento.titulo}" trata deste assunto.`,
  });
  return documento;
}

/** Abre o arquivo enviado na sessão ou, nos documentos de exemplo, um texto com os trechos. */
function criarLink(ctx: Contexto, documento: LinhaDocumento): string {
  const trechos = ctx.banco.trechos
    .filter((t) => t.documentoId === documento.id)
    .map((t) => `Página ${t.pagina}\n${t.conteudo}`);
  const texto = [documento.titulo, ...trechos].join('\n\n');
  return URL.createObjectURL(
    documento.arquivo ?? new Blob([texto], { type: 'text/plain;charset=utf-8' }),
  );
}

export const rotasDocumentos: Rota[] = [
  rota('GET', '/equipes/:equipeId/documentos', 'empresa', (ctx) => {
    const equipe = ctx.exigirLeitura();
    return ctx.banco.documentos
      .filter((d) => d.equipeId === equipe.id)
      .map((d) => verDocumento(ctx.banco, d))
      .sort(maisRecentes);
  }),

  rota('POST', '/equipes/:equipeId/documentos', 'empresa', (ctx) => {
    const equipe = ctx.exigirGestao();
    return aceito(verDocumento(ctx.banco, receber(ctx, equipe.id, null)));
  }),

  rota('POST', '/equipes/:equipeId/documentos/:id/substituir', 'empresa', (ctx) => {
    const equipe = ctx.exigirGestao();
    const anterior = daRota(ctx, equipe.id);
    if (anterior.status !== 'Vigente') {
      throw falha(409, 'Só um documento vigente pode ser substituído.');
    }
    const novo = receber(ctx, equipe.id, anterior.id);
    anterior.status = 'Substituido';
    return aceito(verDocumento(ctx.banco, novo));
  }),

  rota('PATCH', '/equipes/:equipeId/documentos/:id/status', 'empresa', (ctx) => {
    const documento = daRota(ctx, ctx.exigirGestao().id);
    const { status } = ctx.corpo<{ status: StatusDocumentoEditavel }>();
    validar({ status: status !== 'Vigente' && status !== 'Revogado' && 'Status inválido.' });
    if (documento.status === 'Substituido') {
      throw falha(409, 'Este documento já foi substituído por uma nova versão.');
    }
    documento.status = status ?? documento.status;
    return verDocumento(ctx.banco, documento);
  }),

  rota('GET', '/equipes/:equipeId/documentos/:id/arquivo', 'empresa', (ctx) => ({
    url: criarLink(ctx, daRota(ctx, ctx.exigirLeitura().id)),
  })),
];
