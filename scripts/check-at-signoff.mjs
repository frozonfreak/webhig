import fs from 'node:fs';

const read = (file) => fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const version = read('VERSION').trim();
const signoff = JSON.parse(read('docs/governance/at-signoff.json'))[version];
for (const suite of ['content-marketing', 'safari-27-3']) {
  const run = signoff?.[suite];
  if (
    run?.result !== 'passed' ||
    !['reviewer', 'browser', 'assistiveTechnology', 'evidence'].every(
      (field) => typeof run[field] === 'string' && run[field].trim(),
    ) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(run.date ?? '')
  ) {
    throw new Error('Web HIG v' + version + ': missing manual AT sign-off for ' + suite);
  }
}
console.log('Manual assistive-technology sign-offs recorded for v' + version);
