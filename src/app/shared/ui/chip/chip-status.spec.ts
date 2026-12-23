import {
  STATUS_ACAO,
  STATUS_DECISAO,
  STATUS_DOCUMENTO,
  STATUS_INDEXACAO,
  STATUS_ORGANIZACAO,
} from '@core/models';
import { TestBed } from '@angular/core/testing';
import { ChipStatus, rotuloDoStatus } from './chip-status';

describe('ChipStatus', () => {
  it('escreve os status da API em português, com acento e espaço', () => {
    expect(rotuloDoStatus('AguardandoAprovacao')).toBe('Aguardando aprovação');
    expect(rotuloDoStatus('EmAndamento')).toBe('Em andamento');
    expect(rotuloDoStatus('Substituido')).toBe('Substituído');
  });

  it('tem texto para todos os status dos enums', () => {
    const todos = [
      ...STATUS_DECISAO,
      ...STATUS_ACAO,
      ...STATUS_DOCUMENTO,
      ...STATUS_INDEXACAO,
      ...STATUS_ORGANIZACAO,
    ];
    for (const status of todos) {
      const fixture = TestBed.createComponent(ChipStatus);
      fixture.componentRef.setInput('status', status);
      fixture.detectChanges();
      expect((fixture.nativeElement as HTMLElement).textContent!.trim(), status).not.toBe('');
    }
  });
});
