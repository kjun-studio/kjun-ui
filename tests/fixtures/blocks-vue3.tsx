import { createApp, defineComponent, ref } from 'vue';
import * as K from '@kjun-ui/vue3';
import { applyDemoColors } from '../../shared/demo-colors';
applyDemoColors('default');

const App = defineComponent(() => {
  const open = ref(false), keep = ref(false), more = ref(false), locked = ref(false), log = ref(''), moves = ref<string[]>([]);
  const order = ref(['A', 'B', 'C']), inner = ref(['A', 'Y']);
  const entry = (value: string) => <div data-name={value} style={{ height: value === 'B' ? '160px' : '48px' }}>
    <input aria-label={'edit-' + value} />
  </div>;
  return () => <K.KjunProvider>{{ default: () => <div style={{ maxWidth: '480px', margin: '12px' }}>
    <button onClick={() => open.value = !open.value} aria-controls="body" aria-expanded={open.value}>Toggle</button>
    <button onClick={() => keep.value = !keep.value}>Retain</button>
    <button onClick={() => more.value = !more.value}>Resize</button>
    <output data-testid="log">{log.value}</output>
    <K.KjunCollapse id="body" open={open.value} keepMounted={keep.value}
      onAfter-open={() => log.value += '+'} onAfter-close={() => log.value += '-'}>
      {{ default: () => <div style={{ height: more.value ? '160px' : '64px' }}><input aria-label="inside" /></div> }}
    </K.KjunCollapse>
    <button onClick={() => locked.value = !locked.value}>Lock</button>
    <div data-testid="main">
      <K.KjunReorder order={order.value} onUpdate:order={(next: any) => order.value = next}
        ariaLabel="Outer" disabled={locked.value} disabledText="Saving"
        onReorder={({ value, from, to, order }: any) => moves.value.push(value + from + to + order.join(''))}>
        {{ item: ({ value }: any) => entry(value) }}
      </K.KjunReorder>
    </div>
    <output data-testid="moves">{moves.value.join('|')}</output>
    <div data-testid="nested">
      <K.KjunReorder order={order.value} onUpdate:order={(next: any) => order.value = next} controlsPlacement="custom" controls="buttons">
        {{ item: ({ value, moveControls }: any) => <K.KjunCard title={'Card ' + value}>{{
          headerActions: () => moveControls,
          default: () => value === 'A' && <div data-testid="inner"><K.KjunReorder order={inner.value} onUpdate:order={(next: any) => inner.value = next}>
            {{ item: ({ value }: any) => entry(value) }}
          </K.KjunReorder></div>,
        }}</K.KjunCard> }}
      </K.KjunReorder>
    </div>
    {[[1, 1], ['D', 'E'], [], ['Z']].map((ids, index) =>
      <div key={index} data-testid={'extra-' + index}><K.KjunReorder order={ids} controls="buttons"
        onReorder={() => moves.value.push('unexpected')}>{{ item: ({ value }: any) => entry(String(value)) }}</K.KjunReorder></div>)}
  </div> }}</K.KjunProvider>;
});
createApp(App).mount('#root');
