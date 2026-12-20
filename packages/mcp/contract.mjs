import fs from 'node:fs';
import yaml from 'yaml';

export function loadContract() {
  const vendor = new URL('./vendor/', import.meta.url);
  const root = fs.existsSync(new URL('VERSION', vendor))
    ? vendor
    : new URL('../../', import.meta.url);
  const read = (file) => fs.readFileSync(new URL(file, root), 'utf8');
  const version = read('VERSION').trim();
  const manifest = yaml.parse(read('rules/manifest.yaml'));
  const registry = yaml.parse(read('rules/registry.yaml'));
  const pkg = JSON.parse(fs.readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
  if ([manifest.version, registry.version, pkg.version].some((pin) => pin !== version)) {
    throw new Error('MCP package and bundled Web HIG pins disagree');
  }
  return { read, version, manifest, registry };
}
