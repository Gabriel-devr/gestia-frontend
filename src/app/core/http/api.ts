import { HttpParams } from '@angular/common/http';
import { environment } from '@environments/environment';

const RAIZ = `${environment.apiUrl}/api`;

/** Monta a URL de um endpoint: `api('/me')`. */
export function api(caminho: `/${string}`): string {
  return RAIZ + caminho;
}

/** Diz se a URL é da nossa API; só para ela o token pode ser enviado. */
export function ehDaApi(url: string): boolean {
  return url.startsWith(`${RAIZ}/`);
}

/** Converte um filtro em query string, deixando de fora o que não foi preenchido. */
export function parametros(filtro: object = {}): HttpParams {
  return Object.entries(filtro).reduce(
    (params, [chave, valor]) =>
      valor === undefined || valor === null || valor === ''
        ? params
        : params.set(chave, String(valor)),
    new HttpParams(),
  );
}
