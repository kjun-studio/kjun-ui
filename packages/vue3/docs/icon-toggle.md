# KjunIconToggle

아이콘으로 선택 상태를 표현합니다. 즐겨찾기·관심도 같은 컨트롤로 구성합니다.

- 분류: Actions (실행과 작업)
- 문서: https://ui.kjun.dev/components/icon-toggle?platform=vue3
- 다른 이름: 아이콘 토글, 좋아요, 즐겨찾기, 관심, 별 토글, 하트 토글

## 동작과 책임

active·loading은 소비자가 관리합니다. activeIcon·색상·ariaLabel로 행동을 정의하고 toggle 또는 onToggle 요청을 저장한 뒤 결과에 맞춰 상태를 갱신합니다. 저장 실패 시 선택 상태를 유지하고 오류를 안내하세요.

## 상태·크기

선택·미선택과 비활성·로딩 상태를 버튼의 접근성 상태와 연결합니다. 로딩은 누름만 막고 흐려지지 않으며 비활성만 흐려집니다. 이름이 보이지 않는 버튼에는 ariaLabel을 전달하며(Vue는 aria-label·aria-labelledby도 지원), RefreshButton처럼 hover·키보드 포커스에서 같은 이름을 툴팁으로 보여 줍니다. xs와 sm은 최소 24px 영역을 공유하고 아이콘 크기만 다릅니다.

## 플랫폼 차이

웹 activeColorClass·inactiveColorClass는 Native에 없습니다. Native는 activeColor·inactiveColor 값을 사용하며 누름 동작으로 토글을 요청합니다.

## 기본 사용법

```vue
<template>
  <KjunIconToggle
    :active="state.active"
    active-icon="heart"
    aria-label="좋아요"
    size="md"
    :disabled="false"
    :loading="false"
    @toggle="toggle" />
</template>

<script setup>
import { reactive } from "vue";
import { KjunIconToggle } from "@kjun-ui/vue3";

const state = reactive({
  "active": false
});

function toggle() {
  state.active = !state.active;
}
</script>
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `active` · `boolean` · 기본값 `false` — 현재 등록·활성 여부입니다. 실행 후 값 갱신은 소비자가 담당합니다.
- `activeIcon` · `string` · 필수 — 활성 상태에 표시할 아이콘 이름입니다.
- `inactiveIcon` · `string` — 등록되지 않은 상태에 표시할 아이콘입니다.
- `activeColorClass` · `string` · 기본값 `""` — 활성 아이콘에 추가할 웹 CSS 클래스입니다.
- `inactiveColorClass` · `string` · 기본값 `""` — 비활성 아이콘에 추가할 웹 CSS 클래스입니다.
- `activeColor` · `string` · 기본값 `"var(--_kjun-color-brand)"` — 활성 아이콘에 적용할 색상 값입니다.
- `inactiveColor` · `string` · 기본값 `"var(--_kjun-color-text-tertiary)"` — 비활성 아이콘에 적용할 색상 값입니다.
- `size` · `"xs" | "sm" | "md" | "lg" | "xl"` · 기본값 `"md"` — 이 컴포넌트의 크기 규격을 선택합니다.
- `disabled` · `boolean` · 기본값 `false` — 사용자 입력·선택·실행을 막는 비활성 상태입니다.
- `loading` · `boolean` · 기본값 `false` — 진행 중인 작업을 표시합니다. 실제 작업의 시작·완료는 소비자가 관리합니다.
- `ariaLabel` · `string` — 버튼의 접근성 이름입니다. 대신 일반 aria-label 또는 텍스트 요소를 참조하는 aria-labelledby를 전달할 수 있습니다. 이름이 없으면 개발 모드에서 경고합니다.
- `tooltip` · `string` — 기본값은 접근성 라벨의 텍스트입니다. aria-labelledby는 참조 요소의 텍스트를 읽습니다. 별도 도움말을 지정하거나 빈 문자열로 툴팁을 끌 수 있습니다.
- `tooltipPlacement` · `"top" | "bottom" | "left" | "right"` — 메뉴 버튼 도움말의 위치입니다.
- `tooltipDelay` · `number` — 메뉴 버튼 도움말의 표시 지연 시간(ms)입니다.

## Events

- `toggle` — toggle 이벤트를 통지합니다.
