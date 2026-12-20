import path from 'node:path';
import stylelint from 'stylelint';
import parseValue from 'postcss-value-parser';

function plugin(name, message, inspect) {
  const ruleName = 'web-hig/' + name;
  const messages = stylelint.utils.ruleMessages(ruleName, { rejected: message });
  const rule = (enabled) => (root, result) => {
    if (!stylelint.utils.validateOptions(result, ruleName, { actual: enabled, possible: [true] }))
      return;
    inspect(root, (node) =>
      stylelint.utils.report({ node, result, ruleName, message: messages.rejected }),
    );
  };
  rule.ruleName = ruleName;
  rule.messages = messages;
  return stylelint.createPlugin(ruleName, rule);
}

function valueHas(value, regex) {
  let found = false;
  parseValue(value).walk((node) => {
    if (node.type === 'function' && node.value.toLowerCase() === 'url') return false;
    if (node.type === 'word' && regex.test(node.value)) found = true;
  });
  return found;
}

function matchesPreference(query, value) {
  const normalized = query.replace(/\s/g, '').toLowerCase();
  const feature = '(prefers-reduced-motion:' + value + ')';
  if (value === 'reduce') return normalized === feature;
  return (
    !query.includes(',') &&
    !/\b(?:or|not)\b/i.test(query) &&
    (normalized === feature || normalized.startsWith(feature + 'and('))
  );
}

function preference(node, value) {
  for (let ancestor = node.parent; ancestor; ancestor = ancestor.parent) {
    if (
      ancestor.type === 'atrule' &&
      ancestor.name.toLowerCase() === 'media' &&
      matchesPreference(ancestor.params, value)
    ) {
      return true;
    }
  }
  return false;
}

function hasScrollTimeline(value) {
  return parseValue(value).nodes.some((node) =>
    node.type === 'function' ? /^(scroll|view)$/i.test(node.value) : /^--/.test(node.value),
  );
}

export default [
  plugin('no-raw-hex', 'HIG-TOK-001: Use a token outside token files.', (root, report) => {
    const file = root.source.input.file ?? '';
    if (/(?:^|[\\/])tokens(?:[\\/]|[.-])/i.test(file) || /^tokens\./i.test(path.basename(file)))
      return;
    root.walkDecls((declaration) => {
      if (valueHas(declaration.value, /^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i))
        report(declaration);
    });
  }),
  plugin(
    'no-transition-all',
    'HIG-MOT-001: Enumerate the properties to transition.',
    (root, report) => {
      root.walkDecls(/^(?:-webkit-)?transition(?:-property)?$/i, (declaration) => {
        if (valueHas(declaration.value, /^all$/i)) report(declaration);
      });
    },
  ),
  plugin(
    'scroll-timeline-reduced-motion',
    'HIG-A11Y-001: Guard scroll-driven animation with prefers-reduced-motion.',
    (root, report) => {
      const overrides = new Set();
      root.walkDecls(/^(?:animation-timeline|animation|animation-name)$/i, (declaration) => {
        if (
          declaration.parent.type !== 'rule' ||
          declaration.parent.parent?.parent !== root ||
          !preference(declaration, 'reduce')
        )
          return;
        const reset =
          declaration.prop.toLowerCase() === 'animation-timeline' ? /^(auto|none)$/i : /^none$/i;
        if (reset.test(declaration.value.trim())) overrides.add(declaration.parent.selector.trim());
      });
      root.walkDecls(/^animation-timeline$/i, (declaration) => {
        if (!hasScrollTimeline(declaration.value) || preference(declaration, 'no-preference'))
          return;
        if (!overrides.has(declaration.parent.selector?.trim())) report(declaration);
      });
    },
  ),
  plugin(
    'require-color-scheme',
    'Web HIG §3.1: Declare light and dark in the first-paint stylesheet.',
    (root, report) => {
      let found = false;
      root.walkDecls(/^color-scheme$/i, (declaration) => {
        if (declaration.parent.type !== 'rule' || declaration.parent.parent !== root) return;
        if (
          !declaration.parent.selectors.some((selector) =>
            /^(?::root|html|body)$/i.test(selector.trim()),
          )
        )
          return;
        if (/^(light\s+dark|dark\s+light)$/i.test(declaration.value.trim())) found = true;
      });
      if (!found) {
        const node = root.first ?? root;
        report(node);
      }
    },
  ),
];
