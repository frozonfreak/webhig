import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from '../lib/commands/check.mjs';

const repoRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const version = fs.readFileSync(path.join(repoRoot, 'VERSION'), 'utf8').trim();

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'web-hig-check-'));
const srcDir = path.join(tmp, 'src');
fs.mkdirSync(srcDir, { recursive: true });
fs.writeFileSync(
  path.join(srcDir, 'bad.css'),
  '.btn { transition: all 200ms ease; }\n',
  'utf8',
);
fs.writeFileSync(
  path.join(tmp, 'web-hig.yaml'),
  `version: "${version}"\nprofile: practical\narchetype: application\n`,
  'utf8',
);

process.env.WEB_HIG_ROOT = repoRoot;
const prevCwd = process.cwd();
process.chdir(tmp);
try {
  const code = await runCheck(['--strict']);
  assert.equal(code, 1, 'expected blocking finding to fail check');
  const output = [];
  const originalLog = console.log;
  console.log = (line) => output.push(line);
  try {
    assert.equal(await runCheck(['--strict', '--sarif']), 1);
  } finally {
    console.log = originalLog;
  }
  const { runs } = JSON.parse(output.join('\n'));
  assert.equal(runs[0].results[0].ruleId, 'HIG-MOT-001');
  assert.equal(runs[0].results[0].locations[0].physicalLocation.artifactLocation.uri, 'src/bad.css');
} finally {
  process.chdir(prevCwd);
  delete process.env.WEB_HIG_ROOT;
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log('check.test.mjs passed');
