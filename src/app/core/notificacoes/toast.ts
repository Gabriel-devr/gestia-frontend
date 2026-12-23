import type { ComponentType } from '@angular/cdk/portal';
import { InjectionToken } from '@angular/core';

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

/**
 * Componente que desenha o toast, com os dados em `MAT_SNACK_BAR_DATA`. O core só conhece o
 * contrato; o visual fica em `shared/ui` e é ligado em `app.config.ts`.
 */
export const COMPONENTE_TOAST = new InjectionToken<ComponentType<unknown>>('COMPONENTE_TOAST');
