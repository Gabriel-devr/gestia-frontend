import type { ValidationErrors } from '@angular/forms';

export type MensagensDeErro = Record<string, string>;

const PADRAO: Record<string, (detalhe: never) => string> = {
  required: () => 'Preencha este campo.',
  email: () => 'Digite um e-mail válido, como nome@empresa.com.br.',
  minlength: ({ requiredLength }: { requiredLength: number }) =>
    `Use pelo menos ${requiredLength} caracteres.`,
  maxlength: ({ requiredLength }: { requiredLength: number }) =>
    `Use no máximo ${requiredLength} caracteres.`,
};

/**
 * Texto do primeiro erro. A tela pode trocar cada mensagem; um erro cujo valor já é texto, como
 * os que vêm da API em `setErrors({ servidor: '...' })`, aparece como está.
 */
export function mensagemDeErro(
  erros: ValidationErrors | null,
  mensagens: MensagensDeErro = {},
): string | null {
  const primeiro = Object.entries(erros ?? {})[0];
  if (!primeiro) return null;
  const [chave, detalhe] = primeiro as [string, never];
  if (mensagens[chave]) return mensagens[chave];
  if (typeof detalhe === 'string') return detalhe;
  return PADRAO[chave]?.(detalhe) ?? 'Confira este campo.';
}
