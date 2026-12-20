import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const vendor = new URL('./vendor/', import.meta.url);
fs.mkdirSync(vendor, { recursive: true });
const rules = fileURLToPath(new URL('rules', vendor));
fs.rmSync(rules, { recursive: true, force: true });
fs.cpSync(new URL('../../rules/', import.meta.url), rules, { recursive: true });
fs.copyFileSync(new URL('../../VERSION', import.meta.url), new URL('VERSION', vendor));
