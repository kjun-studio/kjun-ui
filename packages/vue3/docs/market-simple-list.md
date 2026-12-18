# KjunMarketSimpleList

자산명·가격·증감과 데이터의 최신 여부를 표시합니다.

- 분류: Finance (금융 데이터 표현)
- 문서: https://ui.kjun.dev/components/market-simple-list?platform=vue3
- 다른 이름: 간단 시세 목록
- 쓰임: 자산 목록

## 동작과 책임

rows의 이름·가격·등락을 함수로 읽어 표시합니다. 페이지 데이터 교체와 재시도는 소비자가 수행하며 선택 행 상태를 저장하는 목록은 아닙니다.

## 상태·크기

조회 중·빈 목록·가격·등락·최신 여부를 표시합니다. priceValue·changeValue와 priceFormatter를 소비자 데이터 모델에 연결합니다.

## 플랫폼 차이

Vue pricePrefix·식별 영역 슬롯과 page-change 이벤트에 대응해 React·Native는 렌더 함수와 onPageChange를 제공합니다. 통화·날짜 포맷은 소비자가 정합니다.

## 기본 사용법

```vue
<template>
  <div>
    <KjunMarketSimpleList
      :rows="rows"
      :primary-label="primaryLabel"
      :sub-meta="subMeta"
      :total-count="rows.length"
      :has-loaded-once="true"
      :loading="false"
      :error="null"
      :price-formatter="formatPrice"
      @row-click="selectRow"
      :price-value="priceValue"
      :change-value="changeValue" />
    <output>
      {{ state.result }}
    </output>
  </div>
</template>

<script setup>
import { reactive } from "vue";
import { KjunMarketSimpleList } from "@kjun-ui/vue3";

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

const primaryLabel = row => row.name;

const subMeta = row => row.symbol;

function formatPrice(value) {
  return value == null || !Number.isFinite(Number(value)) ? "—" : new Intl.NumberFormat("ko-KR").format(Number(value)) + "원";
}

const priceValue = row => row.price;

const changeValue = row => row.change;

const state = reactive({
  "result": ""
});

function selectRow(row) {
  state.result = row.name;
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
- `onRowClick` · `((row: any) => void)` — 실행한 행을 전달합니다. 인자 타입에 따라 행 인덱스가 함께 전달됩니다.
- `onRetry` · `(() => void)` — 조회 재시도를 요청합니다. 실제 요청과 loading·error 갱신은 소비자가 수행합니다.
- `activeKey` · `undefined` — 앱이 열어 둔 행의 rowKey 값입니다(목록 옆 상세·차트 등). MarketTable처럼 그 행을 선택 배경(selectedBg)으로 채우고 hover 중에도 유지하며, 웹은 aria-current="true", 기기는 선택 상태로 알립니다.
- `priceValue` · `(row: any) => number | null` · 필수 — 행에서 가격 값을 읽는 함수입니다.
- `changeValue` · `(row: any) => number | null` · 필수 — 행에서 등락 값을 읽는 함수입니다.
- `changeLoading` · `((row: any) => boolean)` · 기본값 `"callback"` — 행의 등락 값이 조회 중인지 판단하는 함수입니다.
- `priceFormatter` · `(value: number) => string` · 필수 — 가격을 표시 문자열로 변환하는 함수입니다.

## Events

- `page-change` — page-change 이벤트를 통지합니다.

## Slots

- `identity` · `{ row, content }` — identity 영역의 기본 내용을 교체합니다.
- `namePrefix` · `{ row }` — namePrefix 영역의 기본 내용을 교체합니다.
- `nameSuffix` · `{ row }` — nameSuffix 영역의 기본 내용을 교체합니다.
- `subMeta` · `{ row }` — subMeta 영역의 기본 내용을 교체합니다.
- `pricePrefix` · `{ row }` — pricePrefix 영역의 기본 내용을 교체합니다.
- `status` · `{ row }` — status 영역의 기본 내용을 교체합니다.
