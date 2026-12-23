import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { of, throwError } from 'rxjs';
import { Login } from './login';

describe('Login', () => {
  async function criar(resposta: unknown, entradas: Record<string, unknown> = {}) {
    const entrar = vi.fn(() => resposta);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { entrar, papelSistema: () => 'Admin' } },
      ],
    });
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(Login);
    for (const [nome, valor] of Object.entries(entradas))
      fixture.componentRef.setInput(nome, valor);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const tela = fixture.nativeElement as HTMLElement;
    const [email, senha] = [...tela.querySelectorAll('input')] as [
      HTMLInputElement,
      HTMLInputElement,
    ];
    const enviar = async (comEmail: string, comSenha: string) => {
      email.value = comEmail;
      senha.value = comSenha;
      for (const campo of [email, senha]) campo.dispatchEvent(new Event('input'));
      tela.querySelector('form')!.dispatchEvent(new Event('submit'));
      await new Promise((pronto) => requestAnimationFrame(pronto));
      await fixture.whenStable();
    };
    return { tela, email, senha, enviar, entrar, navegar };
  }

  const recusa = (status: number, codigo: string) =>
    throwError(() => new HttpErrorResponse({ status, error: { title: 'Erro', codigo } }));

  it('explica o que falta sem chamar a API', async () => {
    const { tela, enviar, entrar } = await criar(of({}));
    await enviar('marina@aurora', '');
    expect(tela.textContent).toContain('Complete o e-mail, como nome@empresa.com.br.');
    expect(tela.textContent).toContain('Digite a sua senha.');
    expect(entrar).not.toHaveBeenCalled();
  });

  it('na recusa, mantém o e-mail, limpa a senha sem marcá-la e leva o foco ao alerta', async () => {
    const { tela, email, senha, enviar } = await criar(recusa(401, 'credenciais_invalidas'));
    await enviar('marina@aurora.com.br', 'errada123');
    expect(email.value).toBe('marina@aurora.com.br');
    expect(senha.value).toBe('');
    expect(tela.querySelector('.campo-com-erro')).toBeNull();
    expect(document.activeElement?.getAttribute('role')).toBe('alert');
    expect(document.activeElement?.textContent).toContain('E-mail ou senha incorretos');
  });

  it('avisa quando a empresa está suspensa', async () => {
    const { tela, enviar } = await criar(recusa(403, 'empresa_suspensa'));
    await enviar('ana@delta.com.br', 'qualquer1');
    expect(tela.querySelector('[role=alert]')?.className).toContain('aviso');
  });

  it.each([
    [undefined, '/empresa/painel'],
    ['/empresa/usuarios?busca=ana', '/empresa/usuarios?busca=ana'],
    ['//site-alheio.example', '/empresa/painel'],
    ['/\\site-alheio.example', '/empresa/painel'],
    ['https://site-alheio.example', '/empresa/painel'],
  ])('com voltar=%s, abre %s', async (voltar, destino) => {
    const { enviar, navegar } = await criar(of({}), { voltar });
    await enviar('helena@aurora.com.br', 'qualquer1');
    expect(navegar).toHaveBeenCalledWith(destino, expect.objectContaining({ replaceUrl: true }));
  });

  it('na plataforma, não oferece conta nova nem troca de senha', async () => {
    const { tela } = await criar(of({}), { plataforma: true });
    expect(tela.querySelector('a[href="/cadastro"], a[href="/esqueci-senha"]')).toBeNull();
  });
});
