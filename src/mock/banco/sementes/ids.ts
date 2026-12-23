/** Ids fixos das sementes, no formato de Guid, para que links e testes não mudem a cada carga. */
const guid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

export const ORG = {
  cedro: guid(1),
  aurora: guid(2),
  valeVerde: guid(3),
  litoral: guid(4),
};

export const PESSOA = {
  helena: guid(101),
  marcos: guid(102),
  renata: guid(103),
  diego: guid(104),
  camila: guid(105),
  paulo: guid(106),
  lucas: guid(107),
  sonia: guid(108),
  beatriz: guid(109),
  otavio: guid(110),
};

export const EQUIPE = {
  operacoes: guid(201),
  qualidade: guid(202),
  obras: guid(203),
};

export const DOC = {
  devolucaoV2: guid(301),
  devolucaoV3: guid(302),
  rotas: guid(303),
  carregamento: guid(304),
  ata: guid(305),
  prazos: guid(306),
  recebimento: guid(307),
  indicadores: guid(308),
  naoConformidades: guid(309),
  obras: guid(310),
};

export const TRECHO = {
  devolucaoV2Prazo: guid(401),
  devolucaoPrazo: guid(402),
  devolucaoTriagem: guid(403),
  devolucaoFotos: guid(404),
  rotasCorte: guid(405),
  rotasReplanejar: guid(406),
  carregamentoPeso: guid(407),
  carregamentoConferencia: guid(408),
  prazosRegiao: guid(409),
  recebimentoAmostra: guid(410),
  recebimentoTemperatura: guid(411),
  indicadoresMeta: guid(412),
  naoConformidadesPrazo: guid(413),
  obrasDiario: guid(414),
};

export const CONSULTA = {
  devolucao: guid(501),
  reembolso: guid(502),
  corte: guid(503),
  recebimento: guid(504),
};

export const DECISAO = {
  doca: guid(601),
  conferenciaDupla: guid(602),
  corteAntecipado: guid(603),
  semFoto: guid(604),
  limitePeso: guid(605),
  prazoAntigo: guid(606),
  amostragem: guid(607),
  temperatura: guid(608),
};

export const ACAO = {
  sinalizarDoca: guid(701),
  treinarTriagem: guid(702),
  atualizarFormulario: guid(703),
  avisarTransportadoras: guid(704),
  revisarEmpilhadeiras: guid(705),
  mapearAvarias: guid(706),
  calibrarTermometros: guid(707),
  planilhaTemperatura: guid(708),
};

export const RELATORIO = { operacoes: guid(801) };
