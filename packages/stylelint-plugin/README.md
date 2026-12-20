# Web HIG Stylelint starter

Install @web-hig/stylelint-plugin alongside Stylelint 16.

```js
export default {
  plugins: ['@web-hig/stylelint-plugin'],
  rules: {
    'web-hig/no-raw-hex': true,
    'web-hig/no-transition-all': true,
    'web-hig/scroll-timeline-reduced-motion': true,
  },
  overrides: [{
    files: ['src/styles/first-paint.css'],
    rules: { 'web-hig/require-color-scheme': true },
  }],
};
```

Hex colors are allowed in files or directories named for tokens. Use Stylelint overrides for other token paths. The motion rule checks explicit scroll-driven timelines and recognizes a no-preference guard or a same-selector reset under a top-level reduced-motion query in the same file.

Enable the color-scheme rule for a first-paint stylesheet expected to declare light and dark. Leave it disabled when the initial document declares both schemes with a head meta element.
