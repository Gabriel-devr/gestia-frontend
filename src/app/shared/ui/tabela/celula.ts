import { Directive, inject, input, TemplateRef } from '@angular/core';

/**
 * Conteúdo de uma coluna. `appCelulaDe` só existe para o TypeScript saber o tipo da linha.
 *
 * ```html
 * <ng-template appCelula="titulo" [appCelulaDe]="documentos()" let-documento>
 *   {{ documento.titulo }}
 * </ng-template>
 * ```
 */
@Directive({ selector: 'ng-template[appCelula]' })
export class Celula<T> {
  readonly appCelula = input.required<string>();
  readonly appCelulaDe = input<readonly T[]>();
  readonly template = inject<TemplateRef<{ $implicit: T }>>(TemplateRef);

  /* eslint-disable @typescript-eslint/no-unused-vars -- assinatura exigida pelo Angular */
  static ngTemplateContextGuard<T>(
    _celula: Celula<T>,
    contexto: unknown,
  ): contexto is { $implicit: T } {
    return true;
  }
}
