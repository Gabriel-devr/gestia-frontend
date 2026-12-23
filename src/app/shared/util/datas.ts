import type { DataSemHora } from '@core/models';

/** Dia no fuso da pessoa. `toISOString()` usaria UTC e adiantaria a data à noite no Brasil. */
export function paraDataSemHora(data: Date): DataSemHora {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}

export function hoje(): DataSemHora {
  return paraDataSemHora(new Date());
}
