// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const gestia = require('./tools/eslint/fronteiras');

module.exports = defineConfig([
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    plugins: { gestia },
    processor: angular.processInlineTemplates,
    rules: {
      'gestia/fronteiras': 'error',
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'app', style: 'camelCase' },
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'app', style: 'kebab-case' },
      ],
    },
  },
  {
    // Só os services de data-access e o core falam com a API.
    files: ['src/app/**/*.ts'],
    ignores: [
      'src/app/core/**',
      'src/app/**/data-access/**',
      'src/app/app.config.ts',
      '**/*.spec.ts',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@angular/common/http',
              importNames: ['HttpClient', 'HttpBackend', 'httpResource'],
              message: 'Use um service da pasta data-access do módulo.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {
      // O template desses componentes já traz o nome acessível.
      '@angular-eslint/template/elements-content': [
        'error',
        { allowList: ['appBotaoIcone', 'appMarcador'] },
      ],
    },
  },
]);
