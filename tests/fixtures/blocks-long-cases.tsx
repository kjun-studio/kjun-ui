import { useState } from 'react';

const ids = Array.from({ length: 24 }, (_, index) => 'i' + index);
/** 화면보다 긴 순서 목록과, 여백이 있거나 안쪽 본문을 가진 Collapse. */
export function LongBlocks({ K, providerProps = {} }: { K: any; providerProps?: Record<string, unknown> }) {
  const [margin, setMargin] = useState(true), [inner, setInner] = useState(false), [moves, move] = useState<string[]>([]);
  const [page, setPage] = useState(ids), [box, setBox] = useState(ids);
  const entry = ({ value }: any) => <div data-name={value} style={{ height: 48 }}>{value}</div>;
  const saved = ({ value, from, to }: any) => move(old => [...old, value + ':' + from + '>' + to]);
  return <K.KjunProvider {...providerProps}>
    <button onClick={() => setMargin(!margin)}>Margin</button>
    <button onClick={() => setInner(!inner)}>Inner</button>
    <output data-testid="moves">{moves.join(' ')}</output>
    <K.KjunCollapse id="margin" open={margin}><p style={{ margin: '16px 0', height: 40 }}>text</p></K.KjunCollapse>
    <K.KjunCollapse id="outer" open>
      <K.KjunCollapse id="inner" open={inner}><div style={{ height: 200 }}>inner</div></K.KjunCollapse>
      <div style={{ height: 40 }}>tail</div>
    </K.KjunCollapse>
    <div data-testid="box" style={{ height: 240, overflowY: 'auto' }}>
      <K.KjunReorder order={box} onOrderChange={setBox} onReorder={saved} gap="sm" renderItem={entry} />
    </div>
    <div data-testid="page">
      <K.KjunReorder order={page} onOrderChange={setPage} onReorder={saved} gap="sm" renderItem={entry} />
    </div>
    <div style={{ height: 900 }} />
  </K.KjunProvider>;
}
