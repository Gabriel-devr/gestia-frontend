import type { StatusAcao } from '@core/models';
import { diaDoDesign, noDesign } from '../datas';
import type { LinhaAcao } from '../tabelas';
import { ACAO, DECISAO, EQUIPE, PESSOA } from './ids';

interface DadosAcao {
  titulo: string;
  descricao?: string;
  decisaoId?: string;
  responsavelId: string;
  /** Datas do design. */
  prazo: string;
  criadaEm: string;
  concluidaEm?: string;
  status?: StatusAcao;
}

export function criarAcoes(): LinhaAcao[] {
  const compras = daEquipe(EQUIPE.compras, PESSOA.beatriz);
  const juridico = daEquipe(EQUIPE.juridico, PESSOA.marina);
  const projetos = daEquipe(EQUIPE.projetos, PESSOA.andre);

  return [
    compras(ACAO.enviarAditivo, {
      titulo: 'Enviar o aditivo da Vale Norte ao Jurídico',
      descricao: 'Com a minuta e o impacto no valor total.',
      decisaoId: DECISAO.aditivosValeNorte,
      responsavelId: PESSOA.rafael,
      prazo: '2026-12-18',
      criadaEm: '2026-12-11',
    }),
    compras(ACAO.listaDeFornecedores, {
      titulo: 'Atualizar a lista de fornecedores homologados',
      descricao: 'Retirar quem está com a documentação vencida.',
      responsavelId: PESSOA.rafael,
      prazo: '2026-12-21',
      criadaEm: '2026-12-04',
      status: 'EmAndamento',
    }),
    compras(ACAO.cotacoesVergalhoes, {
      titulo: 'Pedir três cotações para o transporte de vergalhões',
      decisaoId: DECISAO.tresCotacoes,
      responsavelId: PESSOA.rafael,
      prazo: '2026-12-23',
      criadaEm: '2026-12-14',
    }),
    projetos(ACAO.materiaisObraSul, {
      titulo: 'Revisar a lista de materiais da Obra Sul',
      descricao: 'Conferir com o memorial enviado neste mês.',
      responsavelId: PESSOA.rafael,
      prazo: '2026-12-24',
      criadaEm: '2026-12-15',
      status: 'EmAndamento',
    }),
    compras(ACAO.calendarioDeRenovacoes, {
      titulo: 'Montar o calendário de renovações de contratos',
      responsavelId: PESSOA.rafael,
      prazo: '2027-01-08',
      criadaEm: '2026-12-16',
    }),
    compras(ACAO.modeloDeJustificativa, {
      titulo: 'Publicar o modelo de justificativa de aditivo',
      decisaoId: DECISAO.pedidoDeAditivo,
      responsavelId: PESSOA.rafael,
      prazo: '2027-01-15',
      criadaEm: '2026-12-04',
    }),
    compras(ACAO.compararFretes, {
      titulo: 'Comparar os fretes da Obra Sul',
      responsavelId: PESSOA.tiago,
      prazo: '2027-01-12',
      criadaEm: '2026-12-15',
      status: 'EmAndamento',
    }),

    juridico(ACAO.contratoValeNorte, {
      titulo: 'Revisar o contrato da Construtora Vale Norte',
      descricao: 'Conferir quem é o gestor e a multa por rescisão.',
      decisaoId: DECISAO.gestorPorContrato,
      responsavelId: PESSOA.camila,
      prazo: '2026-12-17',
      criadaEm: '2026-12-10',
      status: 'EmAndamento',
    }),
    juridico(ACAO.gestoresNoSistema, {
      titulo: 'Cadastrar os gestores de contrato no sistema',
      decisaoId: DECISAO.gestorPorContrato,
      responsavelId: PESSOA.lucas,
      prazo: '2026-12-21',
      criadaEm: '2026-12-10',
    }),
    juridico(ACAO.plataformaDeAssinatura, {
      titulo: 'Contratar a plataforma de assinatura digital',
      decisaoId: DECISAO.assinaturaDigital,
      responsavelId: PESSOA.paula,
      prazo: '2026-12-23',
      criadaEm: '2026-12-16',
      status: 'EmAndamento',
    }),
    juridico(ACAO.treinarEquipe, {
      titulo: 'Treinar a equipe em assinatura digital',
      decisaoId: DECISAO.assinaturaDigital,
      responsavelId: PESSOA.camila,
      prazo: '2027-01-08',
      criadaEm: '2026-12-16',
    }),
    juridico(ACAO.migrarPareceres, {
      titulo: 'Migrar os pareceres de 2026 para a base',
      decisaoId: DECISAO.pareceresNaBase,
      responsavelId: PESSOA.lucas,
      prazo: '2027-01-15',
      criadaEm: '2026-12-03',
      status: 'EmAndamento',
    }),
    juridico(ACAO.contratosDeMarco, {
      titulo: 'Levantar os contratos que vencem em março',
      responsavelId: PESSOA.paula,
      prazo: '2027-01-29',
      criadaEm: '2026-12-14',
      status: 'EmAndamento',
    }),
    juridico(ACAO.modeloDeParecer, {
      titulo: 'Publicar o modelo de parecer',
      decisaoId: DECISAO.pareceresNaBase,
      responsavelId: PESSOA.marina,
      prazo: '2026-12-15',
      criadaEm: '2026-12-03',
      concluidaEm: '2026-12-14',
      status: 'Concluida',
    }),
  ];
}

/** Quem cria é a direção da equipe. */
function daEquipe(equipeId: string, criadaPorId: string) {
  return (id: string, dados: DadosAcao): LinhaAcao => ({
    id,
    equipeId,
    criadaPorId,
    titulo: dados.titulo,
    descricao: dados.descricao ?? '',
    decisaoId: dados.decisaoId ?? null,
    responsavelId: dados.responsavelId,
    prazo: diaDoDesign(dados.prazo),
    status: dados.status ?? 'Aberta',
    criadoEm: noDesign(dados.criadaEm, '16:00'),
    concluidaEm: dados.concluidaEm ? noDesign(dados.concluidaEm, '11:30') : null,
  });
}
