import { meses, noMesAtual } from '../datas';
import { redigirRelatorio } from '../relatorio-periodo';
import type { LinhaRelatorio, Tabelas } from '../tabelas';
import { criarDocumentos } from './acervo';
import { criarAcoes } from './acoes';
import { criarConsultas, criarPerguntas } from './consultas';
import { criarDecisoes } from './decisoes';
import { criarEquipes, criarOrganizacoes } from './empresas';
import { EQUIPE, guid, ORG, PESSOA } from './ids';
import { criarUsuarios, criarVinculos } from './pessoas';
import { criarTrechos } from './trechos';

/** Total do painel da empresa no design. Só as consultas citadas nas telas existem uma a uma. */
const CONSULTAS_NO_MES = 214;

/** O conteúdo das telas do design, com as datas movidas para perto de hoje. */
export function criarSementes(): Tabelas {
  const trechos = criarTrechos();
  const tabelas: Tabelas = {
    organizacoes: criarOrganizacoes(),
    usuarios: criarUsuarios(),
    equipes: criarEquipes(),
    vinculos: criarVinculos(),
    documentos: criarDocumentos(),
    trechos,
    perguntas: criarPerguntas(),
    consultas: criarConsultas(trechos),
    decisoes: criarDecisoes(),
    acoes: criarAcoes(),
    relatorios: [],
  };

  const aurora = tabelas.organizacoes.find((o) => o.id === ORG.aurora);
  const doMes = tabelas.consultas.filter((c) => noMesAtual(c.criadoEm)).length;
  if (aurora) aurora.usoInicial.consultasNoMes = CONSULTAS_NO_MES - doMes;

  tabelas.relatorios.push(...criarRelatorios(tabelas));
  return tabelas;
}

/** Os últimos dois meses, o último trimestre completo e um mês antes dele acabar. */
function criarRelatorios(tabelas: Tabelas): LinhaRelatorio[] {
  const desdeOTrimestre = (new Date().getMonth() % 3) + 3;
  const periodos: [periodo: ReturnType<typeof meses>, diasDepois: number][] = [
    [meses(-1), 1],
    [meses(-2), 3],
    [meses(-desdeOTrimestre, 2 - desdeOTrimestre), 2],
    [meses(-4), 1],
  ];
  return periodos.map(([periodo, diasDepois], i) => {
    const geradoEm = new Date(`${periodo.periodoFim}T17:45:00`);
    geradoEm.setDate(geradoEm.getDate() + diasDepois);
    return {
      id: guid(801 + i),
      equipeId: EQUIPE.juridico,
      tipo: 'Periodo',
      ...periodo,
      ...redigirRelatorio(tabelas, EQUIPE.juridico, periodo),
      geradoPorId: PESSOA.marina,
      criadoEm: new Date(Math.min(geradoEm.getTime(), Date.now())).toISOString(),
    };
  });
}
