# KjunSearchInput

검색 지연, 요청 취소, 늦은 응답 무시와 결과 선택을 담당합니다.

- 분류: Inputs (입력과 선택)
- 문서: https://ui.kjun.dev/components/search-input?platform=vue3
- 다른 이름: 검색, 검색창, 원격 검색
- 쓰임: 검색 필터

## 동작과 책임

일반 입력 통지와 원격 결과 요청을 구분합니다. loadOptions는 query와 AbortSignal을 받아 배열을 반환하며 실제 서버 호출·응답 변환은 소비자가 구현합니다.

## 상태·크기

검색 지연·요청 중·성공·빈 결과·실패를 구분합니다. 새 검색·닫힘·해제 시 이전 요청을 취소하고 늦게 도착한 응답은 무시합니다.

## 플랫폼 차이

자동 완성 지연은 세 플랫폼 모두 300ms이며 debounce는 일반 입력 모드의 통지 지연입니다. Vue option 슬롯은 React·Native renderOption에 대응합니다.

## 기본 사용법

```vue
<template>
  <div>
    <div :style="{ width: '360px', maxWidth: '100%' }">
      <KjunFormGroup label="자산 검색" hint="이름이나 종목 코드를 입력하세요.">
        <KjunSearchInput
          v-model="state.search"
          aria-label="자산 검색"
          placeholder="한국어 또는 AAA 검색"
          :load-options="loadOptions"
          :clearable="true"
          :search-icon="true"
          size="md"
          :highlight-match="true"
          :error="false"
          :min-chars="1"
          :disabled="false"
          label-field="name"
          @select="selectAsset"
          @search-error="searchError">
          
          <template #option="{ option, highlight }">
            <KjunInline justify="between" :wrap="false" gap="sm" style="flex: 1; min-width: 0">
              <KjunText variant="inherit" :max-lines="1"><component :is="() => highlight(option.name)" /></KjunText>
              <KjunText variant="inherit" tone="tertiary" numeric><component :is="() => highlight(option.symbol)" /></KjunText>
            </KjunInline>
          </template>
        </KjunSearchInput>
      </KjunFormGroup>
    </div>
    <output>
      {{ state.result }}
    </output>
  </div>
</template>

<script setup>
import { reactive } from "vue";
import { KjunInline, KjunText, KjunSearchInput, KjunFormGroup } from "@kjun-ui/vue3";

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

const response = "정상";

async function loadOptions(query, { signal }) {
  await new Promise((resolve, reject) => {
    const finish = () => {
      signal.removeEventListener("abort", abort);
      resolve();
    };
    const timer = setTimeout(finish, response === "느린 응답" ? 1500 : 150);
    const abort = () => {
      clearTimeout(timer);
      reject(new DOMException("취소", "AbortError"));
    };
    if (signal.aborted) abort();
    else signal.addEventListener("abort", abort, { once: true });
  });
  if (response === "요청 실패") throw Error("검색 요청에 실패했습니다");
  if (response === "빈 결과") return [];
  return rows
    .filter(row => row.name.includes(query) || row.symbol.includes(query.toUpperCase()))
    .map(row => response === "긴 결과"
      ? { ...row, name: row.name + " · 긴 한국어 이름과 추가 설명을 함께 표시합니다" }
      : row);
}

const state = reactive({
  "search": "",
  "result": ""
});

function selectAsset(row) {
  state.result = row.name;
}

function searchError() {
  state.result = "검색 오류";
}
</script>
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `modelValue` · `string` · 기본값 `""` — 외부에서 보유한 검색 문자열입니다.
- `placeholder` · `string` — 값이 없을 때 표시할 입력·선택 안내입니다.
- `ariaLabel` · `string` — 시각적 라벨과 별도로 접근성 이름을 제공합니다.
- `disabled` · `boolean` · 기본값 `false` — 사용자 입력·선택·실행을 막는 비활성 상태입니다.
- `error` · `boolean` · 기본값 `false` — 필드를 오류 상태로 표시합니다. 오류 설명과 검증 결과는 소비자가 별도로 제공합니다.
- `clearable` · `boolean` · 기본값 `true` — 현재 값을 지우는 동작을 제공합니다.
- `searchIcon` · `boolean` · 기본값 `true` — 입력 앞의 검색 아이콘 표시 여부입니다.
- `debounce` · `number` · 기본값 `0` — 일반 입력 모드의 값 변경 통지 지연 시간(ms)입니다.
- `size` · `"sm" | "md" | "lg"` · 기본값 `"md"` — 이 컴포넌트의 크기 규격을 선택합니다.
- `loading` · `boolean` · 기본값 `false` — 일반 입력 모드에서 결과를 표·목록처럼 다른 곳에 보여줄 때 조회 중임을 표시합니다. 검색 아이콘 자리에 같은 크기의 스피너를 그려 글자 시작 위치가 움직이지 않고, 입력에 aria-busy를 둡니다. 자동 완성 모드는 패널 안에서 따로 표시합니다.
- `loadOptions` · `((query: string, context: { signal: AbortSignal; }) => Promise<SelectOption[]>)` — 자동 완성 옵션을 비동기로 가져옵니다.
- `itemKey` · `string` · 기본값 `"id"` — 검색 결과의 반복 렌더링 key 필드입니다.
- `labelField` · `string` · 기본값 `"name"` — 검색 결과에서 라벨을 읽을 필드입니다.
- `minChars` · `number` · 기본값 `2` — 자동 완성 요청을 시작할 최소 길이입니다.
- `emptyText` · `string` — 데이터나 검색 결과가 없을 때 표시할 문구입니다.
- `errorText` · `string` — 검색 요청이 실패했을 때 빈 결과 문구 대신 표시할 오류 문구입니다.
- `highlightMatch` · `boolean` · 기본값 `false` — 검색 결과 라벨에서 검색어와 일치하는 부분을 굵게 표시합니다.

## Events

- `update:modelValue` — 현재 입력 문자열을 통지합니다.
- `select` — 선택한 결과 객체를 전달합니다.
- `enter` — 입력의 Enter 행동을 통지합니다.
- `clear` — 검색어 지우기를 통지합니다.
- `search-error` — 현재 요청의 실패를 전달합니다.

## Slots

- `option` · `{ option, highlight }` — 검색 결과의 표시 내용을 교체합니다.

## 상태 소유

- value: 소비자가 보유한 문자열입니다. 입력·선택 통지로 받은 문자열을 반영합니다.
- 검색어 초안·팝업·요청 중 상태·결과 목록: 컴포넌트 내부에서 관리합니다. 직접 제어하는 open prop은 없습니다.
- 인증·URL·응답 변환·실제 데이터 요청: loadOptions를 제공하는 소비자의 책임입니다. 취소 signal을 요청에 연결하세요.

## 관련 타입

### 검색 결과 T

소비자가 변환해 반환하는 검색 결과 객체입니다.

- `name / labelField` · `string` — 선택 후 입력값으로 사용할 라벨
- `itemKey 필드` · `string | number` — 모든 플랫폼의 목록 반복 렌더링에 사용할 안정된 키
