import { useState } from 'react';

export function Blocks({ K, providerProps = {} }: { K: any; native?: boolean; providerProps?: Record<string, unknown> }) {
  const [open, expand] = useState(false), [keep, retain] = useState(false), [more, grow] = useState(false);
  const [log, report] = useState(''), [moves, move] = useState<string[]>([]);
  const [order, sort] = useState(['A', 'B', 'C']), [inner, nest] = useState(['A', 'Y']);
  const [locked, lock] = useState(false);
  const [menuOrder, setMenu] = useState(['L', 'M', 'N', 'O']);
  const [deferred, setDeferred] = useState(['D', 'E', 'F']), [request, setRequest] = useState<string[]>([]);
  const saved = ({ order }: any) => move(old => [...old, order.join('')]);
  const entry = (value: string) => <div data-name={value} style={{ height: value === 'B' ? 160 : 48 }}>
    <input aria-label={'edit-' + value} defaultValue={value} />
  </div>;
  return <K.KjunProvider {...providerProps}>
    <div style={{ maxWidth: 480, margin: 12 }}>
      <button onClick={() => expand(!open)} aria-controls="body" aria-expanded={open}>Toggle</button>
      <button onClick={() => retain(!keep)}>Retain</button>
      <button onClick={() => grow(!more)}>Resize</button>
      <output data-testid="log">{log}</output>
      <K.KjunCollapse id="body" open={open} keepMounted={keep}
        onAfterOpen={() => report(s => s + '+')} onAfterClose={() => report(s => s + '-')}>
        <div style={{ height: more ? 160 : 64 }}><input aria-label="inside" /></div>
      </K.KjunCollapse>
      <button onClick={() => lock(!locked)}>Lock</button>
      <div data-testid="main">
        <K.KjunReorder order={order} onOrderChange={sort} ariaLabel="Outer" disabled={locked} disabledText="Saving"
          onReorder={({ value, from, to, order }: any) => move(old => [...old, value + from + to + order.join('')])}
          renderItem={({ value }: any) => entry(value)} />
      </div>
      <button onClick={() => sort(['X', ...order])}>Insert</button>
      <button onClick={() => sort(order.filter(id => id !== 'A'))}>Remove A</button>
      <button onClick={() => sort(['B', 'C', 'A'])}>Restore A</button>
      <output data-testid="moves">{moves.join('|')}</output>
      <div data-testid="nested">
        <K.KjunReorder order={order} onOrderChange={sort} controlsPlacement="custom" controls="buttons"
          renderItem={({ value, moveControls }: any) => <K.KjunCard title={'Card ' + value} headerActions={moveControls}>
            {value === 'A' && <div data-testid="inner"><K.KjunReorder order={inner} onOrderChange={nest}
              renderItem={({ value }: any) => entry(value)} /></div>}
          </K.KjunCard>} />
      </div>
      {[[1, 1], ['D', 'E'], [], ['Z']].map((ids, index) =>
        <div key={index} data-testid={'extra-' + index}><K.KjunReorder order={ids} controls="buttons"
          onReorder={() => move(['unexpected'])} renderItem={({ value }: any) => entry(String(value))} /></div>)}
      <div data-testid="menu">
        <K.KjunReorder order={menuOrder} controls="handle" handlePress="menu" fixedValues={['N']}
          disabled={locked} onOrderChange={setMenu} onReorder={saved} renderItem={({ value }: any) => entry(value)} />
      </div>
      <div data-testid="fixed">
        <K.KjunReorder order={menuOrder} controls="buttons" fixedValues={['N']}
          disabled={locked} onOrderChange={setMenu} onReorder={saved} renderItem={({ value }: any) => entry(value)} />
      </div>
      <div data-testid="deferred">
        <K.KjunReorder order={deferred} controls="buttons" onOrderChange={setRequest}
          onReorder={saved} renderItem={({ value }: any) => entry(value)} />
        <button onClick={() => setDeferred(request)}>Apply</button>
        <button onClick={() => setDeferred(['X', ...deferred])}>Prepend</button>
      </div>
    </div>
  </K.KjunProvider>;
}
