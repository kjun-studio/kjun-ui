import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const manifest = JSON.parse(await readFile(resolve(root, 'artifacts/manifest.json'), 'utf8'));
const read = (path) => readFile(path, 'utf8');

// The build packs before docs:generate rewrites these files, so a packed copy that differs
// from the working tree means the committed package docs were stale.
for (const platform of ['vue3', 'react', 'native']) {
  test(`@kjun-ui/${platform} ships the current llms.txt and component docs`, async () => {
    const entry = manifest.find((item) => item.name === '@kjun-ui/' + platform);
    assert.ok(entry, 'packed tarball missing from artifacts/manifest.json');
    const dir = await mkdtemp(join(tmpdir(), 'kjun-package-docs-'));
    try {
      execFileSync('tar', ['-xzf', resolve(root, 'artifacts', entry.file), '-C', dir, 'package/llms.txt', 'package/docs']);
      const packed = join(dir, 'package'), source = resolve(root, 'packages', platform);
      const message = 'packed docs differ: run npm run docs:generate, commit packages/*/llms.txt and docs, then rebuild';
      assert.equal(await read(join(packed, 'llms.txt')), await read(join(source, 'llms.txt')), message);
      const files = (await readdir(join(source, 'docs'))).sort();
      assert.deepEqual((await readdir(join(packed, 'docs'))).sort(), files, message);
      for (const file of files)
        assert.equal(await read(join(packed, 'docs', file)), await read(join(source, 'docs', file)), message + ' (' + file + ')');
      const index = await read(join(source, 'llms.txt'));
      for (const link of index.matchAll(/\]\((docs\/[^)]+)\)/g)) assert.ok(files.includes(link[1].slice(5)), 'broken link ' + link[1]);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
}
