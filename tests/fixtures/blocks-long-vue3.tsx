import { createApp, defineComponent, ref, type Ref } from 'vue';
import * as K from '@kjun-ui/vue3';
import { applyDemoColors } from '../../shared/demo-colors';
applyDemoColors('default');

const ids = Array.from({ length: 24 }, (_, index) => 'i' + index);
const App = defineComponent(() => {
  const margin = ref(true), inner = ref(false), moves = ref<string[]>([]), page = ref(ids), box = ref(ids);
  const list = (order: Ref<string[]>) => <K.KjunReorder order={order.value} gap="sm" onUpdate:order={(next: any) => order.value = next}
    onReorder={({ value, from, to }: any) => moves.value.push(value + ':' + from + '>' + to)}>
    {{ item: ({ value }: any) => <div data-name={value} style={{ height: '48px' }}>{value}</div> }}
  </K.KjunReorder>;
  return () => <K.KjunProvider>{{ default: () => [
    <button onClick={() => margin.value = !margin.value}>Margin</button>,
    <button onClick={() => inner.value = !inner.value}>Inner</button>,
    <output data-testid="moves">{moves.value.join(' ')}</output>,
    <K.KjunCollapse id="margin" open={margin.value}>{{ default: () => <p style={{ margin: '16px 0', height: '40px' }}>text</p> }}</K.KjunCollapse>,
    <K.KjunCollapse id="outer" open>{{ default: () => [
      <K.KjunCollapse id="inner" open={inner.value}>{{ default: () => <div style={{ height: '200px' }}>inner</div> }}</K.KjunCollapse>,
      <div style={{ height: '40px' }}>tail</div>,
    ] }}</K.KjunCollapse>,
    <div data-testid="box" style={{ height: '240px', overflowY: 'auto' }}>{list(box)}</div>,
    <div data-testid="page">{list(page)}</div>,
    <div style={{ height: '900px' }} />,
  ] }}</K.KjunProvider>;
});
createApp(App).mount('#root');
