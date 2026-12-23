import type { Contexto, ContextoPublico } from './contexto';

export type Metodo = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/**
 * Quem passa da porta antes de a rota rodar. Toda rota declara o seu, e só `SuperAdmin` deixa
 * entrar quem não tem empresa: assim, nenhum conteúdo chega ao dono da plataforma por descuido.
 */
export type Acesso = 'logado' | 'empresa' | 'SuperAdmin';

export class RespostaMock {
  constructor(
    readonly status: number,
    readonly corpo: unknown = null,
  ) {}
}

export const criado = (corpo: unknown) => new RespostaMock(201, corpo);
export const aceito = (corpo: unknown) => new RespostaMock(202, corpo);
export const semConteudo = () => new RespostaMock(204);

interface RotaBase {
  metodo: Metodo;
  caminho: string;
}

export type Rota =
  | (RotaBase & { acesso: 'publico'; responder: (ctx: ContextoPublico) => unknown })
  | (RotaBase & { acesso: Acesso; responder: (ctx: Contexto) => unknown });

export function rotaPublica(
  metodo: Metodo,
  caminho: string,
  responder: (ctx: ContextoPublico) => unknown,
): Rota {
  return { metodo, caminho, acesso: 'publico', responder };
}

export function rota(
  metodo: Metodo,
  caminho: string,
  acesso: Acesso,
  responder: (ctx: Contexto) => unknown,
): Rota {
  return { metodo, caminho, acesso, responder };
}

/** Vale a primeira rota que combinar: declare os caminhos fixos antes dos que têm parâmetro. */
export function encontrarRota(
  rotas: readonly Rota[],
  metodo: string,
  caminho: string,
): { rota: Rota; params: Record<string, string> } | null {
  const partes = caminho.split('/');
  for (const candidata of rotas) {
    const modelo = candidata.caminho.split('/');
    if (candidata.metodo !== metodo || modelo.length !== partes.length) continue;

    const params: Record<string, string> = {};
    const combina = modelo.every((trecho, i) => {
      const parte = partes[i] ?? '';
      if (!trecho.startsWith(':')) return trecho === parte;
      params[trecho.slice(1)] = decodeURIComponent(parte);
      return parte !== '';
    });
    if (combina) return { rota: candidata, params };
  }
  return null;
}
