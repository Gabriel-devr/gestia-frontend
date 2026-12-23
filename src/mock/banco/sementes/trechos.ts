import type { LinhaTrecho } from '../tabelas';
import { DOC, EQUIPE, TRECHO } from './ids';

const { compras, juridico, projetos, jardins } = EQUIPE;

const ADITIVO_ATE_50_MIL =
  'Aditivos de até R$ 50.000,00 podem ser aprovados diretamente pelo gestor do contrato, dispensada a revisão jurídica.';
const ADITIVO_ACIMA_DE_50_MIL =
  'Aditivos com valor superior a R$ 50.000,00 serão submetidos ao Jurídico, que terá até 5 (cinco) dias úteis para emitir parecer.';
const REGISTRO_DO_ADITIVO =
  'O gestor registra o aditivo no sistema de contratos, com a justificativa técnica e o impacto no valor total.';
const ARQUIVAMENTO = 'O aditivo assinado é arquivado em até 2 dias úteis.';

export function criarTrechos(): LinhaTrecho[] {
  return [
    {
      id: TRECHO.aditivoGestor,
      documentoId: DOC.comprasContratos,
      equipeId: compras,
      pagina: 4,
      secao: 'passo 7',
      antes: ['7. Aprovação de aditivos.', REGISTRO_DO_ADITIVO],
      conteudo: ADITIVO_ATE_50_MIL,
      depois: [
        'Acima desse valor, aplica-se a Política de Compras vigente. O gestor anexa o parecer do Jurídico antes da assinatura.',
        '8. Arquivamento',
        ARQUIVAMENTO,
      ],
      afirmacao: 'O gestor do contrato aprova aditivos de até R$ 50 mil, sem revisão jurídica.',
    },
    {
      id: TRECHO.aditivoJuridico,
      documentoId: DOC.comprasPolitica,
      equipeId: compras,
      pagina: 12,
      secao: 'seção 4.3',
      antes: ['4.3 Aditivos contratuais.'],
      conteudo: ADITIVO_ACIMA_DE_50_MIL,
      depois: ['O prazo começa a contar quando o pedido chega completo, com a minuta do aditivo.'],
      afirmacao:
        'Acima desse valor, o aditivo vai para o Jurídico, que tem até 5 dias úteis para emitir parecer.',
    },
    {
      id: TRECHO.tresCotacoes,
      documentoId: DOC.comprasPolitica,
      equipeId: compras,
      pagina: 9,
      secao: 'seção 3.2',
      antes: ['3.2 Cotações.'],
      conteudo:
        'Compras acima de R$ 10.000,00 exigem ao menos três cotações registradas no processo.',
      depois: ['A dispensa de cotação depende de justificativa aprovada pela direção da equipe.'],
      afirmacao:
        'Uma compra acima de R$ 10 mil exige ao menos três cotações registradas no processo.',
    },
    {
      id: TRECHO.consumoContinuo,
      documentoId: DOC.comprasPolitica,
      equipeId: compras,
      pagina: 7,
      secao: 'seção 2.5',
      antes: ['2.5 Itens de consumo contínuo.'],
      conteudo:
        'Itens de consumo contínuo podem ser contratados por até 12 meses, mediante cotação com três fornecedores.',
      depois: ['O contrato informa a quantidade mensal prevista e o índice de reajuste.'],
      afirmacao:
        'Sim. Itens de consumo contínuo podem ter contrato de até 12 meses, com cotação de três fornecedores.',
    },
    {
      id: TRECHO.consumoCimento,
      documentoId: DOC.comprasAtaNovembro,
      equipeId: compras,
      pagina: 2,
      secao: 'item 3',
      antes: ['3. Consumo de materiais.'],
      conteudo: 'O consumo médio de cimento foi de 320 sacos por mês no último trimestre.',
      depois: ['A equipe vai comparar a compra semanal com um contrato anual.'],
      afirmacao: 'O consumo médio de cimento foi de 320 sacos por mês no último trimestre.',
    },
    {
      id: TRECHO.prazoEntrega,
      documentoId: DOC.comprasRecebimento,
      equipeId: compras,
      pagina: 3,
      secao: 'passo 2',
      antes: ['2. Prazo de entrega.'],
      conteudo:
        'Sem prazo definido no pedido, o fornecedor entrega o material em até 15 dias úteis.',
      depois: ['O atraso é registrado na avaliação do fornecedor.'],
      afirmacao: 'Sem prazo definido no pedido, a entrega é em até 15 dias úteis.',
    },

    {
      id: TRECHO.multaRescisoria,
      documentoId: DOC.juridicoClausulas,
      equipeId: juridico,
      pagina: 9,
      secao: 'cláusula 4',
      antes: [
        '4. Cláusulas de multa',
        'Toda minuta informa a multa por rescisão e por atraso, sempre em percentual do valor total do contrato.',
      ],
      conteudo:
        'Multas rescisórias acima de 10% do valor do contrato dependem de parecer prévio do Jurídico.',
      depois: [
        'O parecer é pedido antes da assinatura. Multas por atraso seguem o limite legal e não precisam de parecer.',
        '5. Reajuste',
        'O índice de reajuste padrão é o IPCA acumulado em 12 meses.',
      ],
      afirmacao: 'Multas rescisórias acima de 10% do contrato dependem de parecer do Jurídico.',
    },
    {
      id: TRECHO.assinaturaEletronica,
      documentoId: DOC.juridicoClausulas,
      equipeId: juridico,
      pagina: 5,
      secao: 'cláusula 2',
      antes: ['2. Assinatura do contrato'],
      conteudo: 'A assinatura eletrônica qualificada tem o mesmo valor da assinatura em papel.',
      depois: ['As duas partes usam certificado digital válido na data da assinatura.'],
      afirmacao: 'O Manual de Cláusulas já aceita contrato assinado eletronicamente.',
    },
    {
      id: TRECHO.revisaoDaMinuta,
      documentoId: DOC.juridicoClausulas,
      equipeId: juridico,
      pagina: 2,
      secao: 'cláusula 1',
      antes: ['1. Minuta padrão'],
      conteudo: 'A minuta padrão é revisada uma vez por ano, em janeiro.',
      depois: ['Mudanças fora dessa data dependem da direção do Jurídico.'],
      afirmacao: 'A minuta padrão é revisada uma vez por ano, em janeiro.',
    },
    {
      id: TRECHO.parecerAnexado,
      documentoId: DOC.juridicoContratos,
      equipeId: juridico,
      pagina: 4,
      secao: 'passo 7',
      antes: ['7. Aprovação de aditivos.', REGISTRO_DO_ADITIVO],
      conteudo: 'O gestor anexa o parecer do Jurídico antes da assinatura.',
      depois: ['8. Arquivamento', ARQUIVAMENTO],
      afirmacao: 'O gestor anexa o parecer do Jurídico antes da assinatura.',
    },
    {
      id: TRECHO.gestorNomeado,
      documentoId: DOC.juridicoContratos,
      equipeId: juridico,
      pagina: 2,
      secao: 'passo 1',
      antes: ['1. Gestor do contrato.'],
      conteudo: 'Todo contrato tem um gestor nomeado antes da assinatura.',
      depois: ['O nome do gestor fica registrado no sistema de contratos.'],
      afirmacao: 'O procedimento pede um gestor nomeado antes da assinatura.',
    },
    {
      id: TRECHO.arquivamento,
      documentoId: DOC.juridicoContratos,
      equipeId: juridico,
      pagina: 5,
      secao: 'passo 8',
      antes: ['8. Arquivamento.'],
      conteudo: ARQUIVAMENTO,
      depois: ['Os pareceres seguem o mesmo prazo.'],
      afirmacao: 'O aditivo assinado é arquivado em até 2 dias úteis.',
    },
    {
      id: TRECHO.aditivoJuridicoPolitica,
      documentoId: DOC.juridicoPolitica,
      equipeId: juridico,
      pagina: 12,
      secao: 'seção 4.3',
      antes: ['4.3 Aditivos contratuais.'],
      conteudo: ADITIVO_ACIMA_DE_50_MIL,
      depois: [],
      afirmacao:
        'Aditivos acima de R$ 50 mil vão para o Jurídico, que tem até 5 dias úteis para emitir parecer.',
    },
    {
      id: TRECHO.aditivoJuridico2025,
      documentoId: DOC.juridicoPolitica2025,
      equipeId: juridico,
      pagina: 11,
      secao: 'seção 4.3',
      antes: ['4.3 Aditivos contratuais.'],
      conteudo: 'Aditivos com valor superior a R$ 30.000,00 serão submetidos ao Jurídico.',
      depois: [],
      afirmacao: 'Aditivos acima de R$ 30 mil vão para o Jurídico.',
    },

    {
      id: TRECHO.revisaoDeMateriais,
      documentoId: DOC.projetosMateriais,
      equipeId: projetos,
      pagina: 3,
      secao: 'item 2',
      antes: ['2. Revisão da lista.'],
      conteudo: 'A lista de materiais é conferida com o memorial a cada revisão do projeto.',
      depois: [],
      afirmacao: 'A lista de materiais é conferida com o memorial a cada revisão do projeto.',
    },
    {
      id: TRECHO.medicaoMensal,
      documentoId: DOC.projetosMedicao,
      equipeId: projetos,
      pagina: 6,
      secao: 'passo 3',
      antes: ['3. Fechamento da medição.'],
      conteudo: 'A medição da obra é fechada até o quinto dia útil do mês seguinte.',
      depois: [],
      afirmacao: 'A medição da obra é fechada até o quinto dia útil do mês seguinte.',
    },
    {
      id: TRECHO.podaInverno,
      documentoId: DOC.jardinsPoda,
      equipeId: jardins,
      pagina: 8,
      secao: 'capítulo 3',
      antes: ['3. Poda de inverno.'],
      conteudo: 'A poda de formação é feita entre junho e agosto.',
      depois: [],
      afirmacao: 'A poda de formação é feita entre junho e agosto.',
    },
  ];
}
