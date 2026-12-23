import { primeiroNome } from './texto';

/** "Bom dia, Helena", conforme a hora de quem lê. */
export function saudar(nome: string, hora = new Date().getHours()): string {
  const saudacao = hora < 5 || hora >= 18 ? 'Boa noite' : hora < 12 ? 'Bom dia' : 'Boa tarde';
  return `${saudacao}, ${primeiroNome(nome)}`;
}
