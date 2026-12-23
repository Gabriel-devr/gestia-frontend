import { InjectionToken, type Type } from '@angular/core';

export interface OpcoesToast {
  /** O que fazer agora. O título já diz o que houve. */
  detalhe?: string;
  /** No máximo uma, com um verbo: "Criar ação". */
  acao?: { rotulo: string; executar: () => void };
}

export interface DadosToast extends OpcoesToast {
  tipo: 'sucesso' | 'erro' | 'info';
  titulo: string;
}

/** Quem desenha o toast, com o componente e o Material. */
export interface ExibidorDeToast {
  mostrar(dados: DadosToast): void;
  fechar(): void;
}

/**
 * Traz o exibidor sob demanda, para o Material não pesar no pacote inicial. O core só conhece o
 * contrato; o visual fica em `shared/ui` e é ligado em `app.config.ts`.
 */
export const CARREGAR_TOAST = new InjectionToken<() => Promise<Type<ExibidorDeToast>>>(
  'CARREGAR_TOAST',
);
