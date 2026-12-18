# KjunErrorBoundary

하위 렌더링 오류를 대체 콘텐츠로 표현하고 오류 보고를 프로젝트에 전달합니다.

- 분류: Feedback (상태와 안내)
- 문서: https://ui.kjun.dev/components/error-boundary?platform=vue3
- 다른 이름: 오류 경계, 렌더 오류
- 쓰임: 조회 실패

## 동작과 책임

하위 렌더 오류를 포착해 대체 화면을 표시합니다. 이벤트 처리기나 비동기 요청의 실패는 세 플랫폼 모두 포착하지 않으므로 해당 업무 코드에서 처리해야 합니다. resetKeys의 값이 바뀌면(예: 경로 이동) 실패한 경계를 다시 시도와 같이 초기화합니다.

## 상태·크기

하위 렌더 오류를 대체 화면으로 표시합니다. 기본 대체 화면은 Empty와 같은 구성(오류 아이콘, 제목, 설명, 다시 시도 버튼)이며 size에 따라 DataState와 같은 여백과 최소 높이(sm 176px, md 240px, lg 320px)를 씁니다. 카드처럼 작은 영역은 sm을 사용합니다. 기본 대체 화면은 나타날 때 alert로 알립니다. 재시도하면 오류 상태를 초기화하며 보고 콜백으로 프로젝트의 오류 수집을 연결합니다.

## 플랫폼 차이

Vue는 fallback 슬롯({ error, reset })과 error·reset 이벤트, React·Native는 fallback(요소 또는 { error, reset }을 받는 함수)·onError·onReset으로 대체 화면과 보고를 연결합니다. Vue는 이벤트 처리기 오류를 React처럼 앱 오류 처리기로 그대로 넘깁니다.

## 기본 사용법

```vue
<template>
  <div>
    <KjunErrorBoundary fallback-message="예제를 표시할 수 없습니다" @reset="reset">
      <KjunAlert type="success">
        정상 콘텐츠를 표시합니다.
      </KjunAlert>
    </KjunErrorBoundary>
    <output>
      {{ state.result }}
    </output>
  </div>
</template>

<script setup>
import { reactive } from "vue";
import { KjunAlert, KjunErrorBoundary } from "@kjun-ui/vue3";

const state = reactive({
  "result": ""
});

function reset() {
  state.result = "다시 시도";
}
</script>
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `fallbackMessage` · `string` — 기본 오류 대체 화면의 안내 문구입니다.
- `size` · `"sm" | "md" | "lg"` · 기본값 `"md"` — 이 컴포넌트의 크기 규격을 선택합니다.
- `resetKeys` · `readonly unknown[]` — 값이 바뀌면 오류 대체 화면을 초기화할 키 목록입니다.

## Events

- `error` — error 이벤트를 통지합니다.
- `reset` — reset 이벤트를 통지합니다.

## Slots

- `default` · `제공 데이터 없음` — default 영역의 기본 내용을 교체합니다.
- `fallback` · `{ error, reset }` — fallback 영역의 기본 내용을 교체합니다.
