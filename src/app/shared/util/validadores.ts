import type { AbstractControl, FormGroup, ValidationErrors, ValidatorFn } from '@angular/forms';
import { lerProblema } from '@core/http/problema';

/** O `Validators.required` aceita só espaços; nome feito de espaços não vale. */
export function preenchido(mensagem: string): ValidatorFn {
  return ({ value }: AbstractControl<string>) => (value.trim() ? null : { vazio: mensagem });
}

/** Mais exigente que o `Validators.email`, que deixa passar um domínio sem ponto. */
export function emailCompleto({ value }: AbstractControl<string>): ValidationErrors | null {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
    ? null
    : { email: 'Complete o e-mail, como nome@empresa.com.br.' };
}

export function senhaForte({ value }: AbstractControl<string>): ValidationErrors | null {
  return /^(?=.*\p{L})(?=.*\d).{8,}$/u.test(value)
    ? null
    : { senha: 'Use pelo menos 8 caracteres, com letras e números.' };
}

/**
 * Põe em cada campo a mensagem que a API devolveu para ele. O erro some quando a pessoa muda o
 * campo. Devolve falso se nenhuma mensagem era de um campo deste formulário.
 */
export function mostrarErrosDaApi(formulario: FormGroup, erro: unknown): boolean {
  let mostrou = false;
  for (const [campo, [mensagem]] of Object.entries(lerProblema(erro).errors ?? {})) {
    const controle = formulario.get(campo);
    if (!controle || !mensagem) continue;
    controle.setErrors({ servidor: mensagem });
    mostrou = true;
  }
  return mostrou;
}
