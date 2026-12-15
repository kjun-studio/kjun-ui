import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { loadDefinitions, root } from './a11y/records.mjs';

const definitions = (await loadDefinitions()).map(({
  component, platform, item, label, behavior, responsibility, platformNote, api, applicable,
}) => ({ component, platform, item, label, behavior, responsibility, platformNote, api, applicable }));
const output = resolve(root, 'apps/docs/lib/generated/accessibility.json');
const contents = JSON.stringify({ definitions }, null, 2) + '\n';
if (process.argv.includes('--check')) {
  if (await readFile(output, 'utf8') !== contents) throw Error('Stale accessibility.json; run docs:generate');
} else {
  await rm(resolve(root, 'apps/docs/public/downloads/accessibility'), { recursive: true, force: true });
  await mkdir(resolve(output, '..'), { recursive: true });
  await writeFile(output, contents);
}
console.log(`Accessibility docs: ${definitions.length} component/platform/items.`);
