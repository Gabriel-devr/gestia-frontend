import { noDesign } from '../datas';
import type { LinhaEquipe, LinhaOrganizacao } from '../tabelas';
import { EQUIPE, guid, ORG } from './ids';

type Uso = LinhaOrganizacao['usoInicial'];

function empresa(
  id: string,
  nome: string,
  cnpj: string,
  cadastro: string,
  [usuarios, documentos, consultasNoMes]: [number, number, number],
  status: LinhaOrganizacao['status'] = 'Ativa',
): LinhaOrganizacao {
  const usoInicial: Uso = { usuarios, documentos, consultasNoMes };
  return { id, nome, cnpj, status, criadoEm: noDesign(cadastro), usoInicial };
}

/**
 * Os números completam o que já está nas tabelas: a Bosque tem 9 pessoas na tela do SuperAdmin,
 * mas só uma existe de fato aqui. As consultas da Aurora são somadas em `index.ts`.
 */
export function criarOrganizacoes(): LinhaOrganizacao[] {
  return [
    empresa(ORG.aurora, 'Aurora Engenharia', '12.345.678/0001-90', '2025-01-08', [0, 0, 0]),
    empresa(ORG.bosque, 'Bosque Paisagismo', '23.418.905/0001-12', '2026-05-19', [8, 30, 48]),
    empresa(guid(4), 'Cia. do Grão Alimentos', '08.774.213/0001-55', '2025-03-14', [67, 148, 391]),
    empresa(guid(5), 'Clínica Santa Rita', '31.902.664/0001-08', '2025-09-02', [28, 74, 126]),
    empresa(
      ORG.delta,
      'Delta Logística',
      '17.560.338/0001-71',
      '2025-07-22',
      [34, 52, 0],
      'Suspensa',
    ),
    empresa(guid(6), 'Editora Pátio', '40.221.897/0001-34', '2026-02-11', [14, 96, 83]),
    empresa(guid(7), 'Farol Contabilidade', '05.639.140/0001-26', '2025-10-06', [21, 117, 205]),
    empresa(
      guid(8),
      'Instituto Girassol',
      '28.115.472/0001-60',
      '2026-03-30',
      [12, 18, 0],
      'Suspensa',
    ),
    empresa(guid(9), 'Moinho Santa Fé', '19.307.558/0001-43', '2025-11-17', [26, 63, 97]),
    empresa(guid(10), 'Norte Energia Solar', '36.840.217/0001-09', '2026-01-26', [18, 45, 72]),
    empresa(guid(11), 'Olaria do Vale', '14.092.763/0001-88', '2026-06-08', [7, 12, 15]),
    empresa(guid(12), 'Rede Vida Farma', '09.531.426/0001-37', '2025-08-12', [53, 132, 318]),
  ];
}

export function criarEquipes(): LinhaEquipe[] {
  return [
    equipe(EQUIPE.juridico, ORG.aurora, 'Jurídico', 'Contratos, pareceres e riscos'),
    equipe(EQUIPE.compras, ORG.aurora, 'Compras', 'Cotações, fornecedores e pedidos'),
    equipe(
      EQUIPE.projetos,
      ORG.aurora,
      'Engenharia de Projetos',
      'Projetos, memoriais e listas de materiais',
    ),
    equipe(EQUIPE.jardins, ORG.bosque, 'Jardins', 'Plantio, poda e irrigação'),
  ];
}

function equipe(id: string, organizacaoId: string, nome: string, descricao: string): LinhaEquipe {
  return { id, organizacaoId, nome, descricao, ativa: true };
}
