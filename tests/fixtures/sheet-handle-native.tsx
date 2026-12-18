import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Text } from 'react-native';
import * as K from '@kjun-ui/native';
import { demoDomainPalettes, demoFont, demoPalettes } from '../../shared/demo-colors';

// A sheet with header actions, a description and a footer row; ?steps adds detents.
const query = new URLSearchParams(location.search), steps = query.has('steps'), closable = query.has('closable');
const rows = Array.from({ length: 40 }, (_, index) => <Text key={index}>항목 {index + 1}</Text>);
function App() {
  const [open, setOpen] = useState(false), [resets, setResets] = useState(0), [detent, setDetent] = useState('');
  return <K.KjunProvider colors={demoPalettes.default} domainColors={demoDomainPalettes.default} fontFamily={demoFont}>
    <K.KjunButton onPress={() => setOpen(true)}>열기</K.KjunButton>
    <Text testID="state">{open ? 'open' : 'closed'}</Text><Text testID="resets">{String(resets)}</Text><Text testID="detent">{detent}</Text>
    <K.KjunSheet open={open} onOpenChange={setOpen} closable={closable} title="필터" ariaDescribedBy="drawer-desc"
      {...(steps ? { detents: ['half', 'full'] as const, onDetentChange: setDetent } : {})}
      headerActions={<K.KjunButton variant="ghost" size="sm" onPress={() => setResets(n => n + 1)}>초기화</K.KjunButton>}
      footer={<><K.KjunButton variant="secondary" onPress={() => setOpen(false)}>취소</K.KjunButton><K.KjunButton onPress={() => setOpen(false)}>적용</K.KjunButton></>}>
      <Text nativeID="drawer-desc">조건을 고르면 목록이 바뀝니다.</Text>
      {steps && rows}
    </K.KjunSheet>
  </K.KjunProvider>;
}
createRoot(document.getElementById('root')!).render(<App />);
