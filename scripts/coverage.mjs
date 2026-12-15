import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
export const platforms = ['vue3', 'react', 'native'];
const fail = message => { throw Error('Docs coverage: ' + message); };

export function coverageStatus(state, platform) {
  if (state.status !== 'implemented') return 'unsupported';
  if (state.verification !== 'passed') return 'review';
  return platform === 'native' ? 'preview' : 'supported';
}

export function buildCoverage({ catalog, guides, navigation, discovery, helpers }) {
  if (new Set(catalog.map(entry => entry.name)).size !== catalog.length) fail('duplicate component');
  const entries = catalog.filter(entry => entry.kind !== 'internal');
  const names = new Set(entries.map(entry => entry.name));
  const documents = discovery.documents.filter(document => document.component);
  for (const [label, items, name] of [
    ['navigation', navigation.components, item => item.name],
    ['discovery', documents, item => item.component],
  ]) {
    if (items.length !== names.size || new Set(items.map(name)).size !== names.size || items.some(item => !names.has(name(item))))
      fail('missing/duplicate/unknown component in ' + label);
  }
  if (new Set(entries.map(entry => entry.docs)).size !== entries.length) fail('duplicate document destination');
  const components = entries.map(entry => {
    const document = documents.find(document => document.component === entry.name);
    const meta = navigation.components.find(meta => meta.name === entry.name);
    const guide = guides[entry.name];
    if (!guide?.differences || entry.docs !== '/components/' + guide.slug || document.path !== entry.docs || !['api', 'accessibility'].every(anchor => document.sections.some(([id]) => id === anchor)))
      fail('invalid document/section destination: ' + entry.name);
    if (document.category !== meta.category || !navigation.categories.some(category => category.id === meta.category)) fail('invalid category: ' + entry.name);
    for (const platform of platforms) {
      const state = entry.platforms[platform];
      if (!state?.status || !state.verification || !state.runtime) fail('missing platform state: ' + entry.name + '/' + platform);
    }
    return { name: entry.name, title: document.title, docs: entry.docs, category: meta.category,
      differences: guide.differences, platforms: entry.platforms,
      states: Object.fromEntries(platforms.map(platform => [platform, coverageStatus(entry.platforms[platform], platform)])) };
  }).sort((a, b) => a.title.localeCompare(b.title, 'en'));
  const services = [
    { name: 'KjunProvider', description: '색상·서체 적용 영역', docs: '/styling', linkLabel: '색상·서체 연결', platforms },
    { name: 'KjunFeedbackProvider', description: 'Toast·Confirm·Prompt', docs: '/feedback', linkLabel: '피드백 서비스', platforms },
    ...helpers.filter(helper => helper.name === 'KjunFormLayout').map(helper => ({ name: helper.name, description: helper.description,
      docs: helper.docs, linkLabel: 'FormGroup 사용 안내', platforms: [helper.platform] })),
  ];
  if (services.length !== 3 || services[2].platforms.join() !== 'native') fail('invalid FormLayout scope');
  for (const service of services)
    if (names.has(service.name) || !discovery.documents.some(document => document.path === service.docs)) fail('invalid service destination/count: ' + service.name);
  return { total: components.length,
    summary: platforms.map(platform => ({ platform, provided: components.filter(entry => entry.platforms[platform].status === 'implemented').length,
      counts: Object.fromEntries(['supported', 'preview', 'review', 'unsupported'].map(status => [status, components.filter(entry => entry.states[platform] === status).length])),
      runtimes: [...new Set(components.filter(entry => entry.platforms[platform].verification === 'passed').map(entry => entry.platforms[platform].runtime))],
      devicesNotRun: platform === 'native' && components.some(entry => entry.platforms.native.deviceVerification !== 'passed') })),
    components, services,
  };
}

async function generate() {
  const json = async file => JSON.parse(await readFile(resolve(root, file), 'utf8'));
  const [catalog, guides, navigation, discovery, helpers] = await Promise.all([
    'shared/component-catalog.json', 'shared/component-guides.json', 'shared/docs-navigation.json',
    'apps/docs/lib/generated/discovery.json', 'shared/platform-helpers.json',
  ].map(json));
  const data = buildCoverage({ catalog, guides, navigation, discovery, helpers });
  const output = resolve(root, 'apps/docs/lib/generated/coverage.json');
  const contents = JSON.stringify(data, null, 2) + '\n';
  if (process.argv.includes('--check')) {
    if (await readFile(output, 'utf8') !== contents) fail('stale coverage.json; run docs:generate');
  } else {
    await rm(resolve(root, 'apps/docs/public/downloads/verification'), { recursive: true, force: true });
    await mkdir(resolve(output, '..'), { recursive: true });
    await writeFile(output, contents);
  }
  console.log(`Docs coverage aligned: ${data.total} public components, ${data.services.length} services.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await generate();
