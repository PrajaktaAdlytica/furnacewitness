import { cpSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const site = 'FurnaceWitness';
mkdirSync('public', {recursive: true});
for (const entry of readdirSync(site, {withFileTypes:true})) {
  if (entry.name === 'source') continue;
  if (entry.isDirectory() || entry.name.endsWith('.html'))
    cpSync(join(site, entry.name), join('public', entry.name), {recursive:true});
}
