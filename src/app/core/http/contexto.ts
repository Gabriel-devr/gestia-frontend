import { HttpContext, HttpContextToken } from '@angular/common/http';

export const STATUS_TRATADOS_NA_TELA = new HttpContextToken<readonly number[]>(() => []);

/**
 * Avisa o interceptor de erros que a própria tela vai mostrar estes status, por exemplo ao lado
 * do campo de um formulário. Sem isso, a pessoa veria o erro duas vezes: no campo e no toast.
 */
export function tratarNaTela(...status: number[]): HttpContext {
  return new HttpContext().set(STATUS_TRATADOS_NA_TELA, status);
}
