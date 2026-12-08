import { useLayoutEffect, useState, type ComponentType } from 'react';
import { demoPalettes } from '../../shared/demo-colors';
import { cssValues } from './style-values';
export const inputDesignColors = demoPalettes[(new URLSearchParams(location.search).get('palette') || 'default') as keyof typeof demoPalettes];
export function setInputDesignColors() {
  for (const [key, value] of Object.entries(cssValues(inputDesignColors))) document.documentElement.style.setProperty(key, value);
  document.body.style.background = inputDesignColors.background;
  document.documentElement.style.colorScheme = new URLSearchParams(location.search).get('palette') === 'dark' ? 'dark' : 'light';
}
export const designOptions = [{ value: 'team', label: '팀에 공개' }, { value: 'private', label: '나만 보기' }, { value: 'blocked', label: '선택 불가', disabled: true }];
export function InputDesignCases({ K, Affix = 'span', native = false }: { K: any; Affix?: ComponentType<any> | 'span'; native?: boolean }) {
  const [config, setConfig] = useState({ size: 'md', disabled: false, readOnly: false, error: false });
  const [value, setValue] = useState('장기 보유 자산');
  const [changes, setChanges] = useState(0);
  const [selected, setSelected] = useState<string | null>('team');
  const [quantity, setQuantity] = useState(5);
  const [time, setTime] = useState('09:30');
  const [note, setNote] = useState(''), [sent, setSent] = useState('');
  const [extras, setExtras] = useState({ searchLoading: false, searchIcon: true });
  useLayoutEffect(() => { Object.assign(window, { configureInputDesign: (next: object) => setConfig(old => ({ ...old, ...next })),
    configureInputExtras: (next: object) => setExtras(old => ({ ...old, ...next })) }); }, []);
  const recordChange = (next: string) => { setChanges(count => count + 1); setValue(next); };
  const change = native ? { onChangeText: recordChange } : { onValueChange: recordChange };
  const text = { value, ...change, ...config };
  return <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 400 }}>
    <div data-testid="input"><K.KjunFormGroup label="목록 이름" hint="공유할 이름을 입력하세요." error={config.error ? '이름을 확인해 주세요.' : ''}>
      <K.KjunInput {...text} clearable />
    </K.KjunFormGroup></div>
    <div data-testid="affix"><K.KjunInput {...text} ariaLabel="금액" clearable
      prefix={<Affix style={{ fontSize: 16, color: native ? inputDesignColors.textSecondary : undefined }}>합계 금액</Affix>}
      suffix={<Affix style={{ fontSize: 16, color: native ? inputDesignColors.textSecondary : undefined }}>KRW</Affix>} /></div>
    <div data-testid="textarea"><K.KjunTextarea {...text} readonly={native ? config.readOnly : undefined} rows={3} ariaLabel="목록 설명" /></div>
    {/* A growing composer: two rows up to four, a counted limit, an action and a submit button. */}
    <div data-testid="composer"><K.KjunTextarea value={note} {...(native ? { onChangeText: setNote } : { onValueChange: setNote })} size={config.size} disabled={config.disabled} rows={2} maxRows={(config as any).maxRows ?? 4} maxLength={20} showCount
      submitLabel="보내기" submitOn={(config as any).submitOn} submitting={(config as any).submitting} resize={(config as any).resize}
      onSubmit={(next: string) => { setSent(next); setNote(''); }} actions={<K.KjunButton variant="ghost" size="sm" prefixIcon="plus" ariaLabel="첨부 추가" />} ariaLabel="메모" />
      {/* Out of layout: an empty inline line box would put the fields below on fractional offsets. */}
      <output data-testid="sent" style={{ display: "none" }}>{sent}</output></div>
    <div data-testid="select"><K.KjunSelect {...config} value={selected} options={designOptions} onValueChange={setSelected} clearable ariaLabel="공개 범위" /></div>
    <div data-testid="combo"><K.KjunCombobox {...config} value={selected} options={designOptions} onValueChange={setSelected} clearable ariaLabel="범위 검색" /></div>
    <div data-testid="search"><K.KjunSearchInput {...config} value="" onValueChange={() => {}} loadOptions={async () => designOptions} searchIcon={extras.searchIcon} ariaLabel="자산 검색" /></div>
    <div data-testid="date"><K.KjunDatePicker {...config} value="2026-09-20" onValueChange={() => {}} ariaLabel="시작일" /></div>
    <div data-testid="quantity"><K.KjunQuantityStepper {...config} value={quantity} onValueChange={setQuantity} min={1} max={20} ariaLabel="수량" /></div>
    <div data-testid="time"><K.KjunTimePicker {...config} value={time} onValueChange={setTime} ariaLabel="알림 시각" /></div>
    <div data-testid="button"><K.KjunButton size={config.size}>저장</K.KjunButton></div>
    <div data-testid="skeleton"><K.KjunFormSkeleton fields={['목록 이름']} size={config.size} /></div>
    {/* Kept out of the shared config, so the controls above never receive these keys. */}
    <div data-testid="password"><K.KjunInput value="kjun2026!" {...(native ? { onChangeText: () => {}, secureTextEntry: true } : { onValueChange: () => {}, type: 'password' })}
      revealable size={config.size} disabled={config.disabled} ariaLabel="비밀번호" /></div>
    <div data-testid="counted"><K.KjunInput {...text} maxLength={10} showCount clearable ariaLabel="짧은 이름" /></div>
    <div data-testid="search-plain"><K.KjunSearchInput value="삼성" onValueChange={() => {}} loading={extras.searchLoading} searchIcon={extras.searchIcon} size={config.size} ariaLabel="종목 검색"
      {...(native ? { nativeID: 'plain-search' } : { id: 'plain-search' })} /></div>
    <output data-testid="value">{value}</output>
    <output data-testid="changes">{changes}</output>
  </div>;
}
