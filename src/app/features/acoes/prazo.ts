import type { Acao, DataSemHora } from '@core/models';
import { hoje } from '@shared/util/datas';
import { dataCurta, diaDaSemana, diasAte, diaDoInstante } from '@shared/util/tempo';

export type GrupoDePrazo = 'atrasadas' | 'semana' | 'depois';

/** A semana vai até domingo. */
export function grupoDoPrazo(prazo: DataSemHora, dia = hoje()): GrupoDePrazo {
  const dias = diasAte(prazo, dia);
  if (dias < 0) return 'atrasadas';
  return dias <= 6 - diaDaSemana(dia) ? 'semana' : 'depois';
}

export function estaEmAberto({ status }: Pick<Acao, 'status'>): boolean {
  return status === 'Aberta' || status === 'EmAndamento';
}

export function estaAtrasada(acao: Pick<Acao, 'status' | 'prazo'>): boolean {
  return estaEmAberto(acao) && diasAte(acao.prazo) < 0;
}

const semana = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', timeZone: 'UTC' });

/** O que a data significa agora: "Venceu há 4 dias", "Amanhã", "Quinta-feira", "Em 17 dias". */
export function explicarPrazo(acao: Pick<Acao, 'status' | 'prazo' | 'concluidaEm'>): string {
  if (acao.status === 'Cancelada') return 'Cancelada';
  if (acao.status === 'Concluida') {
    if (!acao.concluidaEm) return 'Concluída';
    const hojeMesmo = diaDoInstante(acao.concluidaEm) === hoje();
    return hojeMesmo ? 'Concluída hoje' : `Concluída em ${dataCurta(acao.concluidaEm)}`;
  }

  const dias = diasAte(acao.prazo);
  if (dias < -1) return `Venceu há ${-dias} dias`;
  if (dias === -1) return 'Venceu ontem';
  if (dias === 0) return 'Hoje';
  if (dias === 1) return 'Amanhã';
  if (grupoDoPrazo(acao.prazo) === 'depois') return `Em ${dias} dias`;
  const nome = semana.format(new Date(`${acao.prazo}T00:00:00Z`));
  return nome.charAt(0).toUpperCase() + nome.slice(1);
}
