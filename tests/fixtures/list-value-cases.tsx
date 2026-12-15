import { useState } from 'react';
// Rows with a value at the end and a bar below the text: the value's length must not change the bar's width.
const rows = [['식비', '이번 달 예산의 82%를 썼어요', '412,300원'], ['교통', '예산의 35%', '52,000원'], ['주거·관리비', '고정 지출, 매달 25일 자동이체', '1,250,000원']];
export function ListValueCases({ K, native = false }: { K: any; native?: boolean }) {
  const [checked, setChecked] = useState(false), [changes, setChanges] = useState(0), [busy, setBusy] = useState(false);
  const press = { [native ? 'onPress' : 'onClick']: () => {} };
  // Native has no plain element to measure, so its rows carry a progress bar.
  const bar = (_name: string) => native
    ? <K.KjunProgress value={50} />
    : <div data-bar="" style={{ height: 6, background: '#888' }} />;
  const section = (position: 'side' | 'title') => <div data-testid={position} style={{ width: 360 }}>
    <K.KjunListSection title={position}>
      {rows.map(([title, description, value]) =>
        <K.KjunListRow key={title} title={title} description={description} trailing={value} trailingPosition={position} chevron {...(native ? { onPress: () => {} } : { onClick: () => {} })}>{bar(title)}</K.KjunListRow>)}
    </K.KjunListSection>
  </div>;
  return <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 24 }}>{section('side')}{section('title')}
    <div style={{ width: 360 }}>
      <K.KjunListSection selectionMode="multiple" value={['a']} onValueChange={() => setChanges(n => n + 1)}>
        <K.KjunListRow title="독립 스위치" value="a" checked={checked} onCheckedChange={setChecked} />
      </K.KjunListSection>
      <output data-testid="changes">{changes}</output>
      <button onClick={() => setBusy(!busy)}>처리 전환</button>
      <K.KjunListSection>
        <K.KjunListRow title="입금" trailing="30,000원" />
        <K.KjunListRow title="결제" badge="신규" href="#pay" chevron chevronPosition="title" busy={busy} description="오늘" trailing="12,000원" trailingDescription="잔액 18,000원" />
        <K.KjunListRow title="아주 긴 제목이 줄바꿈되는 거래 내역" chevron chevronPosition="title" disabled trailing="23,000원" {...press} />
      </K.KjunListSection>
      {(['default', 'open', 'details'] as const).map(variant => <K.KjunListSection key={variant} variant={variant}>
        <K.KjunListItem><K.KjunListSection><K.KjunListRow title={'안쪽 ' + variant} trailing="3,500원" trailingDescription="잔액" /></K.KjunListSection></K.KjunListItem>
      </K.KjunListSection>)}
    </div>
  </div>;
}
