import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { focarPrimeiroErro } from '../../util/foco';
import { Campo } from './campo';
import { Entrada } from './entrada';

@Component({
  imports: [Campo, Entrada, ReactiveFormsModule],
  template: `
    <form [formGroup]="formulario">
      <app-campo rotulo="Nome" ajuda="Como aparece para a equipe.">
        <input appEntrada formControlName="nome" />
      </app-campo>
      <app-campo rotulo="Senha">
        <input appEntrada type="password" formControlName="senha" />
      </app-campo>
    </form>
  `,
})
class Anfitriao {
  readonly formulario = new FormGroup({
    nome: new FormControl('', Validators.required),
    senha: new FormControl('gestia', Validators.minLength(8)),
  });
}

describe('Campo', () => {
  async function criar() {
    const fixture = TestBed.createComponent(Anfitriao);
    await fixture.whenStable();
    const raiz = fixture.nativeElement as HTMLElement;
    const [nome, senha] = [...raiz.querySelectorAll('input')];
    return { fixture, raiz, nome, senha, formulario: fixture.componentInstance.formulario };
  }

  it('liga o rótulo e a ajuda ao campo', async () => {
    const { raiz, nome } = await criar();
    expect(raiz.querySelector('label')!.htmlFor).toBe(nome.id);
    const ajuda = document.getElementById(nome.getAttribute('aria-describedby')!);
    expect((ajuda ?? raiz).textContent).toContain('Como aparece para a equipe.');
  });

  it('só mostra o erro depois que a pessoa passa pelo campo', async () => {
    const { fixture, raiz, nome } = await criar();
    expect(raiz.querySelector('.campo-com-erro')).toBeNull();

    nome.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(raiz.querySelectorAll('.campo-com-erro')).toHaveLength(1);
    expect(nome.getAttribute('aria-invalid')).toBe('true');
    expect(raiz.textContent).not.toContain('Como aparece para a equipe.');
  });

  it('mostra o erro que veio da API', async () => {
    const { fixture, raiz, formulario } = await criar();
    formulario.controls.nome.setValue('Compras');
    formulario.controls.nome.setErrors({ servidor: 'Já existe uma equipe com esse nome.' });
    formulario.controls.nome.markAsTouched();
    await fixture.whenStable();
    expect(raiz.textContent).toContain('Já existe uma equipe com esse nome.');
  });

  it('diz o tamanho que falta na senha', async () => {
    const { fixture, raiz, formulario } = await criar();
    formulario.controls.senha.markAsTouched();
    await fixture.whenStable();
    expect(raiz.textContent).toContain('Use pelo menos 8 caracteres.');
  });

  it('mostra e esconde a senha sem mandar o formulário', async () => {
    const { fixture, raiz, senha } = await criar();
    const botao = raiz.querySelector<HTMLButtonElement>('.campo-senha')!;
    expect(botao.type).toBe('button');
    botao.click();
    await fixture.whenStable();
    expect(senha.type).toBe('text');
    botao.click();
    await fixture.whenStable();
    expect(senha.type).toBe('password');
  });

  it('leva o foco ao primeiro campo com erro', async () => {
    const { fixture, raiz, nome, formulario } = await criar();
    document.body.append(raiz);
    formulario.markAllAsTouched();
    await fixture.whenStable();
    focarPrimeiroErro(raiz);
    await vi.waitFor(() => expect(document.activeElement).toBe(nome));
  });
});
