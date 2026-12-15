import { createApp, reactive, ref } from 'vue';
import { KjunProvider, KjunSwatchGroup } from '@kjun-ui/vue3';
import { applyDemoColors } from '../../shared/demo-colors';
import {
  addLabel, addPanelId, allDisabledOptions, customChangedColor, customOption, emojiOptions, groupLabels,
  imageOptions, initialSwatchLog, inkBackground, inkOptions, longTextOptions, noMatchOptions, paletteOptions, wrapOptions, wrapWidth,
} from './swatch-group-values';

applyDemoColors('default');

// Same sections, option data and log format as swatch-group-cases.tsx.
const values = reactive({
  palette: paletteOptions[1].value, wrap: wrapOptions[1].value, emoji: emojiOptions[0].value,
  noMatch: 'none', custom: paletteOptions[0].value, ink: inkOptions[0].value,
});
const customColor = ref<string>();
const expanded = ref(false);
const complete = ref(false);
const log = reactive({ ...initialSwatchLog });
const record = (value: string) => { log.last = value; log.changes += 1; };
const bind = (group: keyof typeof values) => ({
  modelValue: values[group],
  'onUpdate:modelValue': (value: string) => { values[group] = value; record(value); },
});
const add = { label: addLabel };
const recordAdd = () => { log.adds += 1; };
const updateCustom = () => {
  customColor.value = customColor.value ? customChangedColor : customOption.color;
  values.custom = customOption.value;
};

createApp(() => {
  const customOptions = paletteOptions.slice(0, 2);
  if (customColor.value) customOptions.push({ ...customOption, color: customColor.value });

  return (
    <KjunProvider>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', padding: '16px' }}>
        <div data-testid="palette" style={{ width: wrapWidth + 'px', display: 'flow-root' }}>
          <KjunSwatchGroup ariaLabel={groupLabels.palette} options={paletteOptions} columns={5} {...bind('palette')} />
        </div>
        <div data-testid="wrap" style={{ width: wrapWidth + 'px' }}>
          <KjunSwatchGroup ariaLabel={groupLabels.wrap} options={wrapOptions} {...bind('wrap')}
            add={{ ...add, expanded: expanded.value, controls: addPanelId }}
            onAdd={() => { recordAdd(); expanded.value = !expanded.value; }} />
          <div id={addPanelId} hidden={!expanded.value}>색 추가 패널</div>
        </div>
        <div data-testid="emoji">
          <KjunSwatchGroup ariaLabel={groupLabels.emoji} options={emojiOptions} size="lg" {...bind('emoji')} add={add} onAdd={recordAdd} />
        </div>
        <div data-testid="no-match">
          <KjunSwatchGroup ariaLabel={groupLabels.noMatch} options={noMatchOptions} {...bind('noMatch')} />
        </div>
        <div data-testid="custom">
          <button type="button" data-testid="custom-option" onClick={updateCustom}>{customColor.value ? '직접 고른 색 변경' : '직접 고른 색 추가'}</button>
          <KjunSwatchGroup ariaLabel={groupLabels.custom} options={customOptions} {...bind('custom')} add={add} onAdd={recordAdd} />
        </div>
        <div data-testid="disabled">
          <KjunSwatchGroup ariaLabel={groupLabels.disabled} options={paletteOptions.slice(0, 2)} disabled onUpdate:modelValue={record} add={add} onAdd={recordAdd} />
          <KjunSwatchGroup ariaLabel={groupLabels.allDisabled} options={allDisabledOptions} onUpdate:modelValue={record} add={add} onAdd={recordAdd} />
        </div>
        <div data-testid="ink" style={{ '--x': inkBackground }}>
          <KjunSwatchGroup ariaLabel={groupLabels.ink} options={inkOptions} {...bind('ink')} />
        </div>
        <div data-testid="long-text">
          <KjunSwatchGroup ariaLabel={groupLabels.longText} options={longTextOptions} />
        </div>
        <div data-testid="uncontrolled">
          <KjunSwatchGroup ariaLabel={groupLabels.uncontrolled} options={paletteOptions.slice(0, 2)} defaultValue={paletteOptions[0].value} onUpdate:modelValue={record} />
        </div>
        <div data-testid="square">
          <KjunSwatchGroup ariaLabel={groupLabels.square} options={paletteOptions.slice(0, 3)} size="sm" shape="square" defaultValue={paletteOptions[0].value} add={{ ...add, variant: 'filled' as const }} onAdd={recordAdd} />
        </div>
        <div data-testid="image">
          <KjunSwatchGroup ariaLabel={groupLabels.image} options={imageOptions} defaultValue={imageOptions[0].value} />
        </div>
        <div data-testid="finish">
          <KjunSwatchGroup ariaLabel="마지막 견본 추가" options={paletteOptions.slice(0, complete.value ? 3 : 2)}
            modelValue={paletteOptions[complete.value ? 2 : 0].value} onUpdate:modelValue={record}
            add={complete.value ? undefined : add} onAdd={() => { recordAdd(); complete.value = true; }} />
        </div>
        <output data-testid="log">{JSON.stringify(log)}</output>
      </div>
    </KjunProvider>
  );
}).mount('#root');
