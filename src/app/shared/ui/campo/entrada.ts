import { Directive, ElementRef, forwardRef, inject, signal } from '@angular/core';
import { ControleDeCampo } from './controle';

/** Input ou textarea de um `app-campo`. */
@Directive({
  selector: 'input[appEntrada], textarea[appEntrada]',
  providers: [{ provide: ControleDeCampo, useExisting: forwardRef(() => Entrada) }],
  host: {
    class: 'campo-entrada',
    '[id]': 'id',
    '[attr.aria-invalid]': 'erros() ? true : null',
    '[attr.aria-describedby]': 'descritoPor()',
  },
})
export class Entrada extends ControleDeCampo {
  private readonly elemento =
    inject<ElementRef<HTMLInputElement | HTMLTextAreaElement>>(ElementRef).nativeElement;

  readonly multilinha = this.elemento.tagName === 'TEXTAREA';
  readonly ehSenha = this.elemento.getAttribute('type') === 'password';
  readonly senhaVisivel = signal(false);

  alternarSenha(): void {
    this.senhaVisivel.update((visivel) => !visivel);
    this.elemento.setAttribute('type', this.senhaVisivel() ? 'text' : 'password');
  }
}
