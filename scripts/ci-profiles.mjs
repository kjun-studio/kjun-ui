import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as browser from './browser-test-profiles.mjs';
import * as docs from './docs-test-profiles.mjs';

// Use the same file mappings as local --list. Keep smoke coverage without running overlapping specs twice.
/** @param {'browser' | 'docs'} suite */
export function ciCommand(suite, scope = '', docsFiles = '') {
  const smoke = suite === 'browser' ? browser.smokeFiles : docs.smokeFiles;
  const plan = suite === 'browser' ? browser.planBrowserTests : docs.planDocsTests;
  const extra = docsFiles.trim() ? docsFiles.split(',').map(name => {
    const file = 'tests/browser/docs/' + name.trim();
    if (suite !== 'docs' || !/^[a-zA-Z0-9_-]+\.spec\.ts$/.test(name.trim()) || !existsSync(file)) {
      throw Error('문서 검사 파일 이름을 확인하세요. ' + name);
    }
    return file;
  }) : [];
  const prefix = 'test:' + suite;
  const additional = [...new Set([...smoke, ...extra])];
  if (!scope.trim()) {
    const files = additional.filter(file => !smoke.includes(file));
    return files.length ? [prefix + ':smoke', '--', ...files] : [prefix + ':smoke'];
  }
  const selected = plan(['--profile', 'related', scope]);
  if (selected.profile === 'full') return [prefix + ':full'];
  return [prefix + ':related', '--', scope, ...additional.filter(file => !selected.args.includes(file))];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const suite = process.argv[2];
  if (suite !== 'browser' && suite !== 'docs') throw Error('browser 또는 docs를 지정하세요.');
  const args = ciCommand(suite, process.env.KJUN_SCOPE, process.env.KJUN_DOCS_FILES);
  console.log('npm run', ...args);
  execFileSync('npm', ['run', ...args], { stdio: 'inherit' });
}
