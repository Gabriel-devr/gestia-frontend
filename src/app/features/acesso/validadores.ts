import type { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { limparCnpj } from './cnpj';

const falta = (n: number, singular: string, plural: string) =>
  n === 1 ? `Falta 1 ${singular}.` : `Faltam ${n} ${plural}.`;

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

export function senhaNova({ value }: AbstractControl<string>): ValidationErrors | null {
  if (!value) return { senha: 'Crie uma senha com 8 caracteres ou mais, com letras e números.' };
  if (value.length < 8) {
    const quantos = falta(8 - value.length, 'caractere', 'caracteres');
    return { senha: `${quantos} Use 8 ou mais, com letras e números.` };
  }
  if (!/\p{L}/u.test(value)) return { senha: 'Falta uma letra. Use letras e números.' };
  if (!/\d/.test(value)) return { senha: 'Falta um número. Use letras e números.' };
  return null;
}

/** Confere só o tamanho. Quem decide se o CNPJ existe é o servidor. */
export function cnpjCompleto({ value }: AbstractControl<string>): ValidationErrors | null {
  const digitados = limparCnpj(value).length;
  if (digitados === 14) return null;
  if (digitados === 0) return { cnpj: 'Digite o CNPJ da empresa.' };
  return { cnpj: `${falta(14 - digitados, 'número', 'números')} O CNPJ tem 14.` };
}
