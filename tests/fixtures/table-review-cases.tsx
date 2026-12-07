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
    <div data-testid="sticky" style={{ width: 320 }}><K.KjunTable ariaLabel="넓은 표" columns={wideColumns} data={documentRows} selectable responsive="none" layout="fixed" /></div>
    <div data-testid="list"><K.KjunTable ariaLabel="목록 표" columns={reviewColumns} data={reviewRows} responsive="list" selectable onRowClick={() => {}} /></div>
  </div>;
}
