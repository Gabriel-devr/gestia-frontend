/** Identificador (`Guid`) no formato em que a API o envia. */
export type Id = string;

/** Instante em UTC, no formato ISO 8601: `2026-12-23T13:00:00Z`. */
export type DataHora = string;

/** Dia sem horário: `2026-12-23`. */
export type DataSemHora = string;

/** Pessoa citada em outro registro. As telas mostram sempre o nome, nunca só o id. */
export interface Pessoa {
  id: Id;
  nome: string;
}
