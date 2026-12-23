import type { AbstractControl, ValidatorFn } from '@angular/forms';
import { FormControl } from '@angular/forms';
import { formatarCnpj, limparCnpj } from './cnpj';
import { emailCompleto } from '@shared/util/validadores';
import { cnpjCompleto, senhaNova } from './validadores';

const mensagem = (validar: ValidatorFn, valor: string) => {
  const controle: AbstractControl = new FormControl(valor);
  return Object.values(validar(controle) ?? {})[0] ?? null;
};

describe('CNPJ', () => {
  it.each([
    ['', ''],
    ['12', '12'],
    ['123', '12.3'],
    ['12345678000190', '12.345.678/0001-90'],
    ['12.345.678/0001-90 ', '12.345.678/0001-90'],
    ['1234567800019099', '12.345.678/0001-90'],
    ['12abc34501de35', '12.ABC.345/01DE-35'],
  ])('pontua "%s"', (digitado, esperado) => {
    expect(formatarCnpj(digitado)).toBe(esperado);
  });

  it('os dois últimos são sempre números', () => {
    expect(limparCnpj('12ABC34501DEAB35')).toBe('12ABC34501DE35');
  });

  it.each([
    ['12.345.678/0001-9', 'Falta 1 número. O CNPJ tem 14.'],
    ['12.345.678/0001', 'Faltam 2 números. O CNPJ tem 14.'],
    ['12.345.678/0001-90', null],
  ])('diz quanto falta em %s', (valor, esperado) => {
    expect(mensagem(cnpjCompleto, valor)).toBe(esperado);
  });
});

describe('validação de acesso', () => {
  it('pede o e-mail inteiro', () => {
    expect(mensagem(emailCompleto, 'marina@aurora')).toContain('Complete o e-mail');
    expect(mensagem(emailCompleto, ' marina@aurora.com.br ')).toBeNull();
  });

  it.each([
    ['abc123', 'Faltam 2 caracteres. Use 8 ou mais, com letras e números.'],
    ['12345678', 'Falta uma letra. Use letras e números.'],
    ['abcdefgh', 'Falta um número. Use letras e números.'],
    ['abcd1234', null],
  ])('explica o que falta na senha %s', (valor, esperado) => {
    expect(mensagem(senhaNova, valor)).toBe(esperado);
  });
});
