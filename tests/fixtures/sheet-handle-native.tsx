import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Pressable, Text, View, type ViewStyle } from 'react-native';
import * as K from '@kjun-ui/native';
import { demoDomainPalettes, demoFont, demoPalettes } from '../../shared/demo-colors';

// A sheet with header actions, a description and a footer row; ?steps adds detents.
const query = new URLSearchParams(location.search), closable = query.has('closable'), desc = query.has('desc');
// ?control moves the sheet from a header action, ?dim keeps the auto height undimmed, ?veto refuses every close.
const control = query.has('control'), dim = query.has('dim'), veto = query.has('veto'), steps = query.has('steps') || control;
const rows = Array.from({ length: 40 }, (_, index) => <Text key={index}>항목 {index + 1}</Text>);
function App() {
  const [open, setOpen] = useState(false), [resets, setResets] = useState(0), [detent, setDetent] = useState(''), [taps, setTaps] = useState(0);
  const [wanted, setWanted] = useState<'half' | 'full' | undefined>(undefined);
  return <K.KjunProvider colors={demoPalettes.default} domainColors={demoDomainPalettes.default} fontFamily={demoFont}>
    {/* A full-screen root: a dimFrom sheet is drawn in place over the view it is rendered in. */}
    <View style={{ height: '100vh' } as unknown as ViewStyle}>
    <K.KjunButton onPress={() => setOpen(true)}>열기</K.KjunButton>
    <Pressable accessibilityRole="button" onPress={() => setTaps(n => n + 1)} style={{ position: 'absolute', top: 200, left: 20 }}><Text>배경</Text></Pressable>
    <Text testID="taps">{String(taps)}</Text>
    <Text testID="state">{open ? 'open' : 'closed'}</Text><Text testID="resets">{String(resets)}</Text><Text testID="detent">{detent}</Text>
    <K.KjunSheet open={open} onOpenChange={v => { if (!veto) setOpen(v); }} closable={closable} title="필터" description={desc ? '적용할 조건을 고르세요.' : undefined}
      ariaDescribedBy={desc ? undefined : 'drawer-desc'}
      {...(steps ? { detents: ['half', 'full'] as const, onDetentChange: setDetent } : {})}
      {...(dim ? { detents: ['auto', 'half'] as const, dimFrom: 'half' as const, onDetentChange: setDetent } : {})} detent={wanted}
      headerActions={<>{control && <K.KjunButton variant="ghost" size="sm" onPress={() => setWanted('full')}>전체로</K.KjunButton>}
        <K.KjunButton variant="ghost" size="sm" onPress={() => setResets(n => n + 1)}>초기화</K.KjunButton></>}
      footer={<><K.KjunButton variant="secondary" onPress={() => setOpen(false)}>취소</K.KjunButton><K.KjunButton onPress={() => setOpen(false)}>적용</K.KjunButton></>}>
      <Text nativeID="drawer-desc">조건을 고르면 목록이 바뀝니다.</Text>
      {steps && rows}
    </K.KjunSheet>
    </View>
  </K.KjunProvider>;
}
createRoot(document.getElementById('root')!).render(<App />);
