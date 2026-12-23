import { dia, diasAtras } from '../datas';
import { redigirRelatorio } from '../relatorio-periodo';
import type { Tabelas } from '../tabelas';
import { criarConsultas, criarDocumentos, criarTrechos } from './acervo';
import { criarAcoes } from './acoes';
import { criarDecisoes } from './decisoes';
import { criarEquipes, criarOrganizacoes, criarUsuarios, criarVinculos } from './empresas';
import { EQUIPE, PESSOA, RELATORIO } from './ids';

/** Tudo é relativo a hoje, para que sempre haja ações atrasadas, da semana e futuras. */
export function criarSementes(): Tabelas {
  const tabelas: Tabelas = {
    organizacoes: criarOrganizacoes(),
    usuarios: criarUsuarios(),
    equipes: criarEquipes(),
    vinculos: criarVinculos(),
    documentos: criarDocumentos(),
    trechos: criarTrechos(),
    consultas: criarConsultas(),
    decisoes: criarDecisoes(),
    acoes: criarAcoes(),
    relatorios: [],
  };

  const periodo = { periodoInicio: dia(-38), periodoFim: dia(-8) };
  tabelas.relatorios.push({
    id: RELATORIO.operacoes,
    equipeId: EQUIPE.operacoes,
    tipo: 'Periodo',
    ...periodo,
    ...redigirRelatorio(tabelas, EQUIPE.operacoes, periodo),
    geradoPorId: PESSOA.renata,
    criadoEm: diasAtras(7, 17, 45),
  });
  return tabelas;
}
