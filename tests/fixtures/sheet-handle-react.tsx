import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as K from '@kjun-ui/react';
import { cssPalette } from './typography-values';

cssPalette();
const query = new URLSearchParams(location.search), custom = query.has('custom'), steps = query.has('steps'), closable = query.has('closable');
// A sheet with header actions, a description and a focus target for after the close; ?steps adds detents, ?closable the close button.
const rows = Array.from({ length: 40 }, (_, index) => <p key={index}>항목 {index + 1}</p>);
function App() {
  const [open, setOpen] = useState(false), [resets, setResets] = useState(0), [detent, setDetent] = useState('');
  return <K.KjunProvider>
    <K.KjunButton onClick={() => setOpen(true)}>열기</K.KjunButton>
    <button id="after-close" type="button">다른 곳</button>
    <output data-testid="state">{open ? 'open' : 'closed'}</output><output data-testid="resets">{resets}</output><output data-testid="detent">{detent}</output>
    <K.KjunSheet open={open} onOpenChange={setOpen} closable={closable} {...(steps ? { detents: ['half', 'full'] as const, onDetentChange: setDetent } : {})}
      {...(custom ? { header: <strong>맞춤 제목</strong> } : { title: '필터' })}
      ariaDescribedBy="drawer-desc" returnFocus={() => document.getElementById('after-close')}
      headerActions={<K.KjunButton variant="ghost" size="sm" onClick={() => setResets(n => n + 1)}>초기화</K.KjunButton>}
      footer={<><K.KjunButton variant="secondary" onClick={() => setOpen(false)}>취소</K.KjunButton><K.KjunButton onClick={() => setOpen(false)}>적용</K.KjunButton></>}>
      <p id="drawer-desc">조건을 고르면 목록이 바뀝니다.</p>
      {steps && rows}
    </K.KjunSheet>
  </K.KjunProvider>;
}
createRoot(document.getElementById('root')!).render(<App />);
