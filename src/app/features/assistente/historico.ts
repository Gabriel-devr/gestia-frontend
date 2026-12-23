import type { Consulta, DataHora } from '@core/models';
import { hoje } from '@shared/util/datas';
import { dataCurta, diaDaSemana, diaDoInstante, diasAte, horaCurta } from '@shared/util/tempo';

export interface GrupoDoHistorico {
  titulo: string;
  consultas: Consulta[];
}

function periodo(instante: DataHora): string {
  const dias = -diasAte(diaDoInstante(instante));
  const naSemana = diaDaSemana(hoje());
  if (dias <= 0) return 'Hoje';
  if (dias === 1) return 'Ontem';
  if (dias <= naSemana) return 'Esta semana';
  if (dias <= naSemana + 7) return 'Semana passada';
  return 'Mais antigas';
}

/** Separa as perguntas por período. Elas já chegam da mais recente para a mais antiga. */
export function agruparPorPeriodo(consultas: readonly Consulta[]): GrupoDoHistorico[] {
  const grupos: GrupoDoHistorico[] = [];
  for (const consulta of consultas) {
    const titulo = periodo(consulta.criadoEm);
    const ultimo = grupos.at(-1);
    if (ultimo?.titulo === titulo) ultimo.consultas.push(consulta);
    else grupos.push({ titulo, consultas: [consulta] });
  }
  return grupos;
}

/** "14:20 · 2 fontes", ou a data quando não foi hoje nem ontem. */
export function resumoDaConsulta(consulta: Consulta): string {
  const recente = diasAte(diaDoInstante(consulta.criadoEm)) >= -1;
  const momento = recente ? horaCurta(consulta.criadoEm) : dataCurta(consulta.criadoEm);
  const total = consulta.citacoes.length;
  const fontes = total === 1 ? '1 fonte' : `${total} fontes`;
  return `${momento} · ${consulta.encontrouEvidencia ? fontes : 'Não encontrei'}`;
}

/** Resposta pronta para colar num e-mail, com a lista das fontes que os números indicam. */
export function textoParaCopiar({ pergunta, resposta, citacoes }: Consulta): string {
  const fontes = citacoes.map((c) => `[${c.ordem}] ${c.documentoTitulo}, p. ${c.pagina}`);
  return [pergunta, resposta, ['Fontes:', ...fontes].join('\n')].join('\n\n');
}
