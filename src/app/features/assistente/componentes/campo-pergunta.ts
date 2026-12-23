import {
  booleanAttribute,
  Component,
  type ElementRef,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Botao } from '@shared/ui/botao/botao';

let proximoId = 0;

/** Campo de pergunta: grande na abertura, em uma linha depois de uma resposta. Enter envia. */
@Component({
  selector: 'app-campo-pergunta',
  imports: [Botao, FormsModule],
  template: `
    <form (submit)="enviar($event)" [class.compacto]="compacto()" [class.com-erro]="vazia()">
      <label class="so-leitor" [for]="id">
        {{ compacto() ? 'Faça outra pergunta' : 'Sua pergunta' }}
      </label>
      <textarea
        #campo
        name="pergunta"
        rows="1"
        enterkeyhint="send"
        [id]="id"
        [placeholder]="
          compacto()
            ? 'Faça outra pergunta'
            : 'Pergunte como faria a um colega. Ex.: quem aprova um aditivo?'
        "
        [attr.aria-invalid]="vazia() ? true : null"
        [attr.aria-describedby]="id + '-apoio'"
        [ngModel]="texto()"
        (ngModelChange)="digitar($event)"
        (keydown.enter)="teclarEnter($event)"
      ></textarea>
      <div class="rodape">
        <p [id]="id + '-apoio'" [class.erro]="vazia()" [class.so-leitor]="compacto() && !vazia()">
          {{ vazia() ? 'Escreva sua pergunta.' : apoio() }}
        </p>
        <button appBotao variante="primario" type="submit">Perguntar</button>
      </div>
    </form>
  `,
  styles: `
    form {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 152px;
      padding: 20px 20px 16px;
      border-radius: var(--raio-3);
      background: var(--cor-superficie);
      box-shadow: inset 0 0 0 1px var(--cor-borda-campo);
      transition: box-shadow var(--tempo-cor) ease-out;

      &:hover {
        box-shadow: inset 0 0 0 1px var(--cor-tinta);
      }

      &.com-erro {
        box-shadow: inset 0 0 0 2px var(--cor-erro);
      }

      &:has(textarea:focus) {
        outline: 2px solid var(--cor-foco);
        outline-offset: 2px;
        box-shadow: 0 0 0 2px var(--cor-superficie);
      }
    }

    textarea {
      width: 100%;
      min-height: 54px;
      max-height: 216px;
      padding: 0;
      border: 0;
      background: none;
      color: var(--cor-tinta);
      font: var(--tipo-corpo-grande);
      field-sizing: content;
      resize: none;

      &::placeholder {
        color: var(--cor-texto-terciario);
        opacity: 1;
      }

      /* O foco aparece na caixa inteira. */
      &:focus-visible {
        outline: none;
        box-shadow: none;
      }
    }

    .rodape {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    p {
      color: var(--cor-texto-secundario);
      font: var(--tipo-legenda);

      &.erro {
        color: var(--cor-erro);
      }
    }

    .compacto {
      flex-direction: row;
      align-items: center;
      gap: 16px;
      min-height: 64px;
      padding: 11px 12px 11px 20px;

      > textarea {
        min-height: 27px;
        max-height: 135px;
      }
    }
  `,
})
export class CampoPergunta {
  protected readonly id = `pergunta-${++proximoId}`;

  readonly compacto = input(false, { transform: booleanAttribute });
  /** Onde o assistente vai procurar. */
  readonly apoio = input('');
  readonly texto = model('');
  readonly perguntar = output<string>();

  /** Tentou enviar sem escrever nada. */
  protected readonly vazia = signal(false);
  private readonly campo = viewChild.required<ElementRef<HTMLTextAreaElement>>('campo');

  focar(): void {
    this.campo().nativeElement.focus();
  }

  protected digitar(texto: string): void {
    this.texto.set(texto);
    if (texto.trim()) this.vazia.set(false);
  }

  /** Shift+Enter quebra a linha. Durante a composição de um acento, o Enter é do teclado. */
  protected teclarEnter(evento: Event): void {
    const { shiftKey, isComposing } = evento as KeyboardEvent;
    if (!shiftKey && !isComposing) this.enviar(evento);
  }

  protected enviar(evento: Event): void {
    evento.preventDefault();
    const pergunta = this.texto().trim();
    if (pergunta) {
      this.perguntar.emit(pergunta);
      return;
    }
    this.vazia.set(true);
    this.focar();
  }
}
