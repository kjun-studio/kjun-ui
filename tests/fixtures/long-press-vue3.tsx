import { createApp, defineComponent, ref } from 'vue';
import { applyDemoColors } from '../../shared/demo-colors';
applyDemoColors('default');
import { KjunButton, KjunCard, KjunListRow, KjunListSection, KjunPressable, KjunProvider } from '@kjun-ui/vue3';

const Page = defineComponent({ setup() {
  const log = ref(''), locked = ref(false);
  const add = (name: string) => () => { log.value += name; };
  (window as Window & { lock?: () => void }).lock = () => { locked.value = true; };
  return () => {
    const disabled = locked.value;
    const press = { onClick: add('P'), onLongPress: add('L') };
    const action = <KjunButton onClick={add('A')}>More</KjunButton>;
    return <div style={{ width: '320px', padding: '20px' }}>
      <KjunPressable {...press} disabled={disabled}>Tile</KjunPressable>
      <KjunCard {...press} title="Card" pressable />
      <KjunCard {...press} title="Link" href="#opened" />
      <KjunCard title="Plain" onLongPress={add('X')} />
      <KjunListSection>
        <KjunListRow {...press} title="Row">{{ actions: () => action }}</KjunListRow>
        <KjunListRow {...press} title="Switch" checked={false} {...{ 'onUpdate:checked': add('S') }} />
        <KjunListRow {...press} title="Busy" busy />
        <KjunListRow title="Hold only" onLongPress={add('L')} />
      </KjunListSection>
      <form onSubmit={event => { event.preventDefault(); add('F')(); }}>
        <KjunButton {...press} type="submit">Send</KjunButton>
        <KjunButton {...press} disabled>Disabled</KjunButton>
        <KjunButton {...press} loading>Loading</KjunButton>
        <KjunButton onClick={add('P')}>Ordinary</KjunButton>
      </form>
      <p>See <KjunButton {...press} inline variant="link">Inline</KjunButton></p>
      <output data-testid="log">{log.value}</output>
    </div>;
  };
} });
createApp(() => <KjunProvider><Page /></KjunProvider>).mount('#root');
