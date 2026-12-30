/* eslint-env node */
require('@rushstack/eslint-patch/modern-module-resolution')

module.exports = {
  root: true,
  env: {
    browser: true,
    node: true,
    es2022: true
  },
  extends: [
    'plugin:vue/vue3-essential',
    'eslint:recommended',
    '@vue/eslint-config-typescript',
    '@vue/eslint-config-prettier/skip-formatting'
  ],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module'
  },
  rules: {
    'vue/multi-word-component-names': 'off',
    'prefer-rest-params': 'off',
    '@typescript-eslint/no-var-requires': 'off',
    '@typescript-eslint/semi': ['error', 'never'],
    'comma-spacing': 'warn',
    'object-curly-spacing': ['error', 'always'],
    semi: 'off',
    'space-before-blocks': ['warn', 'always'],
    'space-before-function-paren': ['error', 'never'],
    'spaced-comment': 'off'
  }
}
