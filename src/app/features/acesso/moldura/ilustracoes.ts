import { Component } from '@angular/core';

const styles = `
  :host, svg { display: block; width: 100%; height: 100%; }
  text { dominant-baseline: text-after-edge; }
`;
const host = { 'aria-hidden': 'true' };

/** A pergunta, o número da fonte e a frase exata no documento, ligados por um traço. */
@Component({
  selector: 'app-ilustracao-login',
  templateUrl: './ilustracao-login.svg',
  styles,
  host,
})
export class IlustracaoLogin {}

/** O prédio é uma estante: cada andar é uma equipe, com seus documentos e membros. */
@Component({
  selector: 'app-ilustracao-cadastro',
  templateUrl: './ilustracao-cadastro.svg',
  styles,
  host,
})
export class IlustracaoCadastro {}
