import { test } from 'node:test';
import assert from 'node:assert/strict';
import { transform } from 'esbuild';
import { usageTools } from '../scripts/usage-tools.mjs';
import { compileVue3Example } from '../scripts/vue-example.mjs';
import { exampleDefinition, presetConfig } from '../shared/example-registry.ts';
import { applySetupAdditions } from './fixtures/usage-setup.ts';

const platforms = ['vue3', 'react', 'native'];
test('shared setup is the common guide plus independent, composable additions', async () => {
  for (const platform of platforms) for (const palette of ['default', 'violet', 'dark']) {
    const base = usageTools.usageSetup(platform, palette, { feedback: false, domainColors: false });
    const additions = usageTools.usageSetupAdditions(platform, palette);
    assert.doesNotMatch(base[0].code, /KjunFeedbackProvider|appDomainColors|domainColors=/);
    assert.doesNotMatch(base[1].code, /priceUp|--kjun-price-up|favorite|interest/);
    for (const feedback of [false, true]) for (const domainColors of [false, true]) {
      const files = applySetupAdditions(platform, base, additions, { feedback, domainColors });
      assert.deepEqual(files, usageTools.usageSetup(platform, palette, { feedback, domainColors }));
      for (const file of files) {
        if (file.name.endsWith('.css')) continue;
        await transform(file.name.endsWith('.vue') ? compileVue3Example(file.code, file.name) : file.code, { loader: file.name.endsWith('.jsx') ? 'jsx' : 'js' });
      }
    }
  }
});
test('every public component and feedback has an explicit independent usage generator', async () => {
  assert.equal(usageTools.usageNames.length, 121);
  assert.equal(usageTools.implementationNames.length, 16);
  for (const name of usageTools.usageNames) for (const platform of platforms) {
    const generator = await usageTools.loadUsageGenerator(name);
    const configs = exampleDefinition(name).presets.map(preset => presetConfig(name, preset.id));
    const defaults = presetConfig(name);
    configs.push({ settings: Object.fromEntries(Object.entries(defaults.settings).map(([key, value]) => [key, typeof value === 'boolean' ? false : value])), values: {} });
    for (const config of configs) {
      const usage = generator({ name, platform, ...config });
      assert.doesNotMatch(usage.code, /rawH|renderExample|instrumentRenderer|catalog-|from ["'].*previews|__KJUN_|eventMap/);
      const module = platform === 'vue3' ? compileVue3Example(usage.code, name) : usage.code;
      await transform(module, { loader: platform === 'vue3' ? 'js' : 'jsx' });
      for (const file of usageTools.usageSetup(platform, 'default', usage)) {
        if (file.name.endsWith('.css')) continue;
        await transform(file.name.endsWith('.vue') ? compileVue3Example(file.code, file.name) : file.code, { loader: file.name.endsWith('.jsx') ? 'jsx' : 'js' });
      }
    }
    if (name === 'KjunButton') assert.ok(generator({ name, platform, ...defaults }).code.trim().split('\n').length <= 30);
  }
  await assert.rejects(() => usageTools.loadUsageGenerator('MissingComponent'), /누락/);
  await assert.rejects(() => usageTools.loadUsageGenerator('GuideActionPlacement'), /누락/);
});
test('usage snapshots preserve falsy state and safely encode user strings in Vue and JSX', async () => {
  const hostile = '따옴표 "\' & < >\n한글 </script>\u2028\u2029';
  for (const platform of platforms) for (const [name, values] of [
    ['KjunButton', { count: 0 }], ['KjunInput', { input: hostile }], ['KjunFormGroup', { input: '' }],
    ['KjunCheckbox', { checked: false }], ['KjunSelect', { select: null, selectOpen: false }], ['KjunRangeSlider', { range: [0, 0] }],
    ['KjunTable', { selected: [], expanded: [] }], ['KjunDataState', { queryError: null, resultKey: '' }],
    ['KjunFeedbackProvider', {}],
  ]) {
    const { settings } = presetConfig(name);
    for (const key of ['label', 'hint', 'title', 'message', 'confirmTitle', 'confirmMessage', 'promptTitle', 'promptMessage', 'initialValue', 'confirmText', 'cancelText']) if (key in settings) settings[key] = hostile;
    const { code } = await usageTools.usageExample({ name, platform, settings, values: { ...values, message: 'EXCLUDED_EVENT_HISTORY' } });
    assert.doesNotMatch(code, /EXCLUDED_EVENT_HISTORY/);
    if (platform === 'vue3') {
      assert.equal((code.match(/<\/script>/g) || []).length, 1);
      await transform(compileVue3Example(code, name), { loader: 'js' });
    } else await transform(code, { loader: 'jsx' });
    for (const [key, value] of Object.entries(values)) {
      if (name === 'KjunButton') assert.match(code, platform === 'vue3' ? /ref\(0\)/ : /useState\(0\)/);
      else assert.ok(code.replace(/\s/g, '').includes(JSON.stringify(value, null, 2).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029').replace(/\s/g, '')), `${platform} ${name} ${key}`);
    }
  }
});
test('implementation examples use recommended initial state and delegate common providers to setup', async () => {
  for (const name of usageTools.implementationNames) for (const platform of platforms) {
    const config = usageTools.implementationConfig(name);
    assert.equal(config.settings.arrangement, 'after');
    const usage = await usageTools.usageExample({ name, platform, ...config });
    assert.doesNotMatch(usage.code, /KjunProvider|KjunFeedbackProvider|appColors|appDomainColors|renderExample|instrumentRenderer/);
    assert.equal(usage.feedback, name === 'GuideSettingsForm');
    assert.equal(usage.domainColors, name === 'GuideAssetList');
    const setup = usageTools.usageSetup(platform, 'default', usage);
    assert.equal((setup[0].code.match(/<KjunProvider\b/g) || []).length, 1);
    assert.equal((setup[0].code.match(/<KjunFeedbackProvider\b/g) || []).length, usage.feedback ? 1 : 0);
  }
});

test('KjunReorder 프리셋은 각 플랫폼의 사용 코드에 선택한 손잡이 메뉴와 위치 고정을 반영한다', async () => {
  const name = 'KjunReorder', generate = await usageTools.loadUsageGenerator(name);
  for (const platform of platforms) {
    const code = id => generate({ name, platform, ...presetConfig(name, id) }).code;
    assert.match(code('menu'), /handle-?press=\{?["']menu["']/i);
    assert.match(code('fixed'), /fixed-?values=[^>]*최종 검토/i);
    assert.doesNotMatch(code('default'), /handle-?press|fixed-?values/i);
  }
});

test('목록의 복사용 코드는 알림 토글과 거래 상세 이동을 연결한다', async () => {
  const group = await usageTools.usageExample({ name: 'KjunListGroup', platform: 'vue3', ...presetConfig('KjunListGroup') });
  assert.match(group.code, /v-model:checked="state.push"/);
  assert.doesNotMatch(group.code, /@checked-change/);
  for (const platform of platforms) {
    const tx = await usageTools.usageExample({ name: 'KjunListRow', platform, ...presetConfig('KjunListRow', 'transactions') });
    assert.match(tx.code, platform === 'vue3' ? /chevron-position="title"/ : /chevronPosition=\{"title"\}/);
    assert.match(tx.code, /openPayment/);
    assert.match(tx.code, /월급/);
    const { settings } = presetConfig('KjunListRow', 'transactions');
    const long = await usageTools.usageExample({ name: 'KjunListRow', platform, settings: { ...settings, long: true }, values: {} });
    assert.match(long.code, /3월 급여 \(주식회사 한빛테크 정기 지급\)/);
    assert.match(long.code, platform === 'vue3' ? /:title-lines="1"/ : /titleLines=\{1\}/);
  }
});

test('Collapse 입력 예제의 검색어는 부모 대신 본문 자식이 보관한다', async () => {
  const name = 'KjunCollapse';
  for (const platform of platforms) for (const keepMounted of [true, false]) {
    const { settings } = presetConfig(name, 'retain');
    const { code } = await usageTools.usageExample({ name, platform, settings: { ...settings, keepMounted }, values: {} });
    assert.match(code, /<DraftInput \/>/);
    assert.doesNotMatch(code, /state\.query/);
    assert.ok(code.includes(platform === 'vue3' ? `:keep-mounted="${keepMounted}"` : `keepMounted={${keepMounted}}`));
    if (platform === 'vue3') {
      assert.ok(code.includes('const query = ref("")'));
      assert.match(code, /"onUpdate:modelValue": value => \{ query.value = value; \}/);
    } else {
      assert.match(code, /function DraftInput\(\) \{\s+const \[query, setQuery\] = useState\(""\)/);
      assert.ok(code.includes((platform === 'native' ? 'onChangeText' : 'onValueChange') + '={setQuery}'));
    }
  }
});
