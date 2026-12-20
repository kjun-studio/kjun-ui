import { createApp, defineComponent, reactive } from 'vue';
import * as K from '@kjun-ui/vue3';
import { cssPalette } from './typography-values';

cssPalette();
const query = new URLSearchParams(location.search), custom = query.has('custom'), closable = query.has('closable'), desc = query.has('desc');
// ?control moves the sheet from a header action, ?dim keeps the auto height undimmed, ?veto refuses every close.
const control = query.has('control'), dim = query.has('dim'), veto = query.has('veto'), steps = query.has('steps') || control;
const rows = Array.from({ length: 40 }, (_, index) => <p>항목 {index + 1}</p>);
// A sheet with header actions, a description and a focus target for after the close; ?steps adds detents, ?closable the close button.
const App = defineComponent(() => {
  const s = reactive({ open: false, resets: 0, detent: '', taps: 0, wanted: undefined as 'half' | 'full' | undefined });
  return () => <K.KjunProvider>
    <K.KjunButton onClick={() => s.open = true}>열기</K.KjunButton>
    <button id="after-close" type="button">다른 곳</button>
    <button type="button" onClick={() => s.taps++} style={{ position: 'fixed', top: '200px', left: '20px' }}>배경</button><output data-testid="taps">{s.taps}</output>
    <output data-testid="state">{s.open ? 'open' : 'closed'}</output><output data-testid="resets">{s.resets}</output><output data-testid="detent">{s.detent}</output>
    <K.KjunSheet open={s.open} onUpdate:open={(v: boolean) => { if (!veto) s.open = v; }} closable={closable}
      detents={steps ? ['half', 'full'] : dim ? ['auto', 'half'] : undefined} dimFrom={dim ? 'half' : undefined} detent={s.wanted}
      onDetent-change={(v: string) => s.detent = v} title={custom ? undefined : '필터'} description={desc ? '적용할 조건을 고르세요.' : undefined}
      ariaDescribedBy={desc ? undefined : 'drawer-desc'} returnFocus={() => document.getElementById('after-close')}>
      {{
        default: () => [<p id="drawer-desc">조건을 고르면 목록이 바뀝니다.</p>, ...(steps ? rows : [])],
        ...(custom ? { header: () => <strong>맞춤 제목</strong> } : {}),
        headerActions: () => [...(control ? [<K.KjunButton variant="ghost" size="sm" onClick={() => s.wanted = 'full'}>전체로</K.KjunButton>] : []),
          <K.KjunButton variant="ghost" size="sm" onClick={() => s.resets++}>초기화</K.KjunButton>],
        footer: () => [<K.KjunButton variant="secondary" onClick={() => s.open = false}>취소</K.KjunButton>, <K.KjunButton onClick={() => s.open = false}>적용</K.KjunButton>],
      }}
    </K.KjunSheet>
  </K.KjunProvider>;
});
createApp(App).mount('#root');
