import { createApp, defineComponent, ref } from 'vue';
import * as K from '@kjun-ui/vue3';
import { applyDemoColors } from '../../shared/demo-colors';
import { documentColumns, documentRows, reviewColumns, reviewRows, reviewSelectable, wideColumns } from './table-review-cases';
applyDemoColors('default');
const rows = ref(documentRows);
let chosen: string[] = [];
createApp(defineComponent(() => () => <K.KjunProvider>
  <div style={{ padding: '8px', display: 'grid', gap: '24px' }}>
    <div data-testid="expanded"><K.KjunTable ariaLabel="펼침 표" columns={reviewColumns as any} data={reviewRows} expandable expandedRows={['a']} responsive="none">{{ expand: ({ row }: any) => '상세 ' + row.name }}</K.KjunTable></div>
    <div data-testid="locked"><K.KjunTable ariaLabel="잠금 표" columns={reviewColumns as any} data={reviewRows} selectable rowSelectable={reviewSelectable} searchable searchMode="client" searchKeys={['name', 'owner']} responsive="none"
      summary={{ name: 'count', amount: 'sum' }} /></div>
    <div data-testid="removable">
      <button type="button" onClick={() => { rows.value = rows.value.filter(row => !chosen.includes(row.id)); }}>선택 행 지우기</button>
      <K.KjunTable ariaLabel="문서 표" columns={documentColumns as any} data={rows.value} selectable searchable searchMode="client" responsive="none"
        {...{ 'onUpdate:selected': (next: any[]) => { chosen = next.map(row => row.id); } }} />
    </div>
    <div data-testid="sticky" style={{ width: '320px' }}><K.KjunTable ariaLabel="넓은 표" columns={wideColumns as any} data={documentRows} selectable responsive="none" layout="fixed" /></div>
    <div data-testid="list"><K.KjunTable ariaLabel="목록 표" columns={reviewColumns as any} data={reviewRows} responsive="list" selectable onRowClick={() => {}} /></div>
  </div>
</K.KjunProvider>)).mount('#root');
