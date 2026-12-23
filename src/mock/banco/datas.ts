import type { DataHora, DataSemHora } from '@core/models';

const DIA_EM_MS = 86_400_000;

/** O dia que as telas do design chamam de hoje. As sementes usam as datas de lá. */
const HOJE_NO_DESIGN = '2026-12-22';

function deslocar(dias: number): Date {
  const data = new Date();
  data.setDate(data.getDate() + dias);
  return data;
}

function diasDesdeODesign(data: DataSemHora): number {
  return Math.round((Date.parse(data) - Date.parse(HOJE_NO_DESIGN)) / DIA_EM_MS);
}

/** Dia do design trazido para perto de hoje: `2026-12-23` lá é sempre o amanhã de quem usa. */
export function diaDoDesign(data: DataSemHora): DataSemHora {
  return dia(diasDesdeODesign(data));
}

/** Igual a `diaDoDesign`, com horário. Nunca passa de agora. */
export function noDesign(data: DataSemHora, horario = '09:00'): DataHora {
  const [hora = 9, minuto = 0] = horario.split(':').map(Number);
  const instante = deslocar(diasDesdeODesign(data));
  instante.setHours(hora, minuto, 0, 0);
  return new Date(Math.min(instante.getTime(), Date.now())).toISOString();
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

/** Primeiro e último dia do intervalo de meses, contado a partir do mês atual. */
export function meses(primeiro: number, ultimo = primeiro) {
  const hoje = new Date();
  return {
    periodoInicio: diaDe(new Date(hoje.getFullYear(), hoje.getMonth() + primeiro, 1)),
    periodoFim: diaDe(new Date(hoje.getFullYear(), hoje.getMonth() + ultimo + 1, 0)),
  };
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
