import { noDesign } from '../datas';
import type { LinhaConsulta, LinhaPergunta, LinhaTrecho } from '../tabelas';
import { responder } from '../resposta';
import { CONSULTA, EQUIPE, PESSOA, TRECHO } from './ids';

const { compras, juridico, projetos } = EQUIPE;

const ADITIVO = 'Quem aprova um aditivo de contrato?';
const DIARIA = 'Qual é o limite de diária em viagem internacional?';
const COTACOES = 'Quantas cotações uma compra acima de R$ 10 mil exige?';
const CIMENTO = 'Compra de cimento por contrato anual é permitida?';

export function criarPerguntas(): LinhaPergunta[] {
  return [
    sugestao(compras, ADITIVO, [TRECHO.aditivoGestor, TRECHO.aditivoJuridico]),
    sugestao(compras, 'Qual é o prazo do Jurídico para emitir parecer?', [TRECHO.aditivoJuridico]),
    sugestao(compras, COTACOES, [TRECHO.tresCotacoes]),
    {
      ...sugestao(compras, CIMENTO, [TRECHO.consumoContinuo, TRECHO.consumoCimento]),
      sugerida: false,
    },
    { ...sugestao(compras, DIARIA, []), sugerida: false },
    sugestao(juridico, 'Quando uma multa rescisória precisa de parecer?', [TRECHO.multaRescisoria]),
    sugestao(juridico, 'Contrato assinado eletronicamente é válido?', [
      TRECHO.assinaturaEletronica,
    ]),
    sugestao(juridico, 'Quem precisa ser nomeado antes de assinar um contrato?', [
      TRECHO.gestorNomeado,
    ]),
    sugestao(projetos, 'Até quando a medição da obra é fechada?', [TRECHO.medicaoMensal]),
    sugestao(projetos, 'Quando conferir a lista de materiais?', [TRECHO.revisaoDeMateriais]),
  ];
}

/** As quatro perguntas do histórico do Rafael no design. */
export function criarConsultas(trechos: LinhaTrecho[]): LinhaConsulta[] {
  const perguntas = criarPerguntas();
  const consulta = (id: string, pergunta: string, criadoEm: string): LinhaConsulta => {
    const trechoIds = perguntas.find((p) => p.pergunta === pergunta)?.trechoIds ?? [];
    return {
      id,
      usuarioId: PESSOA.rafael,
      equipeId: compras,
      pergunta,
      resposta: responder(trechoIds, trechos),
      trechoIds,
      criadoEm,
    };
  };
  return [
    consulta(CONSULTA.aditivo, ADITIVO, noDesign('2026-12-22', '14:20')),
    consulta(CONSULTA.diaria, DIARIA, noDesign('2026-12-22', '10:05')),
    consulta(CONSULTA.cotacoes, COTACOES, noDesign('2026-12-17', '15:40')),
    consulta(CONSULTA.cimento, CIMENTO, noDesign('2026-12-14', '09:15')),
  ];
}

function sugestao(equipeId: string, pergunta: string, trechoIds: string[]): LinhaPergunta {
  return { equipeId, pergunta, trechoIds, sugerida: true };
}
