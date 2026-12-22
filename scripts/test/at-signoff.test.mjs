import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'hig-at-'));
try {
  fs.mkdirSync(path.join(root, 'scripts'), { recursive: true });
  fs.mkdirSync(path.join(root, 'docs/governance'), { recursive: true });
  fs.copyFileSync(new URL('../check-at-signoff.mjs', import.meta.url), path.join(root, 'scripts/check-at-signoff.mjs'));
  fs.writeFileSync(path.join(root, 'VERSION'), '1.29.1\n');
  const evidence = { reviewer: 'fixture reviewer', date: '2026-12-22', browser: 'fixture browser', assistiveTechnology: 'fixture AT', evidence: 'synthetic test evidence' };
  const run = (record, ...args) => {
    fs.writeFileSync(path.join(root, 'docs/governance/at-signoff.json'), JSON.stringify({ '1.29.1': record }));
    return spawnSync(process.execPath, [path.join(root, 'scripts/check-at-signoff.mjs'), ...args], { encoding: 'utf8' });
  };
  assert.equal(run({}).status, 0, 'unassessed suites are advisory for routine releases');
  assert.equal(run({ 'content-marketing': { result: 'pending' } }).status, 0);
  assert.notEqual(run({ 'content-marketing': { result: 'pending', required: true, rationale: 'material focus interaction change' } }).status, 0);
  assert.equal(run({ 'content-marketing': { result: 'pending', required: true, rationale: 'material focus interaction change' } }, '--report').status, 0, 'draft creation is never blocked by required pending evidence');
  assert.notEqual(run({ 'safari-27-3': { result: 'failed', severity: 'critical' } }).status, 0);
  assert.equal(run({ 'safari-27-3': { result: 'failed', severity: 'minor' } }).status, 0);
  assert.notEqual(run({ 'safari-27-3': { result: 'failed', severity: 'typo' } }).status, 0);
  assert.notEqual(run({ 'safari-27-3': { result: 'passed' } }).status, 0, 'false pass claim is invalid');
  assert.equal(run({ 'content-marketing': { ...evidence, result: 'passed', required: true, rationale: 'affected behavior' } }).status, 0);
  console.log('AT release policy checks passed');
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
