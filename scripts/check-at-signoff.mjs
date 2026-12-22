import fs from 'node:fs';

const read = (file) => fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const version = read('VERSION').trim();
const record = JSON.parse(read('docs/governance/at-signoff.json'))[version] ?? {};
const reportOnly = process.argv.includes('--report');
const failures = [];

for (const suite of ['content-marketing', 'safari-27-3']) {
  const run = record[suite] ?? {};
  const result = run.result ?? 'not_assessed';
  const required = run.required === true;
  const validPass =
    result === 'passed' &&
    ['reviewer', 'browser', 'assistiveTechnology', 'evidence'].every(
      (field) => typeof run[field] === 'string' && run[field].trim(),
    ) &&
    /^\d{4}-\d{2}-\d{2}$/.test(run.date ?? '');

  if (required && (typeof run.rationale !== 'string' || !run.rationale.trim())) {
    failures.push(suite + ': required review needs a rationale');
  }
  if (!['not_assessed', 'pending', 'passed', 'failed'].includes(result)) {
    failures.push(suite + ': invalid review result');
  }
  if (result === 'passed' && !validPass) failures.push(suite + ': incomplete pass evidence');
  if (required && !validPass) failures.push(suite + ': required review has not passed');
  if (result === 'failed' && !['major', 'minor'].includes(run.severity)) {
    failures.push(suite + ': critical or untriaged accessibility failure');
  }
  console.log(suite + ': ' + result + (required ? ' (required)' : ' (advisory)'));
}
if (failures.length) {
  console.error('Web HIG v' + version + ' publication blockers: ' + failures.join('; '));
  if (!reportOnly) process.exitCode = 1;
} else {
  console.log('No recorded manual AT publication blockers; advisory cases are not certified.');
}
