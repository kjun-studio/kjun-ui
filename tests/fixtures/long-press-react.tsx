import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import { applyDemoColors } from '../../shared/demo-colors';
applyDemoColors('default');
import { KjunButton, KjunCard, KjunListRow, KjunListSection, KjunPressable, KjunProvider } from '@kjun-ui/react';

function Page() {
  const [log, setLog] = useState(''), [disabled, setDisabled] = useState(false);
  const add = (name: string) => () => setLog(previous => previous + name);
  (window as Window & { lock?: () => void }).lock = () => setDisabled(true);
  const press = { onClick: add('P'), onLongPress: add('L') };
  const action = <KjunButton onClick={add('A')}>More</KjunButton>;
  return <div style={{ width: 320, padding: 20 }}>
    <KjunPressable {...press} disabled={disabled}>Tile</KjunPressable>
    <KjunCard {...press} title="Card" pressable />
    <KjunCard {...press} title="Link" href="#opened" />
    <KjunCard title="Plain" onLongPress={add('X')} />
    <KjunListSection>
      <KjunListRow {...press} title="Row" actions={action} />
      <KjunListRow {...press} title="Switch" checked={false} onCheckedChange={add('S')} />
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
    <output data-testid="log">{log}</output>
  </div>;
}
createRoot(document.getElementById('root')!).render(<KjunProvider><Page /></KjunProvider>);
