import type { CodigoProblema, ProblemDetails } from '@core/models';

/** Falha que o mock devolve no mesmo formato `ProblemDetails` da API. */
export class ErroMock extends Error {
  constructor(readonly problema: ProblemDetails) {
    super(problema.detail ?? problema.title);
  }
}

const TITULOS: Record<number, string> = {
  400: 'Dados inválidos',
  401: 'Não autenticado',
  403: 'Sem permissão',
  404: 'Não encontrado',
  409: 'Conflito',
};

export function falha(status: number, detail: string, codigo?: CodigoProblema): ErroMock {
  return new ErroMock({
    status,
    title: TITULOS[status] ?? 'Erro',
    detail,
    ...(codigo ? { codigo } : {}),
  });
}

export const naoAutenticado = () => falha(401, 'Entre de novo para continuar.');
export const semPermissao = (detail = 'Seu papel não permite esta ação.') => falha(403, detail);
export const naoEncontrado = (oQue: string) => falha(404, `${oQue} não existe.`);

/** Recebe a mensagem de cada campo, ou algo falso quando ele está certo, e lança um 400 com todas. */
export function validar(campos: Record<string, string | false | undefined>): void {
  const errors: Record<string, string[]> = {};
  for (const [campo, mensagem] of Object.entries(campos)) {
    if (mensagem) errors[campo] = [mensagem];
  }
  const primeira = Object.values(errors)[0]?.[0];
  if (primeira) {
    throw new ErroMock({ status: 400, title: 'Dados inválidos', detail: primeira, errors });
  }
}

export function vazio(valor: unknown): boolean {
  return typeof valor !== 'string' || valor.trim() === '';
}

export const obrigatorio = (valor: unknown, mensagem: string) => vazio(valor) && mensagem;

export const emailInvalido = (email: unknown) =>
  (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) &&
  'Informe um e-mail válido.';

export const senhaInvalida = (senha: unknown) =>
  (typeof senha !== 'string' || !/^(?=.*\p{L})(?=.*\d).{8,}$/u.test(senha)) &&
  'Use pelo menos 8 caracteres, com letras e números.';
