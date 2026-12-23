import type { Decisao } from '@core/models';
import type { Fonte } from '@shared/ui/citacao/fonte';

/** Dados fictícios desta página, iguais aos do board, para comparar lado a lado. */
export const FONTES: Fonte[] = [
  {
    ordem: 1,
    trechoId: 't1',
    documentoId: 'd1',
    documentoTitulo: 'Procedimento de Gestão de Contratos',
    pagina: 4,
    totalPaginas: 18,
    tipo: 'Procedimento',
    secao: 'passo 7',
    vigencia: 'Vigente',
    substituidoPor: null,
    enviadoPor: { id: 'u2', nome: 'Marina Couto' },
    enviadoEm: '2026-03-10T13:00:00Z',
    trecho:
      'Aditivos de até R$ 50.000,00 podem ser aprovados diretamente pelo gestor do contrato, dispensada a revisão jurídica.',
    antes: [
      '7. Aprovação de aditivos.',
      'O gestor registra o aditivo no sistema de contratos, com a justificativa técnica e o impacto no valor total.',
    ],
    depois: [
      'Acima desse valor, aplica-se a Política de Compras vigente. O gestor anexa o parecer do Jurídico antes da assinatura.',
      '8. Arquivamento',
      'O aditivo assinado é arquivado em até 2 dias úteis.',
    ],
  },
  {
    ordem: 2,
    trechoId: 't2',
    documentoId: 'd2',
    documentoTitulo: 'Política de Compras 2026',
    pagina: 12,
    totalPaginas: 32,
    tipo: 'Norma',
    secao: 'seção 4.3',
    vigencia: 'Vigente',
    substituidoPor: null,
    enviadoPor: { id: 'u2', nome: 'Marina Couto' },
    enviadoEm: '2026-03-12T13:00:00Z',
    trecho:
      'Aditivos com valor superior a R$ 50.000,00 serão submetidos ao Jurídico, que terá até 5 (cinco) dias úteis para emitir parecer.',
    antes: ['4.3 Aditivos contratuais.'],
    depois: [],
  },
];

export const FONTE_SUBSTITUIDA: Fonte = {
  ordem: 3,
  trechoId: 't3',
  documentoId: 'd3',
  documentoTitulo: 'Política de Compras 2025',
  pagina: 11,
  totalPaginas: 28,
  enviadoPor: { id: 'u2', nome: 'Marina Couto' },
  enviadoEm: '2025-01-14T13:00:00Z',
  tipo: 'Norma',
  secao: 'seção 4.3',
  vigencia: 'Substituido',
  trecho: 'Aditivos com valor superior a R$ 30.000,00 serão submetidos ao Jurídico.',
  substituidoPor: { titulo: 'Política de Compras 2026', em: '2026-03-12T13:00:00Z' },
  antes: [],
  depois: [],
};

export const RESPOSTA =
  'O gestor do contrato aprova aditivos de até R$ 50 mil, sem revisão jurídica. [1] Acima desse valor, o aditivo vai para o Jurídico, que tem até 5 dias úteis para emitir parecer. [2]';

export const DECISAO: Pick<Decisao, 'titulo' | 'status' | 'propostaPor' | 'fontes'> = {
  titulo: 'Encaminhar aditivos acima de R$ 50 mil ao Jurídico',
  status: 'AguardandoAprovacao',
  propostaPor: { id: 'u1', nome: 'Rafael Nunes' },
  fontes: FONTES,
};

export const DOCUMENTOS = [
  ['Política de Compras 2026', 'Norma', 'Vigente', 'Indexado', 'Marina Couto', '12/03/2026'],
  [
    'Procedimento de Gestão de Contratos',
    'Procedimento',
    'Vigente',
    'Processando',
    'Rafael Nunes',
    '10/03/2026',
  ],
  ['Manual do Fornecedor', 'Manual', 'Vigente', 'Erro', 'Marina Couto', '08/03/2026'],
  ['Política de Compras 2025', 'Norma', 'Substituido', 'Indexado', 'Marina Couto', '14/01/2025'],
  ['Ata da reunião de 03/02', 'Ata', 'Revogado', 'Indexado', 'Beatriz Lima', '03/02/2026'],
].map(([titulo, tipo, vigencia, indexacao, enviadoPor, data]) => ({
  titulo,
  tipo,
  vigencia: vigencia as 'Vigente' | 'Substituido' | 'Revogado',
  indexacao: indexacao as 'Indexado' | 'Processando' | 'Erro',
  enviadoPor,
  data,
}));

export type DocumentoExemplo = (typeof DOCUMENTOS)[number];

export const CORES: { grupo: string; uso: string; cores: [nome: string, variavel: string][] }[] = [
  {
    grupo: 'Destaque',
    uso: 'Ação principal, foco e item ativo. Nada mais.',
    cores: [
      ['Azul', '--cor-azul'],
      ['Azul hover', '--cor-azul-hover'],
      ['Azul pressionado', '--cor-azul-pressionado'],
      ['Azul suave', '--cor-azul-suave'],
    ],
  },
  {
    grupo: 'Neutro',
    uso: 'Texto, superfícies e bordas. Quase todo pixel da interface é neutro.',
    cores: [
      ['Tinta', '--cor-tinta'],
      ['Texto secundário', '--cor-texto-secundario'],
      ['Texto terciário', '--cor-texto-terciario'],
      ['Texto desabilitado', '--cor-texto-desabilitado'],
      ['Borda de campo', '--cor-borda-campo'],
      ['Borda forte', '--cor-borda-forte'],
      ['Borda', '--cor-borda'],
      ['Fundo', '--cor-fundo'],
      ['Superfície', '--cor-superficie'],
      ['Superfície rebaixada', '--cor-rebaixada'],
      ['Carvão', '--cor-carvao'],
    ],
  },
  {
    grupo: 'Marca',
    uso: 'Só superfícies e ilustrações. Texto sobre elas é sempre Tinta.',
    cores: [
      ['Laranja', '--cor-laranja'],
      ['Laranja profundo', '--cor-laranja-profundo'],
      ['Lilás', '--cor-lilas'],
      ['Amarelo', '--cor-amarelo'],
      ['Menta', '--cor-menta'],
      ['Laranja claro', '--cor-laranja-claro'],
      ['Lilás claro', '--cor-lilas-claro'],
      ['Amarelo claro', '--cor-amarelo-claro'],
      ['Menta claro', '--cor-menta-claro'],
    ],
  },
  {
    grupo: 'Semântica',
    uso: 'Status, alertas e validação. Sempre com texto ao lado, nunca só a cor.',
    cores: [
      ['Sucesso', '--cor-sucesso'],
      ['Sucesso suave', '--cor-sucesso-suave'],
      ['Aviso', '--cor-aviso'],
      ['Aviso suave', '--cor-aviso-suave'],
      ['Erro', '--cor-erro'],
      ['Erro suave', '--cor-erro-suave'],
      ['Info', '--cor-info'],
      ['Info suave', '--cor-info-suave'],
    ],
  },
  {
    grupo: 'Citação',
    uso: 'Exclusivas das fontes do assistente. Papel e marca-texto lembram o documento original.',
    cores: [
      ['Marcador', '--cor-marcador'],
      ['Marcador ativo', '--cor-marcador-ativo'],
      ['Marca-texto', '--cor-marca-texto'],
      ['Papel', '--cor-papel'],
      ['Borda do papel', '--cor-papel-borda'],
    ],
  },
];

export const TIPOS: [nome: string, token: string, exemplo: string, tracking?: string][] = [
  ['Display XL', 'display-xl', 'Decida com base no que está escrito.', 'display-xl'],
  ['Display', 'display', 'Sua equipe sabe onde procurar.', 'display'],
  ['Título de página', 'titulo-pagina', 'Decisões da equipe', 'titulo-pagina'],
  ['Título 2', 'titulo-2', 'Aguardando aprovação'],
  ['Número grande', 'numero', '12 decisões', 'numero'],
  ['Título 3', 'titulo-3', 'Política de Compras 2026'],
  ['Título 4', 'titulo-4', 'Fontes desta resposta'],
  ['Corpo grande', 'corpo-grande', 'Aditivos acima de R$ 50 mil passam pelo Jurídico.'],
  ['Corpo', 'corpo', 'Enviado por Marina Couto em 12/03/2026'],
  ['Corpo destaque', 'corpo-destaque', 'Propor decisão'],
  ['Rótulo', 'rotulo', 'E-mail corporativo'],
  ['Cabeçalho de tabela', 'cabecalho-tabela', 'Enviado por'],
  ['Legenda', 'legenda', 'PDF ou DOCX, até 20 MB'],
  ['Trecho', 'trecho', 'Aditivos com valor superior a R$ 50.000,00 serão submetidos ao Jurídico.'],
];
