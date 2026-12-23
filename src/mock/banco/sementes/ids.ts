/** Ids fixos das sementes, no formato de Guid, para que links e testes não mudem a cada carga. */
export const guid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

export const ORG = {
  aurora: guid(1),
  bosque: guid(2),
  delta: guid(3),
};

/** Quem aparece nas telas do design ou nos testes. Os demais estão em `pessoas.ts`. */
export const PESSOA = {
  carlos: guid(101),
  helena: guid(102),
  marina: guid(103),
  rafael: guid(104),
  beatriz: guid(105),
  andre: guid(106),
  camila: guid(107),
  lucas: guid(108),
  paula: guid(109),
  bruno: guid(110),
  daniela: guid(111),
  igor: guid(112),
  renata: guid(113),
  fabio: guid(114),
  tiago: guid(115),
  joao: guid(116),
  vitor: guid(117),
  eduardo: guid(118),
  silvia: guid(119),
  nelson: guid(120),
  patricia: guid(121),
};

export const EQUIPE = {
  juridico: guid(201),
  compras: guid(202),
  projetos: guid(203),
  jardins: guid(204),
};

export const DOC = {
  juridicoAssinatura: guid(301),
  juridicoFornecedor: guid(302),
  juridicoPolitica: guid(303),
  juridicoContratos: guid(304),
  juridicoClausulas: guid(305),
  juridicoPolitica2025: guid(306),
  comprasPolitica: guid(311),
  comprasContratos: guid(312),
  comprasAtaNovembro: guid(313),
  comprasAtaDezembro: guid(314),
  comprasRecebimento: guid(315),
  comprasPolitica2025: guid(316),
  projetosMemorial: guid(321),
  projetosMateriais: guid(322),
  projetosMedicao: guid(323),
  jardinsPoda: guid(331),
};

export const TRECHO = {
  aditivoGestor: guid(401),
  aditivoJuridico: guid(402),
  tresCotacoes: guid(403),
  consumoContinuo: guid(404),
  consumoCimento: guid(405),
  prazoEntrega: guid(406),
  multaRescisoria: guid(411),
  assinaturaEletronica: guid(412),
  revisaoDaMinuta: guid(413),
  parecerAnexado: guid(414),
  gestorNomeado: guid(415),
  arquivamento: guid(416),
  aditivoJuridicoPolitica: guid(417),
  aditivoJuridico2025: guid(418),
  revisaoDeMateriais: guid(421),
  medicaoMensal: guid(422),
  podaInverno: guid(431),
};

export const CONSULTA = {
  aditivo: guid(501),
  diaria: guid(502),
  cotacoes: guid(503),
  cimento: guid(504),
};

export const DECISAO = {
  // Compras
  aditivosAoJuridico: guid(601),
  cimentoAnual: guid(602),
  tresCotacoes: guid(603),
  prazoDeEntrega: guid(604),
  aditivosValeNorte: guid(605),
  pedidoDeAditivo: guid(606),
  // Jurídico
  parecerParaMulta: guid(611),
  arquivarAditivos: guid(612),
  revisarMinuta: guid(613),
  assinaturaDigital: guid(614),
  gestorPorContrato: guid(615),
  pareceresNaBase: guid(616),
};

export const ACAO = {
  // Compras
  enviarAditivo: guid(701),
  listaDeFornecedores: guid(702),
  cotacoesVergalhoes: guid(703),
  calendarioDeRenovacoes: guid(704),
  modeloDeJustificativa: guid(705),
  compararFretes: guid(706),
  // Engenharia de Projetos
  materiaisObraSul: guid(711),
  // Jurídico
  contratoValeNorte: guid(721),
  gestoresNoSistema: guid(722),
  plataformaDeAssinatura: guid(723),
  treinarEquipe: guid(724),
  migrarPareceres: guid(725),
  contratosDeMarco: guid(726),
  modeloDeParecer: guid(727),
};
