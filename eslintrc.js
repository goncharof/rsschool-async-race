module.exports = {
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 2020,
    sourceType: 'module',
  },
  extends: [
    'airbnb-base',
    'plugin:@typescript-eslint/recommended'
  ],
  plugins: ['@typescript-eslint'],
  rules: {
    '@typescript-eslint/no-explicit-any': 'error',
    'max-lines-per-function': ['error', 40],
    'no-magic-numbers': ['error', { ignore: [0, 1, -1] }]
  },
  env: { browser: true, es2021: true }
};