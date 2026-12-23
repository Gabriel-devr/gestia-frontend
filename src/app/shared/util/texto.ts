/** Tira acentos e maiúsculas, para "silvia" encontrar "Sílvia". */
function simplificar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

/** Diz se a busca aparece em algum dos textos. Busca vazia encontra tudo. */
export function encontra(busca: string, ...textos: string[]): boolean {
  const procurado = simplificar(busca);
  return textos.some((texto) => simplificar(texto).includes(procurado));
}

/** `contar(2, 'usuário', 'usuários')` devolve "2 usuários". */
export function contar(total: number, singular: string, plural: string): string {
  return `${total} ${total === 1 ? singular : plural}`;
}

export function primeiroNome(nome: string): string {
  return nome.trim().split(/\s+/)[0] ?? '';
}

export function porNome(a: { nome: string }, b: { nome: string }): number {
  return a.nome.localeCompare(b.nome, 'pt-BR');
}
