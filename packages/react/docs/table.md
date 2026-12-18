# KjunTable

데이터 열, 정렬, 행 선택, 확장, 모바일 카드 표현을 구성합니다.

- 분류: Data Display (데이터 표현)
- 문서: https://ui.kjun.dev/components/table?platform=react
- 다른 이름: 표, 테이블, 간결한 목록, 촘촘한 줄무늬 표, 상태·진행률·행별 작업, 수치 비교, 일괄 선택, 선택 잠금과 표 안 검색, 행 안에서 상세 펼치기, 첫 열 고정 · 375px, 고정 헤더와 긴 목록, 상태별 묶음과 합계, 묶음별 선택, 모바일 두 줄 목록 · 375px, 모바일 카드 · 375px, 모바일 카드 · 라벨-값 줄 · 375px, 모바일 타일 · 375px
- 쓰임: 검색 필터, 반응형 데이터 화면

## 동작과 책임

선택은 행 객체 배열, 행 상세 확장(expandedRows)은 행 키 배열, 그룹 펼침(expandedGroups)은 groupBy 필드의 원래 값 배열입니다. 검색·서버 페이지 처리는 소비자가 수행합니다. reorderable이면 order(rowKey 배열)에 있는 행마다 위·아래 이동 버튼을 그리고 새 순서를 알립니다. 순서의 적용(data 순서)과 저장은 앱이 하며, 열로 정렬하거나 묶은 동안에는 이동이 꺼집니다.

## 상태·크기

loading·빈 데이터·정렬·행 선택·행 상세 확장·그룹 펼침을 구분합니다. expandedGroups를 생략하면 처음에는 모두 펼치고 내부에서 관리합니다. 표·카드·list 전환 시 그룹 상태를 유지하며 닫아도 소계·합계는 남습니다. columnGroups는 여러 열 위에 묶음 이름을 붙여 머리를 두 줄로 만들고, cellSpan은 한 행의 셀을 뒤 열과 가로로 합칩니다. 열의 onCellPress는 셀을 그 셀만의 버튼으로 만들어 행 클릭과 따로 실행합니다. 세로 병합과 본문 교체는 제공하지 않습니다.

## 플랫폼 차이

Vue는 v-model:sort·v-model:selected·v-model:expandedRows·v-model:expandedGroups를, React·Native는 해당 값·변경 콜백을 사용합니다. expandedRows와 expandedGroups는 독립적이며 []는 각각 모두 닫힌 제어 상태입니다. 그룹 슬롯은 이름 표시용입니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunButton, KjunTable } from "@kjun-ui/react";

const columns = [
  {
    "key": "name",
    "label": "이름",
    "sortable": true
  },
  {
    "key": "price",
    "label": "가격",
    "type": "number",
    "align": "right",
    "sortable": true
  },
  {
    "key": "change",
    "label": "변동",
    "type": "number",
    "align": "right",
    "sortable": true
  }
];

const rows = [
  {
    "id": "a",
    "name": "긴 한국어 자산 이름",
    "symbol": "AAA",
    "price": 1234567,
    "change": 2.35
  },
  {
    "id": "b",
    "name": "두 번째 자산",
    "symbol": "BBB",
    "price": 98400,
    "change": -1.25
  },
  {
    "id": "c",
    "name": "세 번째 자산",
    "symbol": "CCC",
    "price": 6500,
    "change": 0
  }
];

export default function Example() {
  const [state, setState] = useState({
    "selected": [],
    "expanded": [],
    "result": ""
  });
  function confirmSelection() {
    setState(state => ({ ...state, result: state.selected.map(row => row.name).join(", ") + " 선택 확인" }));
  }
  function search(query) {
    setState(state => ({ ...state, result: "프로젝트 검색: " + query }));
  }
  function sort(sort) {
    setState(state => ({ ...state, result: "정렬 " + sort.key + " " + sort.order }));
  }
  return (
    <div>
      <KjunTable
        columns={columns}
        data={rows}
        selectable={true}
        sortable={true}
        expandable={true}
        responsive={"card"}
        loading={false}
        searchable={true}
        compact={false}
        striped={false}
        hoverable={true}
        stickyHeader={false}
        selected={state.selected}
        onSelectionChange={value => setState(state => ({ ...state, selected: value }))}
        expandedRows={state.expanded}
        onExpandedRowsChange={value => setState(state => ({ ...state, expanded: value }))}
        renderExpand={row => "상세: " + row.name}
        renderSelectionToolbar={() => (<KjunButton size={"sm"} variant={"primary"} onClick={confirmSelection}>
          {"선택 항목 확인"}
        </KjunButton>)}
        cardTitle={"name"}
        ariaLabel={"예제 데이터"}
        error={null}
        hasLoadedOnce={true}
        onSearch={search}
        onSortChange={sort} />
      <output>
        {state.result}
      </output>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `columns` · `TableColumn<Row>[]` · 필수 — 표시 열과 정렬·셀 렌더링을 정의합니다.
- `columnGroups` · `{ label: string; columns: string[] }[]` — 여러 열 위에 묶음 이름을 붙입니다(예: 실적 아래 매출·영업이익).
- `cellSpan` · `(row: Row, column: TableColumn<Row>) => number | null | undefined` — 한 행에서 셀이 뒤 열까지 차지할 칸 수입니다(자신 포함).
- `reorderable` · `boolean | undefined` · 기본값 `false` — 사용자가 행 순서를 바꿀 수 있게 합니다.
- `order` · `(string | number)[]` — 보이는 순서대로 나열한 행 rowKey 값 배열입니다. 배열에 없는 행은 이동 버튼이 없습니다. reorderable에 필요합니다.
- `onOrderChange` · `((order: (string | number)[]) => void) | undefined` — 행을 옮긴 뒤의 새 순서를 알립니다.
- `onReorder` · `((move: { value: string | number; from: number; to: number; order: (string | number)[]; }) => void) | undefined` — 같은 이동을 자세히 알립니다.
- `reorderDisabled` · `boolean | undefined` · 기본값 `false` — 이동 버튼을 모두 끕니다. 열 정렬·묶음 중에는 이 값과 관계없이 꺼집니다.
- `reorderDisabledText` · `string | undefined` — 이동을 끈 이유입니다. 표 아래에 보이고 이동 버튼의 설명으로 읽습니다. 생략하면 정렬·묶음 중에는 기본 문구(정렬하거나 묶은 동안에는 순서를 바꿀 수 없습니다.)를 씁니다.
- `data` · `Row[] | undefined` · 기본값 `[]` — 표시할 행 객체 배열입니다. 검색 결과 필터링과 서버 페이지 데이터 교체는 소비자가 합니다.
- `rowKey` · `string | undefined` · 기본값 `"id"` — 행 선택·확장에 사용할 안정된 식별 필드입니다.
- `skeletonRows` · `number | undefined` · 기본값 `8` — 표 로딩 스켈레톤의 행 수입니다.
- `skeleton` · `boolean | undefined` · 기본값 `true` — 최초 로딩을 스켈레톤으로 표시합니다. false이면 DataState의 스피너와 loadingText를 표시합니다.
- `loadingText` · `string | undefined` — 최초 로딩 중 표시할 안내 문구입니다.
- `loadingDelay` · `number | undefined` · 기본값 `0` — 최초 로딩이 이 시간(ms)보다 길어질 때만 로딩 표시를 보여 줍니다. 그전에는 같은 공간을 비워 두어 빠른 응답에서 깜빡임과 레이아웃 이동이 없습니다. 기본값 0은 바로 표시합니다.
- `emptyText` · `string | undefined` — 데이터나 검색 결과가 없을 때 표시할 문구입니다.
- `searchEmptyText` · `string` · 기본값 `‘검색어’에 맞는 결과가 없습니다` — 검색어가 있는데 행이 없을 때 emptyText 대신 보일 문구입니다. searchMode와 관계없이 검색칸에 글자가 있으면 씁니다. emptyContent·empty 슬롯을 주면 그것이 먼저입니다.
- `sortable` · `boolean | undefined` · 기본값 `true` — 정렬 기능을 활성화합니다.
- `sort` · `TableSort | null` · 기본값 `undefined` — 표시할 정렬 키와 방향을 외부에서 제어합니다.
- `sortMode` · `"client" | "server" | undefined` · 기본값 `"client"` — 정렬을 수행할 위치를 선택합니다.
- `hoverable` · `boolean | undefined` · 기본값 `true` — 표 행에 포인터를 올렸을 때 강조합니다.
- `searchable` · `boolean | undefined` · 기본값 `false` — 검색어 입력과 통지를 제공합니다.
- `searchPlaceholder` · `string | undefined` — 옵션·표 검색 입력에 표시할 안내 문구입니다.
- `searchMode` · `"client" | "server" | undefined` · 기본값 `"server"` — 검색어로 행을 거르는 위치를 고릅니다.
- `searchKeys` · `string[]` · 기본값 `모든 열 key` — searchMode=client에서 검색할 행 필드(점 경로) 목록입니다. 화면에 없는 필드도 넣을 수 있습니다. 문자열·숫자·불리언 값만 비교합니다.
- `stickyHeader` · `boolean | undefined` · 기본값 `false` — 머리 행을 고정합니다.
- `stickyOffset` · `number` · 기본값 `0` — maxHeight 없이 페이지 스크롤에 고정할 때 화면 위에서 띄울 거리(px)입니다. 웹 전용이며 Native는 표 안 스크롤에서만 고정하므로 쓰지 않습니다.
- `maxHeight` · `Property.MaxHeight<string | number> | undefined` — 콘텐츠 영역의 최대 높이입니다. 넘는 콘텐츠는 내부에서 스크롤합니다.
- `pagination` · `TablePagination | null | undefined` — 페이지 표시와 이동 통지를 연결합니다.
- `compact` · `boolean | undefined` · 기본값 `false` — 간격과 표시 밀도를 줄입니다.
- `striped` · `boolean | undefined` · 기본값 `false` — 표 행에 교차 배경을 표시합니다.
- `edgeInset` · `"default" | "none" | undefined` · 기본값 `"default"` — none이면 격자 표에서 첫 열의 시작 쪽 여백과 끝 열의 끝 쪽 여백을 없애, 표의 글자와 구분선이 주변 글과 같은 선에 놓입니다. 머리글·본문·묶음 제목·펼친 내용·요약·빈 상태에 모두 적용하고, 열 사이 여백과 카드·목록 배치는 그대로입니다. 줄무늬·선택·hover처럼 줄에 배경이 깔리는 표에서는 배경이 글자에 붙으므로 배경 없는 표에 씁니다.
- `layout` · `"auto" | "fixed" | undefined` · 기본값 `"auto"` — fixed면 열마다 지정한 width를 그대로 지키고(table-layout: fixed) 내용이 길어도 열을 넓히지 않습니다. 같은 width를 준 표 두 개의 열이 정확히 맞아야 할 때 씁니다. width가 없는 열은 남은 폭을 나눠 갖고, 넘치는 글자는 줄바꿈합니다. 카드·목록 배치에는 영향이 없습니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨과 별도로 접근성 이름을 제공합니다.
- `responsive` · `"list" | "none" | "compact" | "card" | null | undefined` · 기본값 `null` — 좁은 화면에서 card·list·compact 또는 전환 없음을 선택합니다.
- `mobileColumns` · `string[]` · 기본값 `[]` — responsive="compact"일 때 좁은 화면에 남길 열 key 목록입니다. card·list 형태에서는 쓰지 않습니다.
- `cardTitle` · `string | null | undefined` — 모바일 카드 제목으로 사용할 열 키입니다.
- `cardSubtitle` · `string | null | undefined` — 모바일 카드 부제목으로 사용할 열 키입니다.
- `cardSections` · `TableCardSection[] | undefined` · 기본값 `[]` — 모바일 카드에서 열을 묶을 섹션·배치 규칙입니다.
- `cardLayout` · `"stacked" | "rows" | "tiles" | undefined` · 기본값 `"stacked"` — 좁은 화면 카드의 모양을 고릅니다.
- `cardHighlight` · `string | null | undefined` — 카드에서 크게 보여 줄 열 key입니다.
- `expandable` · `boolean | undefined` · 기본값 `false` — 행의 상세 내용을 펼치는 제어기를 제공합니다.
- `expandedRows` · `(string | number)[] | undefined` — 펼친 행의 키 배열입니다.
- `expandSingle` · `boolean | undefined` · 기본값 `false` — 한 번에 하나의 행만 펼치도록 제한합니다.
- `rowClass` · `string | ((row: Row, index: number) => string) | undefined` — 행에 추가할 웹 클래스 또는 행별 클래스 계산 함수입니다.
- `selectable` · `boolean | undefined` · 기본값 `false` — 표 행 선택 제어기를 제공합니다.
- `selectionSearch` · `"inline"` · 기본값 `undefined` — 선택 줄에서 검색어를 바꾸며 여러 결과의 행을 모읍니다.
- `groupSelection` · `"button"` · 기본값 `undefined` — 묶음마다 모두 선택·선택 해제 버튼을 표시합니다.
- `selected` · `Row[] | undefined` · 기본값 `undefined` — 현재 선택된 행 객체 배열입니다.
- `rowSelectable` · `(row: Row) => boolean` · 기본값 `undefined` — 행마다 선택할 수 있는지 정합니다.
- `groupBy` · `string | undefined` — 행을 묶을 필드(점 경로)입니다.
- `expandedGroups` · `unknown[] | undefined` · 기본값 `undefined` — 펼친 그룹의 원래 값 배열입니다. 행 상세 확장용 expandedRows와 구분합니다.
- `renderGroupLabel` · `((value: unknown, rows: Row[]) => ReactNode) | undefined` — 묶음 머리의 이름을 반환합니다.
- `summary` · `Partial<Record<string, TableSummaryKind | ((rows: Row[], column: TableColumn<Row>) => ReactNode)>> | undefined` — 열 key별 소계·합계 방식입니다.
- `summaryFormat` · `((value: number | null, column: TableColumn<Row>, kind: TableSummaryKind) => ReactNode) | undefined` — 계산한 소계·합계 값을 표시합니다.
- `toolbar` · `ReactNode` — 표 상단에 배치할 도구 영역입니다.
- `emptyContent` · `ReactNode` — 기본 빈 상태 대신 표시할 콘텐츠입니다.
- `renderCell` · `((value: unknown, column: TableColumn<Row>, row: Row, index: number) => ReactNode) | undefined` — 표의 셀 표시를 교체합니다.
- `formatValue` · `((value: unknown, column: TableColumn<Row>, row: Row) => ReactNode) | undefined` — 기본 셀 표시를 포맷합니다.
- `renderExpand` · `((row: Row, index: number) => ReactNode) | undefined` — 펼친 행의 상세 내용을 반환합니다.
- `renderSelectionToolbar` · `((selected: Row[]) => ReactNode) | undefined` — 선택 행에 대한 도구 영역을 반환합니다.
- `onSortChange` · `((value: { key: string; order: "asc" | "desc"; }) => void) | undefined` — 정렬 상태가 변경됐음을 통지합니다.
- `onSelectionChange` · `((selected: Row[]) => void) | undefined` — 다음 선택 행 객체 배열을 전달합니다.
- `onExpandedRowsChange` · `((keys: (string | number)[]) => void) | undefined` — 다음 확장 행 키 배열을 전달합니다.
- `onExpandedGroupsChange` · `((values: unknown[]) => void) | undefined` — 다음에 펼칠 그룹의 원래 값 배열을 전달합니다.
- `onPageChange` · `((page: number) => void) | undefined` — 이동할 페이지 번호를 전달합니다.
- `onRowClick` · `((row: Row, index: number) => void) | undefined` — 실행한 행과 표시 인덱스를 전달합니다.
- `onSearch` · `((query: string) => void) | undefined` — 검색어를 통지합니다.
- `onRetry` · `(() => void) | undefined` — 데이터 재조회를 요청합니다.
- `queryKey` · `string | number | null | undefined` — 현재 요청 조건을 식별합니다.
- `resultKey` · `string | number | null | undefined` — 현재 전달한 데이터가 속한 조건 키입니다.
- `loading` · `boolean | undefined` — 진행 중인 작업을 표시합니다. 실제 작업의 시작·완료는 소비자가 관리합니다.
- `error` · `string | null | undefined` — 표시할 오류 메시지입니다. 요청 수행과 오류 해제는 소비자가 담당합니다.
- `hasLoadedOnce` · `boolean | undefined` — 성공한 결과가 이미 있음을 전달합니다.

## 상태 소유

- data·페이지 데이터: 소비자가 소유합니다. selected는 행 객체 배열이며 rowKey로 선택을 비교합니다. selected를 생략하면 선택을 내부에서 관리하고 변경만 통지합니다.
- 정렬: sort를 생략하면 내부 상태, 객체 또는 null을 전달하면 소비자 제어 상태입니다. sortMode=client는 받은 data를 정렬하고 server는 소비자가 전달한 순서를 유지합니다. 검색어는 내부 상태입니다. searchMode=server(기본)이면 검색 결과는 소비자가 제공하고, client이면 표가 data를 직접 거릅니다.
- 행 확장: expandedRows를 제공하면 소비자가 제어하고, 생략하면 내부에서 관리합니다. 선택 배열과 달리 행의 키 배열을 사용합니다.
- 그룹 확장: expandedGroups는 groupBy 필드의 원래 값 배열입니다. 행 상세용 expandedRows와 독립적이며 표·카드·list에서 같은 상태를 사용합니다.

## 관련 타입

### TableSort

세 플랫폼이 공유하는 정렬 상태입니다.

- `key` · `string` — 열 key. 빈 문자열은 정렬 없음
- `order` · `"asc" | "desc"` — 오름차순 또는 내림차순

### TableColumn<Row>

열의 값과 표시·모바일 배치를 구성합니다.

- `key / label` · `string` — 행 값 경로와 헤더 라벨
- `sortable` · `boolean` — 표 sortable과 함께 허용해야 정렬 가능
- `type` · `"number" | "date" | "datetime" | "text"` — number는 align이 없으면 머리와 셀을 오른쪽에 맞추고(넓은 표), 숫자 칸 스타일을 쓰며, format·render가 없으면 KjunProvider 언어로 자릿수를 묶어 표시합니다. 날짜 형식은 칸 스타일에만 씁니다
- `compare` · `(a, b) → number` — 이 열의 오름차순 비교. 생략하면 날짜는 시간, 숫자는 크기, 글자는 언어 순서로 비교합니다. 빈 값은 방향과 관계없이 맨 끝입니다
- `pill / badge` · `boolean` — pill은 값의 부호로 상승·하락 색 알약을 그립니다. badge는 좁은 화면 카드·list에서 제목 줄 끝 배지 자리에 둡니다
- `className / headerClass` · `string` — 웹 본문 셀과 머리 칸에 더할 클래스
- `width / align` · `number | string / left | center | right` — 열 너비와 기본 셀 정렬. 비율("30%")은 표 전체 폭에 대한 몫입니다. Native는 숫자·px·비율을 받고, 그 밖의 단위는 기본 폭으로 표시합니다
- `render` · `(value, row, index) → ReactNode` — React·Native의 해당 열 셀 표시
- `sticky` · `boolean` — 넓은 표를 가로로 밀어도 이 열을 앞에 고정합니다. 표가 자리보다 넓을 때만 밀리므로, 열 너비를 지켜 넘치게 하려면 layout="fixed"를 함께 쓰세요(auto는 자리에 맞춰 열을 줄입니다). 맨 앞부터 이어진 sticky 열만 고정하고(중간 열은 무시), 선택 체크박스 열도 함께 고정합니다. 행이 밑으로 지나가면 마지막 고정 열 끝에 border 색 경계가 생기고, 묶음 이름도 앞에 남습니다. 열 묶음(columnGroups)의 이름 칸은 고정하지 않습니다. 페이지 스크롤에 붙인 stickyHeader(maxHeight 없음)는 가로 스크롤이 없어 쓰이지 않습니다. 카드·list에는 쓰지 않습니다
- `format` · `(value, row) → ReactNode` — React·Vue·Native의 열별 기본 포맷. 함수만 받으며, 문자열 등 함수가 아닌 값은 무시하고 경고합니다
- `hideInCard / inlineInCard / fullWidthInCard` · `boolean` — 모바일 카드의 열 배치. key가 "actions"인 열은 카드 필드에서 빠져 맨 아래 줄(inlineInCard면 제목 줄)에 놓이고, list 값 자리에도 쓰지 않습니다
- `hideEmptyInCard / secondary` · `boolean` — 빈 값 숨김과 보조 값 표시
- `onCellPress` · `(row, index) → void` — 셀을 버튼으로 만들어 이 동작을 실행합니다. 행 클릭·키보드는 실행하지 않습니다. onRowClick이 있으면 좁은 화면의 카드·list 제목은 행을 여는 버튼이므로 셀 버튼으로 만들지 않습니다
- `cellLabel` · `(row, index) → string` — 셀 버튼의 접근성 이름. 내용만으로 동작이 드러나지 않을 때(예: 목표가 82,000원, 근거 보기)
- `cellProps` · `(row, index) → Record<string, unknown>` — 웹 표 셀(td)에 더할 속성(data-*·aria-*·title·class·style). class·style은 KJUN 것과 합칩니다. 여기의 onClick은 행 클릭으로도 전달되므로 셀만의 동작은 onCellPress를 쓰세요. Native는 무시합니다
