// Table review r1: the expanded panel's span, row selection rules, uncontrolled selection, client search and summary labels.
// r2: removed rows leave an internal selection, the selection bar names a search, a sticky first column.
import { useRef, useState } from 'react';
export const reviewRows = [
  { id: 'a', name: '브랜드 웹사이트', owner: '김서연', amount: 3 },
  { id: 'b', name: '고객센터 개편', owner: '이도윤', amount: 5, locked: true },
  { id: 'c', name: '결제 화면 개선', owner: '박하린', amount: 7 },
];
export const reviewColumns = [
  { key: 'name', label: '프로젝트' },
  { key: 'owner', label: '담당자' },
  { key: 'amount', label: '수량', align: 'right' },
];
export const reviewSelectable = (row: any) => !row.locked;
export const documentRows = [
  { id: 'd1', name: '보고서 1', kind: '보고서', pages: 12 },
  { id: 'd2', name: '보고서 2', kind: '보고서', pages: 8 },
  { id: 'd3', name: '계획서 1', kind: '계획서', pages: 20 },
  { id: 'd4', name: '계획서 2', kind: '계획서', pages: 5 },
];
export const documentColumns = [
  { key: 'name', label: '문서' },
  { key: 'kind', label: '종류' },
  { key: 'pages', label: '쪽', type: 'number' },
];
export const wideColumns = [
  { key: 'name', label: '문서', width: 120, sticky: true },
  { key: 'kind', label: '종류', width: 160 },
  { key: 'pages', label: '쪽', type: 'number', width: 160 },
  { key: 'id', label: '번호', width: 160 },
];
function RemovableTable({ K }: { K: any }) {
  const [rows, setRows] = useState(documentRows), chosen = useRef<any[]>([]);
  return <div data-testid="removable">
    <button type="button" onClick={() => setRows(rows.filter(row => !chosen.current.includes(row.id)))}>선택 행 지우기</button>
    <button type="button" onClick={() => setRows(documentRows)}>행 복원</button>
    <K.KjunTable ariaLabel="문서 표" columns={documentColumns} data={rows} selectable searchable searchMode="client" responsive="none"
      onSelectionChange={(next: any[]) => { chosen.current = next.map(row => row.id); }} />
  </div>;
}
export function TableReviewCases({ K }: { K: any }) {
  return <div style={{ padding: 8, display: 'grid', gap: 24 }}>
    <div data-testid="expanded"><K.KjunTable ariaLabel="펼침 표" columns={reviewColumns} data={reviewRows} expandable expandedRows={['a']} renderExpand={(row: any) => '상세 ' + row.name} responsive="none" /></div>
    <div data-testid="locked"><K.KjunTable ariaLabel="잠금 표" columns={reviewColumns} data={reviewRows} selectable rowSelectable={reviewSelectable} searchable searchMode="client" searchKeys={['name', 'owner']} responsive="none"
      summary={{ name: 'count', amount: 'sum' }} /></div>
    <RemovableTable K={K} />
    <SelectionCases K={K} />
    <div data-testid="sticky" style={{ width: 320 }}><K.KjunTable ariaLabel="넓은 표" columns={wideColumns} data={documentRows} selectable responsive="none" layout="fixed" /></div>
    <div data-testid="list"><K.KjunTable ariaLabel="목록 표" columns={reviewColumns} data={reviewRows} responsive="list" selectable onRowClick={() => {}} /></div>
  </div>;
}

const projects = { columns: reviewColumns, data: reviewRows, selectable: true, responsive: 'none' };
const docs = { columns: documentColumns, data: documentRows, selectable: true, responsive: 'none' };
const grouped = { ...docs, groupBy: 'kind', expandedGroups: ['보고서'], groupSelection: 'button', selectionSearch: 'inline',
  searchable: true, searchMode: 'client', rowSelectable: (row: any) => row.id !== 'd4' };
const card = { ...projects, selectable: false, responsive: 'card', columnGroups: [{ label: '담당', columns: ['owner'] }, { label: '수치', columns: ['owner','amount'] }] };
const spans = { ...card, cardHighlight: 'amount', cellSpan: (row: any, col: any) => row.id === 'a' && col.key === 'owner' ? 2 : 1 };
export const reviewCases: Record<string, any> = {
  controlled: { ...projects, selected: [] },
  partial: { ...projects, selected: [reviewRows[0]] },
  lockedOnly: { ...projects, searchable: true, rowSelectable: reviewSelectable, selected: [reviewRows[1]] },
  mixedGroup: { ...grouped, rowSelectable: (row: any) => row.kind === '보고서' },
  stickyGroup: { ...grouped, columns: wideColumns, layout: 'fixed' },
  grouped, groupedCards: { ...grouped, responsive: 'card' }, groupedList: { ...grouped, responsive: 'list' },
  groupedSticky: { ...docs, selectable: false, layout: 'fixed', columnGroups: [{ label: '문서 정보', columns: ['name','kind'] }],
    columns: wideColumns.map((c,i) => ({ ...c, sticky: i < 3, width: [112,96,88,500][i] })) },
  card, spans, spanRows: { ...spans, cardLayout: 'rows' }, spanTiles: { ...spans, cardLayout: 'tiles' },
  tiles: { ...docs, ariaLabel: '타일', selectable: false, responsive: 'card', cardLayout: 'tiles', skeletonRows: 4, loading: true },
  paged: { ...docs, pagination: { page: 1, total: 6, pageSize: 4 } },
  clear: { ...projects, rowSelectable: reviewSelectable, selected: reviewRows },
};
export function reviewUpdates(id: string, step: number) {
  if (id === 'tiles') return { loading: false };
  if (id === 'paged') return { data: step === 1 ? [{ ...documentRows[0], name: '새 보고서' }] : [documentRows[2]] };
  return {};
}
function SelectionCases({ K }: { K: any }) {
  const [steps, setSteps] = useState<Record<string, number>>({});
  const [log, setLog] = useState('');
  return <>
    <output data-testid="selection-log">{log}</output>
    {Object.entries(reviewCases).map(([id, props]) => (
      <div key={id} data-testid={id} style={['groupedSticky','stickyGroup'].includes(id) ? { width: 320 } : undefined}>
        {['tiles','paged'].includes(id) && <button type="button" onClick={() => setSteps({ ...steps, [id]: (steps[id] || 0) + 1 })}>다음</button>}
        <K.KjunTable {...props} {...(steps[id] ? reviewUpdates(id, steps[id]) : {})}
          onSelectionChange={(next: any[]) => setLog(next.map(row => row.name).join(','))} />
      </div>
    ))}
  </>;
}
