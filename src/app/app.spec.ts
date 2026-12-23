import { DatePipe } from '@angular/common';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { appConfig } from './app.config';

describe('App', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: appConfig.providers }));

  it('inicia', () => {
    expect(TestBed.createComponent(App).componentInstance).toBeTruthy();
  });

  it('formata datas em português do Brasil', () => {
    const data = new DatePipe(TestBed.inject(LOCALE_ID)).transform('2026-12-23', "d 'de' MMMM");
    expect(data).toBe('23 de dezembro');
  });
});
