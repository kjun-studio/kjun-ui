# KjunMarketListPanel

조회 조건과 시장 목록 사이의 간격·구분선을 구성합니다.

- 분류: Finance (금융 데이터 표현)
- 문서: https://ui.kjun.dev/components/market-list-panel?platform=vue3
- 다른 이름: 시세 목록 패널
- 쓰임: 자산 목록

## 동작과 책임

조회 조건 영역과 시장 목록의 간격·구분선을 배치합니다. 값·조회·선택·오류 상태는 자식 컴포넌트와 소비자가 관리합니다.

## 상태·크기

조건 영역과 목록 영역의 간격을 구성하는 레이아웃입니다. 자체 조회·선택·오류 상태는 가지지 않습니다.

## 플랫폼 차이

Vue controls·default 슬롯과 React·Native controls·children으로 두 영역을 구성합니다.

## 기본 사용법

```vue
<template>
  <div>
    <KjunMarketListPanel>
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
      <template #controls>
        <KjunFilterGroup v-model="state.filter" :options="options" />
      </template>
    </KjunMarketListPanel>
    <output>
      {{ state.result }}
    </output>
  </div>
</template>

<script setup>
import { reactive } from "vue";
import { KjunMarketSimpleList, KjunFilterGroup, KjunMarketListPanel } from "@kjun-ui/vue3";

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

const options = [
  {
    "value": "a",
    "label": "사과"
  },
  {
    "value": "b",
    "label": "배",
    "disabled": true
  },
  {
    "value": "c",
    "label": "체리"
  }
];

const state = reactive({
  "result": "",
  "filter": "a"
});

function selectRow(row) {
  state.result = row.name;
}
</script>
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다. 이 예제는 금융 색상 역할 연결(README.md)도 필요합니다.

## Slots

- `default` · `제공 데이터 없음` — default 영역의 기본 내용을 교체합니다.
- `controls` · `제공 데이터 없음` — controls 영역의 기본 내용을 교체합니다.
