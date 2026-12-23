import { MIME_DOCX, MIME_PDF, type TipoDocumento } from '@core/models';
import { noDesign } from '../datas';
import type { LinhaDocumento } from '../tabelas';
import { DOC, EQUIPE, guid, PESSOA } from './ids';

/** Tempo que o "Manual de Assinatura Digital" fica em indexação, para o estado poder ser visto. */
const MINUTOS_INDEXANDO = 3;

interface DaEquipe {
  equipeId: string;
  enviadoPorId: string;
}

type Extras = Partial<LinhaDocumento>;

/** Título, tipo e data de envio dos documentos que só completam a lista da equipe. */
type Simples = [titulo: string, tipo: TipoDocumento, data: string, extras?: Extras];

export function criarDocumentos(): LinhaDocumento[] {
  const juridico = { equipeId: EQUIPE.juridico, enviadoPorId: PESSOA.marina };
  const compras = { equipeId: EQUIPE.compras, enviadoPorId: PESSOA.beatriz };
  const projetos = { equipeId: EQUIPE.projetos, enviadoPorId: PESSOA.andre };
  const jardins = { equipeId: EQUIPE.jardins, enviadoPorId: PESSOA.nelson };

  return [
    documento(DOC.juridicoAssinatura, juridico, [
      'Manual de Assinatura Digital',
      'Manual',
      '2026-12-22',
      { totalPaginas: 24, naFilaDesde: Date.now(), segundosIndexando: MINUTOS_INDEXANDO * 60 },
    ]),
    documento(DOC.juridicoFornecedor, juridico, [
      'Manual do Fornecedor',
      'Manual',
      '2026-12-18',
      { erroIndexacao: 'O PDF está protegido por senha. Envie uma versão sem senha.' },
    ]),
    documento(DOC.juridicoPolitica, juridico, [
      'Política de Compras 2026',
      'Norma',
      '2026-03-12',
      { totalPaginas: 32, substituiDocumentoId: DOC.juridicoPolitica2025 },
    ]),
    documento(DOC.juridicoContratos, juridico, [
      'Procedimento de Gestão de Contratos',
      'Procedimento',
      '2026-03-10',
      { totalPaginas: 18 },
    ]),
    documento(DOC.juridicoClausulas, juridico, [
      'Manual de Cláusulas Contratuais',
      'Manual',
      '2026-02-20',
      { totalPaginas: 32 },
    ]),
    documento(DOC.juridicoPolitica2025, juridico, [
      'Política de Compras 2025',
      'Norma',
      '2025-01-14',
      { totalPaginas: 28, status: 'Substituido' },
    ]),
    ...documentos(340, juridico, [
      ['Modelo de Parecer Jurídico', 'Outro', '2026-08-05'],
      ['Ata da reunião de 03/02', 'Ata', '2026-02-03', { status: 'Revogado' }],
      ['Manual de Governança de Contratos', 'Manual', '2024-11-11'],
      ['Norma de Proteção de Dados', 'Norma', '2024-10-21'],
      ['Procedimento de Notificação Extrajudicial', 'Procedimento', '2024-10-07'],
      ['Modelo de Termo de Confidencialidade', 'Outro', '2024-09-16'],
      ['Norma de Assinaturas e Procurações', 'Norma', '2024-08-28', { status: 'Revogado' }],
      ['Procedimento de Encerramento de Contratos', 'Procedimento', '2024-08-12'],
      ['Matriz de Riscos Contratuais', 'Planilha', '2024-07-22'],
      ['Manual de Licitações Privadas', 'Manual', '2024-06-17'],
      ['Norma de Seguros e Garantias', 'Norma', '2024-05-20'],
      ['Procedimento de Guarda de Documentos', 'Procedimento', '2024-04-08'],
      ['Modelo de Contrato de Empreitada', 'Outro', '2024-03-11'],
    ]),

    documento(DOC.comprasPolitica, compras, [
      'Política de Compras 2026',
      'Norma',
      '2026-03-12',
      { totalPaginas: 32, substituiDocumentoId: DOC.comprasPolitica2025 },
    ]),
    documento(DOC.comprasContratos, compras, [
      'Procedimento de Gestão de Contratos',
      'Procedimento',
      '2026-03-10',
      { totalPaginas: 18 },
    ]),
    documento(DOC.comprasAtaNovembro, compras, [
      'Ata da reunião de Compras, novembro',
      'Ata',
      '2026-11-27',
      { totalPaginas: 3 },
    ]),
    documento(DOC.comprasAtaDezembro, compras, [
      'Ata da reunião de Compras, dezembro',
      'Ata',
      '2026-12-16',
      { erroIndexacao: 'O arquivo só tem imagens. Envie uma versão com texto.' },
    ]),
    documento(DOC.comprasRecebimento, compras, [
      'Procedimento de Recebimento de Materiais',
      'Procedimento',
      '2026-04-15',
      { totalPaginas: 11 },
    ]),
    documento(DOC.comprasPolitica2025, compras, [
      'Política de Compras 2025',
      'Norma',
      '2025-01-14',
      { totalPaginas: 28, status: 'Substituido' },
    ]),
    ...documentos(360, compras, [
      ['Lista de Fornecedores Homologados', 'Planilha', '2026-12-04'],
      ['Procedimento de Cotação', 'Procedimento', '2026-07-08'],
      ['Norma de Alçadas de Aprovação', 'Norma', '2026-05-25'],
      ['Manual do Comprador', 'Manual', '2025-06-30'],
      ['Modelo de Pedido de Compra', 'Outro', '2025-04-22'],
      ['Ata da reunião de Compras, outubro', 'Ata', '2026-10-30', { status: 'Revogado' }],
    ]),

    documento(DOC.projetosMemorial, projetos, [
      'Memorial Descritivo da Obra Sul',
      'Outro',
      '2026-12-11',
      { erroIndexacao: 'O arquivo está corrompido. Envie de novo.' },
    ]),
    documento(DOC.projetosMateriais, projetos, [
      'Lista de Materiais da Obra Sul',
      'Planilha',
      '2026-12-09',
      { totalPaginas: 14 },
    ]),
    documento(DOC.projetosMedicao, projetos, [
      'Procedimento de Medição de Obra',
      'Procedimento',
      '2026-09-14',
      { totalPaginas: 16 },
    ]),
    ...documentos(370, projetos, [
      ['Ata de Compatibilização da Obra Sul', 'Ata', '2026-12-15'],
      ['Cronograma Revisado da Obra Sul', 'Planilha', '2026-12-08'],
      ['Relatório de Sondagem do Lote 7', 'Outro', '2026-12-03'],
      ['Memorial de Cálculo da Obra Norte', 'Outro', '2026-11-19'],
      ['Ata de Compatibilização da Obra Norte', 'Ata', '2026-11-06'],
      ['Caderno de Encargos', 'Manual', '2026-10-13'],
      ['Norma de Nomenclatura de Pranchas', 'Norma', '2026-08-24'],
      ['Manual de Modelagem BIM', 'Manual', '2026-07-20'],
      ['Procedimento de Revisão de Projeto', 'Procedimento', '2026-06-29'],
      ['Lista de Materiais da Obra Norte', 'Planilha', '2026-06-11'],
      ['Memorial Descritivo da Obra Norte', 'Outro', '2026-05-28'],
      ['Norma de Segurança em Escavações', 'Norma', '2026-05-07'],
      ['Procedimento de Aprovação na Prefeitura', 'Procedimento', '2026-04-16'],
      ['Manual de Impermeabilização', 'Manual', '2026-03-26'],
      ['Checklist de Entrega de Projeto', 'Outro', '2026-03-05'],
      ['Norma de Instalações Hidráulicas', 'Norma', '2026-02-12'],
      ['Norma de Instalações Elétricas', 'Norma', '2026-02-11'],
      ['Procedimento de Controle do Concreto', 'Procedimento', '2025-11-24'],
      ['Manual de Fundações', 'Manual', '2025-10-15'],
      ['Tabela de Traços de Argamassa', 'Planilha', '2025-09-22'],
      ['Procedimento de Visita Técnica', 'Procedimento', '2025-08-19'],
      ['Manual de Acessibilidade em Projetos', 'Manual', '2025-07-07'],
      ['Norma de Desenho Técnico', 'Norma', '2025-05-26'],
      ['Cronograma Padrão de Obra', 'Planilha', '2025-04-10'],
      ['Procedimento de As Built', 'Procedimento', '2025-03-13'],
      ['Manual de Sondagem', 'Manual', '2025-02-06'],
    ]),

    documento(DOC.jardinsPoda, jardins, [
      'Manual de Poda e Irrigação',
      'Manual',
      '2026-06-02',
      { totalPaginas: 20 },
    ]),
  ];
}

function documentos(primeiroId: number, equipe: DaEquipe, itens: Simples[]): LinhaDocumento[] {
  return itens.map((item, i) => documento(guid(primeiroId + i), equipe, item));
}

function documento(
  id: string,
  equipe: DaEquipe,
  [titulo, tipo, data, extras]: Simples,
): LinhaDocumento {
  const extensao = tipo === 'Ata' || tipo === 'Planilha' ? 'docx' : 'pdf';
  return {
    id,
    ...equipe,
    titulo,
    tipo,
    status: 'Vigente',
    naFilaDesde: 0,
    erroIndexacao: null,
    substituiDocumentoId: null,
    nomeArquivo: nomeDeArquivo(titulo, extensao),
    mimeType: extensao === 'docx' ? MIME_DOCX : MIME_PDF,
    tamanhoBytes: 280_000 + titulo.length * 41_500,
    totalPaginas: 12,
    criadoEm: noDesign(data, '08:50'),
    ...extras,
  };
}

/** "Política de Compras 2026" vira `politica-de-compras-2026.pdf`. */
function nomeDeArquivo(titulo: string, extensao: string): string {
  const semAcentos = titulo.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  return `${semAcentos.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.${extensao}`;
}
