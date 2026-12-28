import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { of, throwError } from 'rxjs';
import { AcessoService } from '../data-access/acesso.service';
import { RedefinirSenha } from './redefinir-senha';

describe('RedefinirSenha', () => {
  async function criar(resposta: unknown, token?: string) {
    const encerrar = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { encerrar } },
        { provide: AcessoService, useValue: { redefinirSenha: () => resposta } },
      ],
    });
    const fixture = TestBed.createComponent(RedefinirSenha);
    fixture.componentRef.setInput('token', token);
    await fixture.whenStable();
    const tela = fixture.nativeElement as HTMLElement;
    const enviar = async (nova: string, repetida: string) => {
      const valores = [nova, repetida];
      tela.querySelectorAll('input').forEach((campo, i) => {
        campo.value = valores[i] ?? '';
        campo.dispatchEvent(new Event('input'));
      });
      tela.querySelector('form')!.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
    };
    return { tela, enviar, encerrar };
  }

  it('sem token, já abre como link expirado', async () => {
    const { tela } = await criar(of(undefined));
    expect(tela.querySelector('h1')?.textContent).toBe('Este link não vale mais');
  });

  it('exige a mesma senha nas duas', async () => {
    const { tela, enviar, encerrar } = await criar(of(undefined), 't');
    await enviar('nova12345', 'outra12345');
    expect(tela.textContent).toContain('As duas senhas estão diferentes.');
    expect(encerrar).not.toHaveBeenCalled();
  });

  it('ao salvar, encerra a sessão aberta no navegador', async () => {
    const { tela, enviar, encerrar } = await criar(of(undefined), 't');
    await enviar('nova12345', 'nova12345');
    expect(tela.querySelector('h1')?.textContent).toBe('Senha alterada');
    expect(encerrar).toHaveBeenCalled();
  });

  it('com o link recusado pela API, oferece pedir outro', async () => {
    const erro = new HttpErrorResponse({ status: 400, error: { title: 'Dados inválidos' } });
    const { tela, enviar } = await criar(
      throwError(() => erro),
      't',
    );
    await enviar('nova12345', 'nova12345');
    expect(tela.querySelector('a[href="/esqueci-senha"]')).not.toBeNull();
  });
});
