import { noDesign } from '../datas';
import type { LinhaDecisao } from '../tabelas';
import { CONSULTA, DECISAO, EQUIPE, guid, PESSOA, TRECHO } from './ids';

/** Dia e hora no design: `['2026-12-14', '10:30']`. */
type Momento = [data: string, horario?: string];

type Proposta = Pick<
  LinhaDecisao,
  'titulo' | 'contexto' | 'alternativas' | 'justificativa' | 'propostaPorId' | 'trechoIds'
> & { em: Momento; consultaOrigemId?: string };

interface Avaliacao {
  status: 'Aprovada' | 'Rejeitada';
  em: Momento;
  comentario?: string;
}

export function criarDecisoes(): LinhaDecisao[] {
  return [...deCompras(), ...doJuridico(), ...deProjetos()];
}

function deCompras(): LinhaDecisao[] {
  const decisao = daEquipe(EQUIPE.compras, PESSOA.beatriz);
  return [
    decisao(DECISAO.aditivosAoJuridico, {
      titulo: 'Encaminhar aditivos acima de R$ 50 mil ao Jurídico',
      contexto:
        'Recebemos três aditivos neste mês, e a equipe teve dúvida sobre quem aprova cada um. O da Construtora Vale Norte é de R$ 82 mil.',
      alternativas:
        'Enviar todo aditivo ao Jurídico, ou enviar só os acima de R$ 50 mil, como prevê a política.',
      justificativa:
        'A política vigente exige revisão do Jurídico acima de R$ 50 mil. Abaixo disso, o gestor aprova e a compra não atrasa.',
      propostaPorId: PESSOA.rafael,
      em: ['2026-12-22', '14:32'],
      trechoIds: [TRECHO.aditivoGestor, TRECHO.aditivoJuridico],
      consultaOrigemId: CONSULTA.aditivo,
    }),
    decisao(
      DECISAO.cimentoAnual,
      {
        titulo: 'Comprar cimento por contrato anual',
        contexto:
          'Compramos cimento toda semana, com preços diferentes. No último trimestre, o consumo médio foi de 320 sacos por mês.',
        alternativas:
          'Continuar comprando por demanda, ou fechar um contrato de 12 meses com um fornecedor.',
        justificativa:
          'O consumo é constante, e a política permite contrato anual para itens de uso contínuo.',
        propostaPorId: PESSOA.rafael,
        em: ['2026-12-14', '10:10'],
        trechoIds: [TRECHO.consumoContinuo, TRECHO.consumoCimento],
        consultaOrigemId: CONSULTA.cimento,
      },
      {
        status: 'Rejeitada',
        em: ['2026-12-16', '11:20'],
        comentario:
          'Falta comparar com a compra por demanda. Inclua as cotações dos três fornecedores e proponha de novo.',
      },
    ),
    decisao(
      DECISAO.tresCotacoes,
      {
        titulo: 'Exigir três cotações acima de R$ 10 mil',
        contexto: 'Parte das compras acima de R$ 10 mil foi fechada com uma única cotação.',
        alternativas:
          'Manter a cotação única para fornecedores antigos, ou exigir três cotações em todos os casos.',
        justificativa:
          'A política já prevê três cotações, e a comparação ajuda a negociar o preço.',
        propostaPorId: PESSOA.rafael,
        em: ['2026-12-07', '16:05'],
        trechoIds: [TRECHO.tresCotacoes],
      },
      {
        status: 'Aprovada',
        em: ['2026-12-09', '09:30'],
        comentario: 'Aprovado. Vale a partir de janeiro.',
      },
    ),
    decisao(
      DECISAO.prazoDeEntrega,
      {
        titulo: 'Padronizar o prazo de entrega em 15 dias úteis',
        contexto: 'Cada pedido saía com um prazo diferente, e a obra não conseguia se planejar.',
        alternativas: 'Negociar o prazo a cada pedido, ou adotar o prazo do procedimento.',
        justificativa: 'O procedimento de recebimento já usa 15 dias úteis como referência.',
        propostaPorId: PESSOA.rafael,
        em: ['2026-11-23', '14:00'],
        trechoIds: [TRECHO.prazoEntrega],
      },
      { status: 'Aprovada', em: ['2026-11-24', '10:15'] },
    ),
    decisao(
      DECISAO.aditivosValeNorte,
      {
        titulo: 'Encaminhar aditivos da Vale Norte',
        contexto: 'A Construtora Vale Norte pediu um aditivo de R$ 82 mil no contrato da Obra Sul.',
        alternativas: 'Aprovar pelo gestor do contrato, ou enviar ao Jurídico.',
        justificativa: 'O valor passa de R$ 50 mil, então a política pede o parecer do Jurídico.',
        propostaPorId: PESSOA.tiago,
        em: ['2026-12-10', '11:00'],
        trechoIds: [TRECHO.aditivoJuridico],
      },
      {
        status: 'Aprovada',
        em: ['2026-12-11', '09:10'],
        comentario: 'Aprovado. Envie nesta semana.',
      },
    ),
    decisao(
      DECISAO.pedidoDeAditivo,
      {
        titulo: 'Padronizar o pedido de aditivo',
        contexto: 'Os pedidos chegam por e-mail, sem o impacto no valor do contrato.',
        alternativas: 'Manter o e-mail livre, ou usar um modelo com os campos obrigatórios.',
        justificativa: 'O procedimento já pede a justificativa técnica e o impacto no valor total.',
        propostaPorId: PESSOA.joao,
        em: ['2026-12-03', '15:25'],
        trechoIds: [TRECHO.aditivoGestor],
      },
      {
        status: 'Aprovada',
        em: ['2026-12-04', '10:40'],
        comentario: 'Aprovado. O Rafael prepara o modelo.',
      },
    ),
  ];
}

function doJuridico(): LinhaDecisao[] {
  const decisao = daEquipe(EQUIPE.juridico, PESSOA.marina);
  return [
    decisao(DECISAO.parecerParaMulta, {
      titulo: 'Exigir parecer para contratos com multa acima de 10%',
      contexto:
        'Dois contratos deste semestre foram assinados com multa de 15% e 20% sem passar pelo Jurídico. O Procedimento de Gestão de Contratos não diz o que fazer nesses casos.',
      alternativas:
        'Limitar a multa a 10% em todos os contratos. Pedir parecer só acima de R$ 50 mil, qualquer que seja a multa.',
      justificativa:
        'O Manual de Cláusulas já pede parecer acima de 10%. Falta tornar isso obrigatório antes da assinatura.',
      propostaPorId: PESSOA.camila,
      em: ['2026-12-21', '16:20'],
      trechoIds: [TRECHO.multaRescisoria, TRECHO.parecerAnexado],
    }),
    decisao(DECISAO.arquivarAditivos, {
      titulo: 'Arquivar aditivos assinados em até 2 dias úteis',
      contexto: 'Aditivos assinados em novembro só entraram na base semanas depois.',
      alternativas: 'Arquivar uma vez por mês. Deixar o prazo a critério de cada gestor.',
      justificativa: 'O procedimento já prevê 2 dias úteis, e a consulta fica confiável.',
      propostaPorId: PESSOA.lucas,
      em: ['2026-12-18', '11:45'],
      trechoIds: [TRECHO.arquivamento],
    }),
    // Proposta pela única diretora da equipe: serve para ver a avaliação bloqueada.
    decisao(DECISAO.revisarMinuta, {
      titulo: 'Revisar a minuta padrão de contrato em janeiro',
      contexto:
        'A minuta atual é de janeiro de 2026 e ainda não prevê assinatura digital, aprovada neste mês.',
      alternativas: 'Fazer um anexo só para assinatura digital. Esperar a revisão geral de julho.',
      justificativa:
        'O Manual de Cláusulas já prevê uma revisão por ano, em janeiro. Fazer tudo junto evita dois modelos em uso.',
      propostaPorId: PESSOA.marina,
      em: ['2026-12-17', '10:05'],
      trechoIds: [TRECHO.revisaoDaMinuta],
    }),
    decisao(
      DECISAO.assinaturaDigital,
      {
        titulo: 'Adotar assinatura digital em todos os contratos',
        contexto: 'A coleta de assinaturas em papel leva, em média, nove dias.',
        alternativas:
          'Manter o papel nos contratos acima de R$ 50 mil. Usar só com fornecedores novos.',
        justificativa: 'A assinatura eletrônica tem o mesmo valor e reduz a espera para um dia.',
        propostaPorId: PESSOA.camila,
        em: ['2026-12-14', '09:50'],
        trechoIds: [TRECHO.assinaturaEletronica, TRECHO.parecerAnexado],
      },
      {
        status: 'Aprovada',
        em: ['2026-12-16', '15:10'],
        comentario: 'Aprovado. Começamos pelos contratos novos.',
      },
    ),
    decisao(
      DECISAO.gestorPorContrato,
      {
        titulo: 'Definir gestor para cada contrato ativo',
        contexto: 'Onze contratos ativos estão sem gestor registrado no sistema.',
        alternativas: 'Deixar a gestão com o Jurídico. Nomear só nos contratos acima de R$ 50 mil.',
        justificativa:
          'O procedimento pede um gestor em todo contrato, e sem ele os prazos vencem.',
        propostaPorId: PESSOA.paula,
        em: ['2026-12-08', '14:35'],
        trechoIds: [TRECHO.gestorNomeado],
      },
      {
        status: 'Aprovada',
        em: ['2026-12-10', '10:00'],
        comentario: 'Aprovado. Quero a lista completa ainda neste ano.',
      },
    ),
    decisao(
      DECISAO.pareceresNaBase,
      {
        titulo: 'Guardar pareceres na base da equipe',
        contexto: 'Os pareceres ficam no e-mail de quem escreveu e se perdem quando alguém sai.',
        alternativas: 'Manter uma pasta na rede. Guardar só os pareceres de contratos grandes.',
        justificativa: 'Na base, o assistente encontra o parecer e cita a página.',
        propostaPorId: PESSOA.lucas,
        em: ['2026-12-02', '10:20'],
        trechoIds: [TRECHO.arquivamento],
      },
      {
        status: 'Aprovada',
        em: ['2026-12-03', '16:45'],
        comentario: 'Aprovado. Use o modelo de parecer.',
      },
    ),
    decisao(
      guid(621),
      {
        titulo: 'Dispensar parecer em aditivos de prazo',
        contexto: 'Metade dos aditivos do trimestre só mudou a data de entrega.',
        alternativas: 'Manter o parecer em todos os aditivos.',
        justificativa: 'Sem mudança de valor, o parecer costuma repetir o anterior.',
        propostaPorId: PESSOA.paula,
        em: ['2026-11-23', '13:30'],
        trechoIds: [TRECHO.aditivoJuridicoPolitica],
      },
      {
        status: 'Rejeitada',
        em: ['2026-11-25', '11:00'],
        comentario: 'Aditivo de prazo também muda obrigações. O parecer continua.',
      },
    ),
    decisao(
      guid(622),
      {
        titulo: 'Renovar contratos automaticamente',
        contexto: 'Três contratos venceram antes de a renovação ficar pronta.',
        alternativas: 'Avisar o gestor 60 dias antes do vencimento.',
        justificativa: 'A renovação automática evita que o serviço pare.',
        propostaPorId: PESSOA.lucas,
        em: ['2026-11-05', '09:40'],
        trechoIds: [TRECHO.gestorNomeado],
      },
      {
        status: 'Rejeitada',
        em: ['2026-11-09', '17:05'],
        comentario: 'Toda renovação precisa de revisão do preço e da multa.',
      },
    ),
    // Completam as 12 aprovadas da lista.
    ...antigas.map(([titulo, proponente, proposta, avaliacao, contexto, justificativa], i) =>
      decisao(
        guid(630 + i),
        {
          titulo,
          contexto,
          alternativas: 'Manter como está.',
          justificativa,
          propostaPorId: PESSOA[proponente],
          em: [proposta],
          trechoIds: [TRECHO.gestorNomeado],
        },
        { status: 'Aprovada', em: [avaliacao, '15:00'] },
      ),
    ),
  ];
}

const antigas: [string, keyof typeof PESSOA, string, string, string, string][] = [
  [
    'Avisar o gestor 60 dias antes do vencimento',
    'paula',
    '2026-11-10',
    '2026-11-12',
    'Três contratos venceram sem aviso neste semestre.',
    'Dois meses bastam para renegociar ou cotar de novo.',
  ],
  [
    'Usar a mesma cláusula de proteção de dados em todas as minutas',
    'daniela',
    '2026-10-20',
    '2026-10-22',
    'Há quatro redações diferentes em uso.',
    'Uma só redação simplifica a revisão e reduz o risco.',
  ],
  [
    'Concentrar as notificações extrajudiciais no Jurídico',
    'igor',
    '2026-10-06',
    '2026-10-07',
    'Cada área envia as próprias notificações, sem registro central.',
    'O Jurídico guarda o comprovante e controla o prazo de resposta.',
  ],
  [
    'Pedir seguro-garantia em obras acima de R$ 500 mil',
    'camila',
    '2026-09-15',
    '2026-09-17',
    'Uma obra parou neste ano sem garantia contratada.',
    'O seguro cobre a conclusão se a construtora deixar a obra.',
  ],
  [
    'Numerar os contratos por ano e equipe',
    'bruno',
    '2026-08-25',
    '2026-08-26',
    'Contratos diferentes têm o mesmo número em planilhas separadas.',
    'A numeração única evita confundir contratos.',
  ],
  [
    'Revisar as procurações a cada seis meses',
    'renata',
    '2026-08-04',
    '2026-08-06',
    'Duas procurações de pessoas que saíram continuavam válidas.',
    'A revisão semestral encontra o problema a tempo.',
  ],
  [
    'Registrar o motivo de cada rescisão',
    'lucas',
    '2026-07-14',
    '2026-07-16',
    'Não sabemos por que contratos parecidos terminam antes do prazo.',
    'Com o motivo registrado, a próxima negociação começa melhor.',
  ],
  [
    'Padronizar o índice de reajuste no IPCA',
    'igor',
    '2026-06-16',
    '2026-06-18',
    'Contratos do mesmo fornecedor usam índices diferentes.',
    'O manual já adota o IPCA como padrão.',
  ],
  [
    'Exigir duas testemunhas nos contratos em papel',
    'bruno',
    '2026-05-19',
    '2026-05-20',
    'Parte dos contratos foi arquivada sem testemunhas.',
    'Com duas testemunhas, o contrato pode ser cobrado diretamente.',
  ],
];

function deProjetos(): LinhaDecisao[] {
  const decisao = daEquipe(EQUIPE.projetos, PESSOA.andre);
  const padrao = { alternativas: 'Manter como está.' };
  return [
    decisao(guid(651), {
      ...padrao,
      titulo: 'Conferir a lista de materiais antes de cada compra',
      contexto: 'A lista da Obra Sul mudou duas vezes depois do pedido.',
      justificativa: 'A conferência evita comprar o que saiu do projeto.',
      propostaPorId: PESSOA.fabio,
      em: ['2026-12-16', '09:20'],
      trechoIds: [TRECHO.revisaoDeMateriais],
    }),
    decisao(guid(652), {
      ...padrao,
      titulo: 'Antecipar a medição da Obra Sul',
      contexto: 'O fechamento de dezembro cai no recesso.',
      justificativa: 'Medir antes do recesso mantém o pagamento em dia.',
      propostaPorId: guid(143),
      em: ['2026-12-14', '15:15'],
      trechoIds: [TRECHO.medicaoMensal],
    }),
    decisao(
      guid(653),
      {
        ...padrao,
        titulo: 'Compatibilizar os projetos toda semana',
        contexto: 'Dois conflitos entre estrutura e hidráulica só apareceram na obra.',
        justificativa: 'A revisão semanal encontra o conflito ainda no papel.',
        propostaPorId: guid(145),
        em: ['2026-12-09', '10:30'],
        trechoIds: [TRECHO.revisaoDeMateriais],
      },
      { status: 'Aprovada', em: ['2026-12-10', '14:00'], comentario: 'Aprovado. Às segundas.' },
    ),
    decisao(
      guid(654),
      {
        ...padrao,
        titulo: 'Publicar o cronograma revisado às sextas-feiras',
        contexto: 'Cada área trabalhava com uma versão do cronograma.',
        justificativa: 'Um dia fixo deixa claro qual versão vale.',
        propostaPorId: PESSOA.fabio,
        em: ['2026-12-03', '11:10'],
        trechoIds: [TRECHO.medicaoMensal],
      },
      { status: 'Aprovada', em: ['2026-12-04', '09:00'] },
    ),
  ];
}

/** Quem avalia é sempre a direção da equipe. */
function daEquipe(equipeId: string, avaliadaPorId: string) {
  return (id: string, proposta: Proposta, avaliacao?: Avaliacao): LinhaDecisao => {
    const { em, consultaOrigemId = null, ...campos } = proposta;
    return {
      ...campos,
      id,
      equipeId,
      consultaOrigemId,
      criadoEm: noDesign(...em),
      status: avaliacao?.status ?? 'AguardandoAprovacao',
      avaliadaPorId: avaliacao ? avaliadaPorId : null,
      avaliadaEm: avaliacao ? noDesign(...avaliacao.em) : null,
      comentarioAvaliacao: avaliacao?.comentario ?? null,
    };
  };
}
