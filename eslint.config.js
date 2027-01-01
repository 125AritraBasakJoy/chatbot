import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['**/dist', '**/dist/**', '**/coverage', '**/coverage/**', '.vite'] },
  tseslint.configs.eslintRecommended,
  tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
)