import type { DataSemHora, GerarRelatorio } from '@core/models';
import { paraDataSemHora } from '@shared/util/datas';
import { dataCurta } from '@shared/util/tempo';

const MESES = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

const partes = (data: DataSemHora) => data.split('-').map(Number) as [number, number, number];
/** O dia 0 do mês seguinte é o último deste. */
const ultimoDia = (ano: number, mes: number) => paraDataSemHora(new Date(ano, mes, 0));

/** "01/11/2026 a 30/11/2026" */
export function porExtenso({ periodoInicio, periodoFim }: GerarRelatorio): string {
  return `${dataCurta(periodoInicio)} a ${dataCurta(periodoFim)}`;
}

/** "novembro de 2026", "3º trimestre de 2026", "2026" ou, fora disso, as próprias datas. */
export function nomeDoPeriodo(periodo: GerarRelatorio): string {
  const [ano, mes, dia] = partes(periodo.periodoInicio);
  const [anoFim, mesFim] = partes(periodo.periodoFim);
  if (dia !== 1 || ano !== anoFim) return porExtenso(periodo);
  // Vale também para o mês em curso, que termina hoje.
  if (mes === mesFim) return `${MESES[mes - 1]} de ${ano}`;
  if (periodo.periodoFim !== ultimoDia(anoFim, mesFim)) return porExtenso(periodo);
  if (mes === 1 && mesFim === 12) return String(ano);
  if (mes % 3 === 1 && mesFim === mes + 2) return `${Math.ceil(mes / 3)}º trimestre de ${ano}`;
  return porExtenso(periodo);
}

/** Título na lista, com maiúscula: "Novembro de 2026". */
export function tituloNaLista(periodo: GerarRelatorio): string {
  const nome = nomeDoPeriodo(periodo);
  return nome.charAt(0).toUpperCase() + nome.slice(1);
}

/** "Relatório de novembro de 2026", "Relatório do 3º trimestre de 2026" */
export function tituloDoRelatorio(periodo: GerarRelatorio): string {
  const nome = nomeDoPeriodo(periodo);
  return `Relatório ${nome.includes('trimestre') ? 'do' : 'de'} ${nome}`;
}
