import { MIME_DOCX, MIME_PDF } from '@core/models';
import { diasAtras } from '../datas';
import type { LinhaConsulta, LinhaDocumento, LinhaTrecho } from '../tabelas';
import { CONSULTA, DOC, EQUIPE, PESSOA, TRECHO } from './ids';

type DadosDocumento = Pick<
  LinhaDocumento,
  'id' | 'equipeId' | 'titulo' | 'tipo' | 'nomeArquivo' | 'tamanhoBytes' | 'enviadoPorId'
> &
  Partial<LinhaDocumento>;

function documento(dias: number, hora: number, dados: DadosDocumento): LinhaDocumento {
  const criadoEm = diasAtras(dias, hora, 20);
  return {
    status: 'Vigente',
    erroIndexacao: null,
    substituiDocumentoId: null,
    mimeType: dados.nomeArquivo.endsWith('.docx') ? MIME_DOCX : MIME_PDF,
    criadoEm,
    naFilaDesde: 0,
    ...dados,
  };
}

export function criarDocumentos(): LinhaDocumento[] {
  return [
    documento(190, 10, {
      id: DOC.devolucaoV2,
      equipeId: EQUIPE.operacoes,
      titulo: 'Procedimento de devolução de mercadorias (v2)',
      tipo: 'Procedimento',
      status: 'Substituido',
      nomeArquivo: 'devolucao-de-mercadorias-v2.pdf',
      tamanhoBytes: 1_184_000,
      enviadoPorId: PESSOA.sonia,
    }),
    documento(34, 14, {
      id: DOC.devolucaoV3,
      equipeId: EQUIPE.operacoes,
      titulo: 'Procedimento de devolução de mercadorias (v3)',
      tipo: 'Procedimento',
      substituiDocumentoId: DOC.devolucaoV2,
      nomeArquivo: 'devolucao-de-mercadorias-v3.pdf',
      tamanhoBytes: 1_312_000,
      enviadoPorId: PESSOA.renata,
    }),
    documento(120, 9, {
      id: DOC.rotas,
      equipeId: EQUIPE.operacoes,
      titulo: 'Manual de planejamento de rotas',
      tipo: 'Manual',
      nomeArquivo: 'manual-planejamento-de-rotas.pdf',
      tamanhoBytes: 4_870_000,
      enviadoPorId: PESSOA.renata,
    }),
    documento(88, 11, {
      id: DOC.carregamento,
      equipeId: EQUIPE.operacoes,
      titulo: 'Norma de segurança no carregamento',
      tipo: 'Norma',
      nomeArquivo: 'norma-seguranca-carregamento.pdf',
      tamanhoBytes: 962_000,
      enviadoPorId: PESSOA.marcos,
    }),
    documento(9, 16, {
      id: DOC.ata,
      equipeId: EQUIPE.operacoes,
      titulo: 'Ata da reunião mensal de operações',
      tipo: 'Ata',
      erroIndexacao: 'O PDF está protegido por senha. Envie uma cópia sem proteção.',
      nomeArquivo: 'ata-reuniao-mensal-operacoes.pdf',
      tamanhoBytes: 318_000,
      enviadoPorId: PESSOA.renata,
    }),
    documento(150, 15, {
      id: DOC.prazos,
      equipeId: EQUIPE.operacoes,
      titulo: 'Prazos de entrega por região',
      tipo: 'Planilha',
      status: 'Revogado',
      nomeArquivo: 'prazos-de-entrega-por-regiao.docx',
      tamanhoBytes: 204_000,
      enviadoPorId: PESSOA.renata,
    }),
    documento(110, 10, {
      id: DOC.recebimento,
      equipeId: EQUIPE.qualidade,
      titulo: 'Procedimento de inspeção de recebimento',
      tipo: 'Procedimento',
      nomeArquivo: 'inspecao-de-recebimento.pdf',
      tamanhoBytes: 1_540_000,
      enviadoPorId: PESSOA.camila,
    }),
    documento(61, 13, {
      id: DOC.indicadores,
      equipeId: EQUIPE.qualidade,
      titulo: 'Manual de indicadores de qualidade',
      tipo: 'Manual',
      nomeArquivo: 'manual-indicadores-de-qualidade.docx',
      tamanhoBytes: 733_000,
      enviadoPorId: PESSOA.camila,
    }),
    documento(0, 23, {
      id: DOC.naoConformidades,
      equipeId: EQUIPE.qualidade,
      titulo: 'Norma de tratamento de não conformidades',
      tipo: 'Norma',
      nomeArquivo: 'tratamento-de-nao-conformidades.pdf',
      tamanhoBytes: 1_026_000,
      enviadoPorId: PESSOA.camila,
      // Entra na fila junto com a página, para a indexação ser vista acontecendo.
      naFilaDesde: Date.now(),
    }),
    documento(30, 10, {
      id: DOC.obras,
      equipeId: EQUIPE.obras,
      titulo: 'Manual do diário de obra',
      tipo: 'Manual',
      nomeArquivo: 'manual-diario-de-obra.pdf',
      tamanhoBytes: 890_000,
      enviadoPorId: PESSOA.beatriz,
    }),
  ];
}

export function criarTrechos(): LinhaTrecho[] {
  const { operacoes, qualidade, obras } = EQUIPE;
  return [
    trecho(
      TRECHO.devolucaoV2Prazo,
      DOC.devolucaoV2,
      operacoes,
      3,
      'O cliente pode solicitar a devolução em até 10 dias corridos após o recebimento da mercadoria.',
      'O prazo para pedir a devolução é de 10 dias corridos.',
    ),
    trecho(
      TRECHO.devolucaoPrazo,
      DOC.devolucaoV3,
      operacoes,
      4,
      'O cliente pode solicitar a devolução em até 7 dias corridos após o recebimento da mercadoria. Pedidos fora desse prazo dependem de autorização da direção da equipe.',
      'O prazo para pedir a devolução é de 7 dias corridos após o recebimento; depois disso, é preciso autorização da direção.',
    ),
    trecho(
      TRECHO.devolucaoTriagem,
      DOC.devolucaoV3,
      operacoes,
      6,
      'Toda mercadoria devolvida passa por triagem em até 24 horas da chegada. O conferente registra o estado da embalagem e define se o item volta ao estoque, segue para reparo ou é descartado.',
      'A mercadoria devolvida deve passar por triagem em até 24 horas da chegada, com registro do estado da embalagem.',
    ),
    trecho(
      TRECHO.devolucaoFotos,
      DOC.devolucaoV3,
      operacoes,
      7,
      'Avarias, mesmo leves, exigem ao menos três fotos anexadas ao registro da devolução. Sem elas, o seguro não cobre o prejuízo.',
      'Toda avaria exige ao menos três fotos no registro, porque sem elas o seguro não cobre o prejuízo.',
    ),
    trecho(
      TRECHO.rotasCorte,
      DOC.rotas,
      operacoes,
      12,
      'O corte de rotas ocorre às 17h. Pedidos confirmados depois desse horário entram no planejamento do dia seguinte, salvo cargas refrigeradas.',
      'O corte de rotas é às 17h; o que chega depois entra no planejamento do dia seguinte, exceto cargas refrigeradas.',
    ),
    trecho(
      TRECHO.rotasReplanejar,
      DOC.rotas,
      operacoes,
      18,
      'Atrasos superiores a 40 minutos obrigam o replanejamento da rota e o aviso aos clientes das próximas três paradas.',
      'Um atraso acima de 40 minutos obriga a replanejar a rota e avisar os clientes das próximas três paradas.',
    ),
    trecho(
      TRECHO.carregamentoPeso,
      DOC.carregamento,
      operacoes,
      5,
      'O peso máximo por doca é de 12 toneladas. Acima disso, o carregamento deve ser dividido em duas docas ou em dois turnos.',
      'Cada doca suporta até 12 toneladas; acima disso, o carregamento precisa ser dividido.',
    ),
    trecho(
      TRECHO.carregamentoConferencia,
      DOC.carregamento,
      operacoes,
      9,
      'Cargas de alto valor são conferidas por duas pessoas antes do lacre. Os dois nomes ficam registrados no romaneio.',
      'Cargas de alto valor exigem conferência por duas pessoas antes do lacre, com os nomes no romaneio.',
    ),
    trecho(
      TRECHO.prazosRegiao,
      DOC.prazos,
      operacoes,
      1,
      'Entregas na região Sul têm prazo de 3 dias úteis; no Nordeste, 6 dias úteis.',
      'O prazo de entrega é de 3 dias úteis no Sul e 6 no Nordeste.',
    ),
    trecho(
      TRECHO.recebimentoAmostra,
      DOC.recebimento,
      qualidade,
      3,
      'A inspeção de recebimento avalia uma amostra de 5% dos volumes, com mínimo de três. Se houver uma falha, a amostra sobe para 20%.',
      'A inspeção de recebimento avalia 5% dos volumes, no mínimo três; com uma falha, a amostra sobe para 20%.',
    ),
    trecho(
      TRECHO.recebimentoTemperatura,
      DOC.recebimento,
      qualidade,
      8,
      'Cargas refrigeradas devem chegar entre 2 °C e 8 °C. A temperatura é medida em três pontos antes da descarga.',
      'Cargas refrigeradas devem chegar entre 2 °C e 8 °C, com a temperatura medida em três pontos antes da descarga.',
    ),
    trecho(
      TRECHO.indicadoresMeta,
      DOC.indicadores,
      qualidade,
      6,
      'A meta mensal de avarias é de até 0,8% dos volumes movimentados. O indicador é fechado no terceiro dia útil do mês seguinte.',
      'A meta mensal do indicador de avarias é de até 0,8% dos volumes movimentados.',
    ),
    trecho(
      TRECHO.naoConformidadesPrazo,
      DOC.naoConformidades,
      qualidade,
      4,
      'Toda não conformidade deve ter causa registrada em até 5 dias úteis e plano de ação aprovado em até 10.',
      'A causa de uma não conformidade deve ser registrada em até 5 dias úteis, e o plano de ação aprovado em até 10.',
    ),
    trecho(
      TRECHO.obrasDiario,
      DOC.obras,
      obras,
      2,
      'O diário de obra é preenchido ao fim de cada turno pelo encarregado.',
      'O encarregado preenche o diário de obra ao fim de cada turno.',
    ),
  ];
}

export function criarConsultas(): LinhaConsulta[] {
  return [
    {
      id: CONSULTA.devolucao,
      usuarioId: PESSOA.diego,
      equipeId: EQUIPE.operacoes,
      pergunta: 'Como funciona a triagem de uma mercadoria devolvida?',
      resposta:
        'A mercadoria devolvida deve passar por triagem em até 24 horas da chegada, com registro do estado da embalagem [1]. Toda avaria exige ao menos três fotos no registro, porque sem elas o seguro não cobre o prejuízo [2].',
      trechoIds: [TRECHO.devolucaoTriagem, TRECHO.devolucaoFotos],
      criadoEm: diasAtras(16, 10, 12),
    },
    {
      id: CONSULTA.reembolso,
      usuarioId: PESSOA.diego,
      equipeId: EQUIPE.operacoes,
      pergunta: 'Qual é o limite de reembolso de combustível?',
      resposta: 'Não encontrei essa informação nos documentos vigentes da equipe.',
      trechoIds: [],
      criadoEm: diasAtras(5, 15, 40),
    },
    {
      id: CONSULTA.corte,
      usuarioId: PESSOA.camila,
      equipeId: EQUIPE.operacoes,
      pergunta: 'Até que horas um pedido entra na rota do mesmo dia?',
      resposta:
        'O corte de rotas é às 17h; o que chega depois entra no planejamento do dia seguinte, exceto cargas refrigeradas [1].',
      trechoIds: [TRECHO.rotasCorte],
      criadoEm: diasAtras(3, 11, 5),
    },
    {
      id: CONSULTA.recebimento,
      usuarioId: PESSOA.paulo,
      equipeId: EQUIPE.qualidade,
      pergunta: 'Qual é a amostra da inspeção de recebimento?',
      resposta:
        'A inspeção de recebimento avalia 5% dos volumes, no mínimo três; com uma falha, a amostra sobe para 20% [1].',
      trechoIds: [TRECHO.recebimentoAmostra],
      criadoEm: diasAtras(4, 9, 30),
    },
  ];
}

function trecho(
  id: string,
  documentoId: string,
  equipeId: string,
  pagina: number,
  conteudo: string,
  afirmacao: string,
): LinhaTrecho {
  return { id, documentoId, equipeId, pagina, conteudo, afirmacao };
}
