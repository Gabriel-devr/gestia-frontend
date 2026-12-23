// @ts-check
const path = require('node:path');

/**
 * Regra que mantém as camadas do projeto separadas. Resolve tanto os aliases quanto os
 * caminhos relativos, para que `../acoes/...` não fure o que `@features/acoes/...` proíbe.
 *
 * O que cada camada pode importar, além dela mesma:
 */
const PERMITIDOS = {
  core: ['environments'],
  shared: ['core'],
  layout: ['core', 'shared'],
  features: ['core', 'shared'],
  mock: ['core', 'environments'],
  environments: ['mock'],
  // Arquivos soltos em src/ e src/app/ (main.ts, app.config.ts, app.routes.ts).
  raiz: ['core', 'shared', 'layout', 'features', 'environments'],
};

const ALIASES = {
  '@core/': 'app/core/',
  '@shared/': 'app/shared/',
  '@features/': 'app/features/',
  '@layout/': 'app/layout/',
  '@mock/': 'mock/',
  '@environments/': 'environments/',
};

/** @param {string} arquivo caminho a partir de src/, com barras normais */
function identificar(arquivo) {
  const partes = arquivo.split('/');
  if (partes[0] === 'mock' || partes[0] === 'environments') return { camada: partes[0] };
  if (partes[0] === 'app' && partes.length > 2) {
    return { camada: partes[1], modulo: partes[1] === 'features' ? partes[2] : undefined };
  }
  return { camada: 'raiz' };
}

/** @type {import('eslint').Rule.RuleModule} */
const regra = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      camada: '"{{origem}}" não pode importar de "{{destino}}". Veja as camadas no README.',
      modulo:
        'O módulo "{{origem}}" não pode importar do módulo "{{destino}}". Leve o que for comum para shared/ ou navegue pela rota.',
    },
  },
  create(context) {
    const raizSrc = path.join(context.cwd, 'src');
    const relativo = path.relative(raizSrc, context.filename).replaceAll('\\', '/');
    if (relativo.startsWith('..')) return {};
    const origem = identificar(relativo);

    /** @param {any} fonte */
    function verificar(fonte) {
      if (!fonte || typeof fonte.value !== 'string') return;
      const caminho = fonte.value;
      const alias = Object.entries(ALIASES).find(([prefixo]) => caminho.startsWith(prefixo));
      let destino;
      if (alias) destino = alias[1] + caminho.slice(alias[0].length);
      else if (caminho.startsWith('.')) {
        destino = path.posix.normalize(path.posix.join(path.posix.dirname(relativo), caminho));
      } else return;

      const alvo = identificar(destino);
      if (alvo.camada === origem.camada) {
        if (origem.modulo && alvo.modulo && origem.modulo !== alvo.modulo) {
          context.report({
            node: fonte,
            messageId: 'modulo',
            data: { origem: origem.modulo, destino: alvo.modulo },
          });
        }
        return;
      }
      const permitidos = /** @type {Record<string, string[]>} */ (PERMITIDOS)[origem.camada] ?? [];
      if (!permitidos.includes(alvo.camada)) {
        context.report({
          node: fonte,
          messageId: 'camada',
          data: { origem: origem.camada, destino: alvo.camada },
        });
      }
    }

    return {
      ImportDeclaration: (no) => verificar(no.source),
      ImportExpression: (no) => verificar(no.source),
      ExportNamedDeclaration: (no) => verificar(no.source),
      ExportAllDeclaration: (no) => verificar(no.source),
    };
  },
};

module.exports = { rules: { fronteiras: regra } };
