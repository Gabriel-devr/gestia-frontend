import type { Decisao, Id, Pessoa } from '@core/models';
import { dataCurta } from '@shared/util/tempo';
import { contar } from '@shared/util/texto';

export function contarFontes(total: number): string {
  return total ? contar(total, 'fonte', 'fontes') : 'Sem fontes';
}

/** O nome completo, com um aviso quando é a própria pessoa: "Marina Couto (você)". */
export function nomear({ id, nome }: Pessoa, euId: Id | undefined): string {
  return id === euId ? `${nome} (você)` : nome;
}

/** "Proposta por Camila Duarte em 14/12/2026 · Jurídico · Avaliada por … em 16/12/2026 · 2 fontes" */
export function resumirParaDirecao(decisao: Decisao, euId: Id | undefined): string {
  const { propostaPor, criadoEm, equipeNome, avaliadaPor, avaliadaEm, fontes } = decisao;
  return [
    `Proposta por ${nomear(propostaPor, euId)} em ${dataCurta(criadoEm)}`,
    equipeNome,
    ...(avaliadaPor && avaliadaEm
      ? [`Avaliada por ${nomear(avaliadaPor, euId)} em ${dataCurta(avaliadaEm)}`]
      : []),
    contarFontes(fontes.length),
  ].join(' · ');
}
