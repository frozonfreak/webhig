import assert from 'node:assert/strict';
import { ESLint } from 'eslint';
import stylelint from 'stylelint';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import eslintPlugin from '../../packages/eslint-plugin/index.mjs';
import stylelintPlugin from '../../packages/stylelint-plugin/index.mjs';
import { toSarif } from '../../packages/cli/lib/sarif.mjs';
import { loadContract } from '../../packages/mcp/contract.mjs';

const lint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: {
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { 'web-hig': eslintPlugin },
    rules: { 'web-hig/no-unlabeled-icon-buttons': 'error' },
  },
});
const [jsx] = await lint.lintText(
  '<><button><svg aria-hidden="true" /></button><button aria-label="Edit"><svg /></button></>',
);
assert.equal(jsx.errorCount, 1);
assert.equal(jsx.messages[0].ruleId, 'web-hig/no-unlabeled-icon-buttons');

const lintCss = async (code, codeFilename) =>
  (
    await stylelint.lint({
      code,
      codeFilename,
      config: {
        plugins: stylelintPlugin,
        rules: {
          'web-hig/no-raw-hex': true,
          'web-hig/no-transition-all': true,
          'web-hig/scroll-timeline-reduced-motion': true,
          'web-hig/require-color-scheme': true,
        },
      },
    })
  ).results[0].warnings
    .map((warning) => warning.rule)
    .sort();
assert.deepEqual(
  await lintCss(
    '.story {color: #f00; transition: all 1s; animation-timeline: view()}',
    'src/page.css',
  ),
  [
    'web-hig/no-raw-hex',
    'web-hig/no-transition-all',
    'web-hig/require-color-scheme',
    'web-hig/scroll-timeline-reduced-motion',
  ],
);
assert.deepEqual(
  await lintCss(
    ':root {color-scheme:light dark; --red:#f00} @media (prefers-reduced-motion: no-preference) and (min-width: 20rem) {.story {animation-timeline: view()}}',
    'src/tokens.css',
  ),
  [],
);

const { version, registry } = loadContract();
const sarif = toSarif(
  {
    hig_version: version,
    findings: [
      {
        rule_id: 'HIG-MOT-001',
        message: 'Use explicit properties.',
        location: 'src/a #1.css:17',
        severity_bucket: 'blocking',
      },
    ],
  },
  { rules: new Map(Object.entries(registry.rules)) },
);
assert.equal(sarif.version, '2.1.0');
assert.deepEqual(sarif.runs[0].results[0].locations[0].physicalLocation, {
  artifactLocation: { uri: 'src/a%20%231.css' },
  region: { startLine: 17 },
});

const client = new Client({ name: 'web-hig-tests', version });
try {
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: ['packages/mcp/index.mjs'],
      stderr: 'inherit',
    }),
  );
  const call = async (name, args) => {
    const response = await client.callTool({ name, arguments: args });
    assert.notEqual(response.isError, true, JSON.stringify(response.content));
    const data = JSON.parse(response.content[0].text);
    assert.equal(data.version, version);
    return data;
  };
  assert.equal((await call('get_rule', { id: 'HIG-A11Y-004' })).module, 'accessibility');
  assert.equal(
    (await call('resolve_archetype', { purpose: 'reading_or_storytelling' })).archetype,
    'content',
  );
  assert.match(
    (await call('load_topic_module', { topic: 'ai-product' })).markdown,
    /Streaming output/,
  );
  assert.equal(
    (await client.callTool({ name: 'load_topic_module', arguments: { topic: '../VERSION' } }))
      .isError,
    true,
  );
} finally {
  await client.close();
}
console.log('Starter lint, SARIF, and pinned MCP integrations passed');
