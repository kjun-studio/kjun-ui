import { createApp, ref } from 'vue';
import * as K from '@kjun-ui/vue3';
import { applyDemoColors } from '../../shared/demo-colors';

applyDemoColors('default');
const rows = [['식비', '이번 달 예산의 82%를 썼어요', '412,300원'], ['교통', '예산의 35%', '52,000원'], ['주거·관리비', '고정 지출, 매달 25일 자동이체', '1,250,000원']];
const section = (position: 'side' | 'title') => <div data-testid={position} style={{ width: '360px' }}>
  <K.KjunListSection title={position}>
    {rows.map(([title, description, value]) =>
      <K.KjunListRow key={title} title={title} description={description} trailingPosition={position} chevron onClick={() => {}}>
        {{ trailing: () => value, default: () => <div data-bar="" style={{ height: '6px', background: '#888' }} /> }}
      </K.KjunListRow>)}
  </K.KjunListSection>
</div>;
const checked = ref(false), busy = ref(false), changes = ref(0);
createApp(() => <K.KjunProvider><div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '24px' }}>{section('side')}{section('title')}
  <div style={{ width: '360px' }}>
    <K.KjunListSection selectionMode="multiple" modelValue={['a']} {...{ 'onUpdate:modelValue': () => changes.value++ }}>
      <K.KjunListRow title="독립 스위치" value="a" checked={checked.value} {...{ 'onUpdate:checked': (value: boolean) => { checked.value = value; } }} />
    </K.KjunListSection>
    <output data-testid="changes">{changes.value}</output>
    <button onClick={() => { busy.value = !busy.value; }}>처리 전환</button>
    <K.KjunListSection>
      <K.KjunListRow title="입금">{{ trailing: () => '30,000원' }}</K.KjunListRow>
      <K.KjunListRow title="결제" href="#pay" chevron chevronPosition="title" busy={busy.value} description="오늘" trailingDescription="잔액 18,000원">{{ badge: () => '신규', trailing: () => '12,000원' }}</K.KjunListRow>
      <K.KjunListRow title="아주 긴 제목이 줄바꿈되는 거래 내역" chevron chevronPosition="title" disabled onClick={() => {}}>{{ trailing: () => '23,000원' }}</K.KjunListRow>
    </K.KjunListSection>
    {(['default', 'open', 'details'] as const).map(variant => <K.KjunListSection key={variant} variant={variant}>
      <K.KjunListItem><K.KjunListSection><K.KjunListRow title={'안쪽 ' + variant} trailingDescription="잔액">{{ trailing: () => '3,500원' }}</K.KjunListRow></K.KjunListSection></K.KjunListItem>
    </K.KjunListSection>)}
  </div>
</div></K.KjunProvider>).mount('#root');
