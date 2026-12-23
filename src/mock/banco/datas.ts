import type { DataHora, DataSemHora } from '@core/models';

function deslocar(dias: number): Date {
  const data = new Date();
  data.setDate(data.getDate() + dias);
  return data;
}

/** Instante `dias` atrás, no horário dado. Nunca passa de agora. */
export function diasAtras(dias: number, hora = 9, minuto = 0): DataHora {
  const data = deslocar(-dias);
  data.setHours(hora, minuto, 0, 0);
  return new Date(Math.min(data.getTime(), Date.now())).toISOString();
}

export function agora(): DataHora {
  return new Date().toISOString();
}

/** Dia no fuso local; `deslocamento` negativo volta no tempo. */
export function dia(deslocamento = 0): DataSemHora {
  return diaDe(deslocar(deslocamento));
}

export function diaDe(instante: Date | DataHora): DataSemHora {
  const data = new Date(instante);
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${String(data.getDate()).padStart(2, '0')}`;
}

export function noMesAtual(instante: DataHora): boolean {
  return diaDe(instante).slice(0, 7) === dia().slice(0, 7);
}

/** Aceita só datas que existem: 2026-02-31 não passa. */
export function dataValida(valor: unknown): valor is DataSemHora {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const data = new Date(`${valor}T00:00:00Z`);
  return !Number.isNaN(data.getTime()) && data.toISOString().startsWith(valor);
}
