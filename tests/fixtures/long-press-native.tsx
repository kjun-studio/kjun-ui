import { Text } from 'react-native';
import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import { demoFont, demoPalettes } from '../../shared/demo-colors';
import { KjunButton, KjunCard, KjunListRow, KjunListSection, KjunPressable, KjunProvider } from '@kjun-ui/native';

function Page() {
  const [log, setLog] = useState(''), [disabled, setDisabled] = useState(false);
  const add = (name: string) => () => setLog(previous => previous + name);
  (window as Window & { lock?: () => void }).lock = () => setDisabled(true);
  const press = { onPress: add('P'), onLongPress: add('L') };
  const action = <KjunButton onPress={add('A')}>More</KjunButton>;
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
    <KjunButton {...press}>Send</KjunButton>
    <KjunButton {...press} disabled>Disabled</KjunButton>
    <KjunButton {...press} loading>Loading</KjunButton>
    <KjunButton onPress={add('P')}>Ordinary</KjunButton>
    <Text>See <KjunButton {...press} inline variant="link">Inline</KjunButton></Text>
    <output data-testid="log">{log}</output>
  </div>;
}
createRoot(document.getElementById('root')!).render(<KjunProvider colors={demoPalettes.default} fontFamily={demoFont}><Page /></KjunProvider>);
