# Web HIG ESLint starter

Install @web-hig/eslint-plugin alongside ESLint. Add this entry to your flat configuration. Keep your existing TypeScript parser for TSX.

```js
import webHig from '@web-hig/eslint-plugin';

export default [{
  files: ['**/*.jsx', '**/*.tsx'],
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
  plugins: { 'web-hig': webHig },
  rules: { 'web-hig/no-unlabeled-icon-buttons': 'error' },
}];
```

The rule checks native JSX buttons whose only child is an inline SVG. Verify computed names for custom components and dynamic labels in the browser accessibility tree.
