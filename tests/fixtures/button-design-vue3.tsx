import { createApp, defineComponent, reactive } from 'vue';
import { KjunProvider, KjunButton } from '@kjun-ui/vue3';
import { buttonItems, nodeStyle, paragraphStyle, setButtonColors } from './button-design-cases';
setButtonColors();
const state = reactive({ config: { size: 'md', variant: 'primary', disabled: false, loading: location.search.includes('loading'), block: false } as Record<string, unknown>, count: 0 });
Object.assign(window, { configureButton: (next: object) => { state.config = { ...state.config, ...next }; } });
createApp(defineComponent(() => () => (
  <KjunProvider>
    <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {buttonItems.map(item => <div key={item.id} data-testid={item.id} style={{ display: 'flex', gap: '12px', alignItems: 'center', width: '300px', maxWidth: '100%' }}>
        <KjunButton {...state.config} {...item.props} onClick={() => state.count++}>{{ default: () => item.label, ...(item.node ? { prefix: () => <span data-node style={{ ...nodeStyle, width: '20px', height: '20px' }} /> } : {}) }}</KjunButton>
        {!state.config.block && <KjunButton variant="ghost" size={state.config.size as never}>{{ default: () => '취소' }}</KjunButton>}
      </div>)}
      <div data-testid="inline" style={{ width: '300px' }}>
        <p style={{ fontSize: paragraphStyle.fontSize + 'px', lineHeight: paragraphStyle.lineHeight + 'px', color: paragraphStyle.color, margin: 0 }}>결제 전에 <KjunButton variant="link" inline>{{ default: () => '환불 정책' }}</KjunButton>을 확인하고 <KjunButton variant="text" inline>{{ default: () => '나중에' }}</KjunButton> 진행합니다.</p>
      </div>
      <output data-testid="events">{state.count}</output>
      <output data-testid="config" hidden>{JSON.stringify(state.config)}</output>
    </div>
  </KjunProvider>
))).mount('#root');
