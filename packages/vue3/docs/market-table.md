# KjunMarketTable

정렬·컬렉션 액션과 프로젝트의 금융 포맷터를 연결하는 표입니다.

- 분류: Finance (금융 데이터 표현)
- 문서: https://ui.kjun.dev/components/market-table?platform=vue3
- 다른 이름: 시세 표, 자산 표
- 쓰임: 반응형 데이터 화면, 자산 목록

## 동작과 책임

rows·columns로 시장 표를 구성하고 정렬·관심·즐겨찾기 요청을 처리합니다. sortKey·sortOrder는 표시 상태이며 실제 데이터 정렬은 소비자가 수행합니다.

## 상태·크기

조회 중·빈 데이터·정렬 방향과 행별 관심·즐겨찾기 상태를 표시합니다. 일반 Table의 selected 행 배열 API는 없습니다.

## 플랫폼 차이

Vue의 cell 슬롯과 toggle-interest·toggle-favorite·sort 이벤트는 React·Native의 renderCell·onToggleInterest·onToggleFavorite·onSort에 대응합니다. Native의 셀 스타일은 Native 요소를 사용합니다.

## 기본 사용법

```vue
<template>
  <div>
    <KjunMarketTable
      :rows="rows"
      :columns="columns"
      :primary-label="primaryLabel"
      :sub-meta="subMeta"
      :total-count="rows.length"
      :has-loaded-once="true"
      :loading="false"
      :error="null"
      :price-formatter="formatPrice"
      :format-metric="formatMetric"
      :show-actions="true"
      @row-click="selectRow"
      @toggle-favorite="favorite"
      @toggle-interest="interest"
      @sort="sort" />
    <output>
      {{ state.result }}
    </output>
  </div>
</template>

<script setup>
import { reactive } from "vue";
import { KjunMarketTable } from "@kjun-ui/vue3";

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

const columns = [
  {
    "key": "name",
    "label": "이름",
    "sortable": true,
    "type": "text"
  },
  {
    "key": "price",
    "label": "가격",
    "type": "price",
    "align": "right",
    "sortable": true,
    "flash": true
  },
  {
    "key": "change",
    "label": "변동",
    "type": "percent",
    "align": "right",
    "sortable": true
  }
];

const primaryLabel = row => row.name;

const subMeta = row => row.symbol;

function formatPrice(value) {
  return value == null || !Number.isFinite(Number(value)) ? "—" : new Intl.NumberFormat("ko-KR").format(Number(value)) + "원";
}

function formatMetric(value, format) {
  if (value == null || value === "") return "—";
  if (format !== "price" && format !== "percent") return String(value);
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  if (format === "price") return new Intl.NumberFormat("ko-KR").format(number) + "원";
  return (number > 0 ? "+" : "") + number.toFixed(2) + "%";
}

const state = reactive({
  "result": ""
});

function selectRow(row) {
  state.result = row.name;
}

function favorite(row) {
  state.result = "즐겨찾기 " + row.name;
}

function interest(row) {
  state.result = "관심 " + row.name;
}

function sort(key) {
  state.result = (columns.find(column => column.key === key)?.label || "선택한 항목") + " 기준으로 정렬했습니다.";
}
</script>
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다. 이 예제는 금융 색상 역할 연결(README.md)도 필요합니다.

## Props

- `rows` · `object[]` · 기본값 `[]` — 현재 표시할 시장 행 객체 배열입니다.
- `rowKey` · `string` · 기본값 `"id"` — 행을 안정적으로 식별할 필드 경로입니다.
- `queryKey` · `string | number | null` — 현재 조회 조건을 식별하는 키입니다. 요청 시작 전에 새 조건의 키를 전달합니다.
- `resultKey` · `string | number | null` — 현재 전달한 데이터가 속한 조회 조건 키입니다. queryKey와 구분합니다.
- `loading` · `boolean` · 기본값 `false` — 진행 중인 작업을 표시합니다. 실제 작업의 시작·완료는 소비자가 관리합니다.
- `error` · `string | null` · 기본값 `null` — 표시할 오류 메시지입니다. 요청 수행과 오류 해제는 소비자가 담당합니다.
- `hasLoadedOnce` · `boolean` — 성공한 조회 결과가 있는지 전달합니다. 조건 키를 사용하지 않는 화면의 갱신 표시에도 사용합니다.
- `interestKeys` · `ReadonlySet<unknown>` — 관심 항목으로 표시할 행 식별자 집합입니다.
- `favoriteKeys` · `ReadonlySet<unknown>` — 즐겨찾기로 표시할 행 식별자 집합입니다.
- `pagination` · `MarketPagination | null` — 시장 목록의 페이지 설정 { page, size, total }입니다.
- `primaryLabel` · `((row: any) => string)` — 행의 주된 이름을 읽는 함수입니다.
- `subMeta` · `((row: any) => string)` — 행의 보조 설명을 읽는 함수입니다.
- `emptyMessage` · `string` — 빈 목록의 주된 안내 문구입니다.
- `emptySubMessage` · `string` · 기본값 `""` — 빈 목록의 추가 안내 문구입니다.
- `skeleton` · `boolean` · 기본값 `true` — 최초 로딩을 스켈레톤으로 표시합니다. false이면 DataState의 스피너와 loadingText를 표시합니다.
- `loadingText` · `string` — 최초 로딩 중 표시할 안내 문구입니다.
- `loadingDelay` · `number` · 기본값 `0` — 최초 로딩이 이 시간(ms)보다 길어질 때만 로딩 표시를 보여 줍니다. 그전에는 같은 공간을 비워 두어 빠른 응답에서 깜빡임과 레이아웃 이동이 없습니다. 기본값 0은 바로 표시합니다.
- `showFooter` · `boolean` · 기본값 `true` — 기본 푸터 영역을 표시합니다.
- `calculatedAt` · `string | null` — 목록 계산·갱신 시점을 푸터에 표시합니다.
- `footerNote` · `string` — 목록 푸터의 추가 안내 문구입니다.
- `totalCount` · `number` · 기본값 `pagination.total ?? 행 수` — 푸터에 보이는 전체 개수입니다. 주지 않으면 pagination.total을, 그것도 없으면 표시한 행 수를 셉니다.
- `unitLabel` · `string` — 전체 개수 뒤에 표시할 단위 문구입니다.
- `formatDate` · `((value: string) => string)` — 시각 값을 표시 문자열로 변환하는 함수입니다.
- `onRowClick` · `((row: any) => void)` — 행을 눌렀을 때 호출합니다. 지정하면 웹 행이 Tab으로 포커스를 받고 Enter·Space로 열리며 손가락 커서와 hover 배경이 생깁니다. Native에서 관심·즐겨찾기 열이 있으면 이름 칸이 행을 여는 버튼이 되고, 없으면 행 전체가 버튼입니다.
- `onRetry` · `(() => void)` — 조회 재시도를 요청합니다. 실제 요청과 loading·error 갱신은 소비자가 수행합니다.
- `columns` · `MarketColumn[]` · 필수 — 표시할 열입니다. 가격 열(type: "price")의 flash에 true·"text"·"background"를 주면 값이 바뀔 때 PriceCell flash처럼 깜빡입니다. 예전 값 "price"는 true로 읽고 "change"는 효과가 없습니다. 열에 render(row, column)를 주면 그 열의 칸만 직접 그리고 다른 열은 기본 렌더러를 그대로 씁니다. 모든 열을 그리는 renderCell(Vue는 cell-<key>·cell 슬롯)이 render보다 우선합니다.
- `cellLoading` · `((row: any, column: MarketColumn) => boolean)` · 기본값 `"callback"` — 행과 열을 받아 해당 셀의 로딩 여부를 판단합니다.
- `showActions` · `boolean` · 기본값 `true` — 시장 표에 관심·즐겨찾기 행동 영역을 표시합니다.
- `togglingInterest` · `undefined` — 관심 상태 변경 중인 행 식별자입니다.
- `togglingFavorite` · `undefined` — 즐겨찾기 변경 중인 행 식별자입니다.
- `sortKey` · `string | null` — 현재 정렬 열·지표를 표시하는 키입니다. 실제 정렬 데이터는 소비자가 제공합니다.
- `sortOrder` · `"asc" | "desc"` · 기본값 `"desc"` — 현재 정렬 방향입니다.
- `priceFormatter` · `((value: number) => string)` — 가격을 표시 문자열로 변환하는 함수입니다.
- `currency` · `string` · 기본값 `"krw"` — 숫자 포맷터에 전달할 통화 식별자입니다.
- `embedded` · `boolean` · 기본값 `false` — 외부 컨테이너 안에 놓을 때 표 외곽 표현을 조정합니다.
- `stickyIdentity` · `boolean` · 기본값 `true` — 첫 데이터 열이 이름(name·symbol·stock_name)일 때 가로로 스크롤해도 관심·즐겨찾기 열과 이름 열을 왼쪽에 고정합니다. 스크롤한 동안에만 이름 열 끝에 8px 그림자가 생기며 1px 선은 그리지 않습니다. 이름 열이 첫 열이 아니면 고정하지 않습니다.
- `divider` · `boolean` · 기본값 `true` — 행 사이 구분선입니다. KjunTable처럼 행은 옅은 divider 색, 머리글 아래는 border 색으로 긋습니다. false면 행 사이 선을 없애고 머리글 선만 남기며 행 높이는 그대로입니다.
- `activeKey` · `undefined` — 앱이 열어 둔 행의 rowKey 값입니다(표 옆 상세 화면 등). 그 행을 선택 배경(selectedBg)으로 채우고 웹은 aria-current="true", 기기는 선택 상태로 알립니다.
- `formatMetric` · `MarketFormatter` — 지표 값·형식·행 맥락을 받아 표시 문자열을 반환합니다.

## Events

- `sort` — sort 이벤트를 통지합니다.
- `toggle-interest` — toggle-interest 이벤트를 통지합니다.
- `toggle-favorite` — toggle-favorite 이벤트를 통지합니다.
- `page-change` — page-change 이벤트를 통지합니다.

## Slots

- `identity` · `{ row, content }` — identity 영역의 기본 내용을 교체합니다.
- `namePrefix` · `{ row }` — namePrefix 영역의 기본 내용을 교체합니다.
- `nameSuffix` · `{ row }` — nameSuffix 영역의 기본 내용을 교체합니다.
- `subMeta` · `{ row }` — subMeta 영역의 기본 내용을 교체합니다.
- `cell` · `{ row, column }` — cell 영역의 기본 내용을 교체합니다.
- `status` · `{ row }` — status 영역의 기본 내용을 교체합니다.
- `cell-<key>` · `{ row, column }` — cell-<key> 영역의 기본 내용을 교체합니다.
