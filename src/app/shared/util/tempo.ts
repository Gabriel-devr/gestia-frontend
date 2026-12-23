import { formatDate } from '@angular/common';
import type { DataHora, DataSemHora } from '@core/models';
import { hoje, paraDataSemHora } from './datas';

const DIA_EM_MS = 86_400_000;

/** Dia, no fuso da pessoa, em que um instante aconteceu. */
export function diaDoInstante(instante: DataHora): DataSemHora {
  return paraDataSemHora(new Date(instante));
}

/** `22/12/2026`. O formato é só numérico, então o idioma não muda o resultado. */
export function dataCurta(data: DataHora | DataSemHora): string {
  return formatDate(data, 'dd/MM/yyyy', 'en-US');
}

/** `14:20` */
export function horaCurta(instante: DataHora): string {
  return formatDate(instante, 'HH:mm', 'en-US');
}

/** Dias de hoje até a data; negativo se ela já passou. */
export function diasAte(data: DataSemHora, referencia = hoje()): number {
  return Math.round((Date.parse(data) - Date.parse(referencia)) / DIA_EM_MS);
}

/** Posição do dia na semana, de 0 (segunda) a 6 (domingo). */
export function diaDaSemana(data: DataSemHora): number {
  return (new Date(`${data}T00:00:00Z`).getUTCDay() + 6) % 7;
}

/** Há quanto tempo, em dias: "hoje", "ontem" ou "há 5 dias". */
export function haQuantosDias(instante: DataHora): string {
  const dias = -diasAte(diaDoInstante(instante));
  if (dias <= 0) return 'hoje';
  return dias === 1 ? 'ontem' : `há ${dias} dias`;
}

/** Continua uma frase: "hoje, às 14:20", "ontem, às 09:10" ou "em 14/12/2026". */
export function quando(instante: DataHora): string {
  const dias = diasAte(diaDoInstante(instante));
  if (dias === 0) return `hoje, às ${horaCurta(instante)}`;
  if (dias === -1) return `ontem, às ${horaCurta(instante)}`;
  return `em ${dataCurta(instante)}`;
}
