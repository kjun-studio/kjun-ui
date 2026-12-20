import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as K from '@kjun-ui/react';
import { cssPalette } from './typography-values';

cssPalette();
const query = new URLSearchParams(location.search), custom = query.has('custom'), closable = query.has('closable'), desc = query.has('desc');
// ?control moves the sheet from a header action, ?dim keeps the auto height undimmed, ?veto refuses every close.
const control = query.has('control'), dim = query.has('dim'), veto = query.has('veto'), steps = query.has('steps') || control;
// A sheet with header actions, a description and a focus target for after the close; ?steps adds detents, ?closable the close button.
const rows = Array.from({ length: 40 }, (_, index) => <p key={index}>항목 {index + 1}</p>);
function App() {
  const [open, setOpen] = useState(false), [resets, setResets] = useState(0), [detent, setDetent] = useState(''), [taps, setTaps] = useState(0);
  const [wanted, setWanted] = useState<'half' | 'full' | undefined>(undefined);
  return <K.KjunProvider>
    <K.KjunButton onClick={() => setOpen(true)}>열기</K.KjunButton>
    <button id="after-close" type="button">다른 곳</button>
    <button type="button" onClick={() => setTaps(n => n + 1)} style={{ position: 'fixed', top: 200, left: 20 }}>배경</button><output data-testid="taps">{taps}</output>
    <output data-testid="state">{open ? 'open' : 'closed'}</output><output data-testid="resets">{resets}</output><output data-testid="detent">{detent}</output>
    <K.KjunSheet open={open} onOpenChange={v => { if (!veto) setOpen(v); }} closable={closable} {...(steps ? { detents: ['half', 'full'] as const, onDetentChange: setDetent } : {})}
      {...(dim ? { detents: ['auto', 'half'] as const, dimFrom: 'half' as const, onDetentChange: setDetent } : {})} detent={wanted}
      {...(custom ? { header: <strong>맞춤 제목</strong> } : { title: '필터', ...(desc ? { description: '적용할 조건을 고르세요.' } : {}) })}
      ariaDescribedBy={desc ? undefined : 'drawer-desc'} returnFocus={() => document.getElementById('after-close')}
      headerActions={<>{control && <K.KjunButton variant="ghost" size="sm" onClick={() => setWanted('full')}>전체로</K.KjunButton>}
        <K.KjunButton variant="ghost" size="sm" onClick={() => setResets(n => n + 1)}>초기화</K.KjunButton></>}
      footer={<><K.KjunButton variant="secondary" onClick={() => setOpen(false)}>취소</K.KjunButton><K.KjunButton onClick={() => setOpen(false)}>적용</K.KjunButton></>}>
      <p id="drawer-desc">조건을 고르면 목록이 바뀝니다.</p>
      {steps && rows}
    </K.KjunSheet>
  </K.KjunProvider>;
}
createRoot(document.getElementById('root')!).render(<App />);
