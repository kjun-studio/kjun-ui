import { useState, type ComponentType, type CSSProperties } from 'react';
import type { KjunSwatchGroupProps } from '../../packages/react/src/swatch-group';
import {
  addLabel, addPanelId, allDisabledOptions, customChangedColor, customOption, emojiOptions, groupLabels,
  imageOptions, initialSwatchLog, inkBackground, inkOptions, longTextOptions, noMatchOptions, paletteOptions, wrapOptions, wrapWidth,
} from './swatch-group-values';

type FixtureGroupProps = Omit<KjunSwatchGroupProps, 'id' | 'className' | 'style'>;

// The Vue 3 fixture uses the same section IDs, option data and log format.
export function SwatchGroupCases({ K }: {
  K: { KjunSwatchGroup: ComponentType<FixtureGroupProps> };
}) {
  const { KjunSwatchGroup } = K;
  const [values, setValues] = useState({
    palette: paletteOptions[1].value, wrap: wrapOptions[1].value, emoji: emojiOptions[0].value,
    noMatch: 'none', custom: paletteOptions[0].value, ink: inkOptions[0].value,
  });
  const [customColor, setCustomColor] = useState<string>();
  const [expanded, setExpanded] = useState(false);
  const [complete, setComplete] = useState(false);
  const [log, setLog] = useState(initialSwatchLog);

  const record = (last: string) => setLog(previous => ({ ...previous, last, changes: previous.changes + 1 }));
  const pick = (group: keyof typeof values) => (value: string) => {
    setValues(previous => ({ ...previous, [group]: value }));
    record(value);
  };
  const add = { label: addLabel, onPress: () => setLog(previous => ({ ...previous, adds: previous.adds + 1 })) };
  const customOptions = paletteOptions.slice(0, 2);
  if (customColor) customOptions.push({ ...customOption, color: customColor });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, padding: 16 }}>
      <div data-testid="palette" style={{ width: wrapWidth, display: 'flow-root' }}>
        <KjunSwatchGroup ariaLabel={groupLabels.palette} options={paletteOptions} columns={5} value={values.palette} onValueChange={pick('palette')} />
      </div>
      <div data-testid="wrap" style={{ width: wrapWidth }}>
        <KjunSwatchGroup ariaLabel={groupLabels.wrap} options={wrapOptions} value={values.wrap} onValueChange={pick('wrap')}
          add={{ ...add, expanded, controls: addPanelId, onPress: () => { add.onPress(); setExpanded(value => !value); } }} />
        <div id={addPanelId} hidden={!expanded}>색 추가 패널</div>
      </div>
      <div data-testid="emoji">
        <KjunSwatchGroup ariaLabel={groupLabels.emoji} options={emojiOptions} size="lg" value={values.emoji} onValueChange={pick('emoji')} add={add} />
      </div>
      <div data-testid="no-match">
        <KjunSwatchGroup ariaLabel={groupLabels.noMatch} options={noMatchOptions} value={values.noMatch} onValueChange={pick('noMatch')} />
      </div>
      <div data-testid="custom">
        <button type="button" data-testid="custom-option" onClick={() => {
          setCustomColor(previous => previous ? customChangedColor : customOption.color);
          setValues(previous => ({ ...previous, custom: customOption.value }));
        }}>{customColor ? '직접 고른 색 변경' : '직접 고른 색 추가'}</button>
        <KjunSwatchGroup ariaLabel={groupLabels.custom} options={customOptions} value={values.custom} onValueChange={pick('custom')} add={add} />
      </div>
      <div data-testid="disabled">
        <KjunSwatchGroup ariaLabel={groupLabels.disabled} options={paletteOptions.slice(0, 2)} disabled onValueChange={record} add={add} />
        <KjunSwatchGroup ariaLabel={groupLabels.allDisabled} options={allDisabledOptions} onValueChange={record} add={add} />
      </div>
      <div data-testid="ink" style={{ '--x': inkBackground } as CSSProperties}>
        <KjunSwatchGroup ariaLabel={groupLabels.ink} options={inkOptions} value={values.ink} onValueChange={pick('ink')} />
      </div>
      <div data-testid="long-text">
        <KjunSwatchGroup ariaLabel={groupLabels.longText} options={longTextOptions} />
      </div>
      <div data-testid="uncontrolled">
        <KjunSwatchGroup ariaLabel={groupLabels.uncontrolled} options={paletteOptions.slice(0, 2)} defaultValue={paletteOptions[0].value} onValueChange={record} />
      </div>
      <div data-testid="square">
        <KjunSwatchGroup ariaLabel={groupLabels.square} options={paletteOptions.slice(0, 3)} size="sm" shape="square" defaultValue={paletteOptions[0].value} add={{ ...add, variant: 'filled' as const }} />
      </div>
      <div data-testid="image">
        <KjunSwatchGroup ariaLabel={groupLabels.image} options={imageOptions} defaultValue={imageOptions[0].value} />
      </div>
      <div data-testid="finish">
        <KjunSwatchGroup ariaLabel="마지막 견본 추가" options={paletteOptions.slice(0, complete ? 3 : 2)}
          value={paletteOptions[complete ? 2 : 0].value} onValueChange={record}
          add={complete ? undefined : { ...add, onPress: () => { add.onPress(); setComplete(true); } }} />
      </div>
      <output data-testid="log">{JSON.stringify(log)}</output>
    </div>
  );
}
