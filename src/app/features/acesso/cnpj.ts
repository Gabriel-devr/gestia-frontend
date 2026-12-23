import { Directive, ElementRef, inject } from '@angular/core';
import { NgControl } from '@angular/forms';

/** Tira a pontuação. Desde 2026 as doze primeiras posições também aceitam letras. */
export function limparCnpj(texto: string): string {
  const util = texto.toUpperCase().replace(/[^A-Z0-9]/g, '');
  return (util.slice(0, 12) + util.slice(12).replace(/\D/g, '')).slice(0, 14);
}

export function formatarCnpj(texto: string): string {
  const c = limparCnpj(texto);
  return [
    c.slice(0, 2),
    c.slice(2, 5) && `.${c.slice(2, 5)}`,
    c.slice(5, 8) && `.${c.slice(5, 8)}`,
    c.slice(8, 12) && `/${c.slice(8, 12)}`,
    c.slice(12) && `-${c.slice(12)}`,
  ].join('');
}

/** Pontua o CNPJ enquanto a pessoa digita ou cola, sem tirar o cursor do lugar. */
@Directive({
  selector: 'input[appMascaraCnpj]',
  host: { '(input)': 'formatar()' },
})
export class MascaraCnpj {
  private readonly input = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private readonly controle = inject(NgControl, { self: true });

  protected formatar(): void {
    const { value, selectionStart } = this.input;
    const formatado = formatarCnpj(value);
    if (formatado === value) return;
    const cursor = selectionStart ?? value.length;
    const noFim = cursor === value.length;
    const antes = formatarCnpj(value.slice(0, cursor)).length;
    this.controle.control?.setValue(formatado);
    const posicao = noFim ? formatado.length : antes;
    this.input.setSelectionRange(posicao, posicao);
  }
}
