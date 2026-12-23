import { TestBed } from '@angular/core/testing';
import { MAT_SNACK_BAR_DATA, MatSnackBarRef } from '@angular/material/snack-bar';
import type { DadosToast } from '@core/notificacoes/toast';
import { Toast } from './toast';

describe('Toast', () => {
  function criar(dados: DadosToast) {
    const dismiss = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        { provide: MAT_SNACK_BAR_DATA, useValue: dados },
        { provide: MatSnackBarRef, useValue: { dismiss } },
      ],
    });
    const fixture = TestBed.createComponent(Toast);
    fixture.detectChanges();
    return { dismiss, toast: fixture.nativeElement as HTMLElement };
  }

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('some em 6 segundos', () => {
    const { dismiss } = criar({ tipo: 'sucesso', titulo: 'Salvo' });
    vi.advanceTimersByTime(5999);
    expect(dismiss).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(dismiss).toHaveBeenCalled();
  });

  it('o de erro fica até ser fechado', () => {
    const { dismiss, toast } = criar({ tipo: 'erro', titulo: 'Falhou' });
    vi.advanceTimersByTime(60_000);
    expect(dismiss).not.toHaveBeenCalled();
    toast.querySelector('button')!.click();
    expect(dismiss).toHaveBeenCalled();
  });

  it('espera enquanto o mouse ou o foco está nele', () => {
    const { dismiss, toast } = criar({ tipo: 'info', titulo: 'Indexando' });
    toast.dispatchEvent(new Event('pointerenter'));
    toast.dispatchEvent(new Event('focusin'));
    toast.dispatchEvent(new Event('pointerleave'));
    vi.advanceTimersByTime(60_000);
    expect(dismiss).not.toHaveBeenCalled();
    toast.dispatchEvent(new Event('focusout'));
    vi.advanceTimersByTime(6000);
    expect(dismiss).toHaveBeenCalled();
  });

  it('executa a ação e fecha', () => {
    const executar = vi.fn();
    const { dismiss, toast } = criar({
      tipo: 'sucesso',
      titulo: 'Decisão aprovada',
      acao: { rotulo: 'Criar ação', executar },
    });
    toast.querySelector<HTMLButtonElement>('.ligacao')!.click();
    expect(executar).toHaveBeenCalled();
    expect(dismiss).toHaveBeenCalled();
  });
});
