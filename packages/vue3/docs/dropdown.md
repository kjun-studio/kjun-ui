# KjunDropdown

트리거를 기준으로 작업 메뉴를 엽니다.

- 분류: Actions (실행과 작업)
- 문서: https://ui.kjun.dev/components/dropdown?platform=vue3
- 다른 이름: 드롭다운, 작업 메뉴

## 동작과 책임

트리거와 메뉴 항목을 묶고 내부 열림 상태를 관리합니다. 항목의 실제 업무는 각 DropdownItem의 행동에 연결합니다.

## 상태·크기

열림·닫힘·비활성과 항목별 선택 상태를 구분합니다. 마우스로 열면 아무 항목도 칠하지 않고, 키보드로 열면 첫 항목에 포커스합니다. 현재 항목은 링 없이 배경 면 하나로 표시합니다. 항목 행은 40px(density=compact는 32px, 터치는 44px)이며 메뉴는 1px 테두리와 떠 있는 그림자를 둡니다. 항목 실행·바깥 클릭·Escape로 닫고 트리거 포커스를 복원합니다.

## 플랫폼 차이

Vue trigger 슬롯과 React·Native trigger prop을 사용합니다. 웹은 방향키·문자 탐색과 →(하위 메뉴 열기)·←(돌아가기)를 제공하고 Native는 Modal 메뉴를 사용합니다. Native의 density=compact는 마우스 같은 정밀한 포인터에서만 적용됩니다.

## 기본 사용법

```vue
<template>
  <div>
    <KjunDropdown :disabled="false">
      <KjunDropdownItem :disabled="false" @click="selectFirst">
        첫 항목
      </KjunDropdownItem>
      <KjunDropdownDivider />
      <KjunDropdownItem :disabled="true">
        비활성 항목
      </KjunDropdownItem>
      <KjunDropdownItem variant="danger" @click="selectLast">
        마지막 항목
      </KjunDropdownItem>
      <template #trigger>
        <KjunButton>
          메뉴 열기
        </KjunButton>
      </template>
    </KjunDropdown>
    <output>
      {{ state.result }}
    </output>
  </div>
</template>

<script setup>
import { reactive } from "vue";
import { KjunDropdownItem, KjunDropdownDivider, KjunButton, KjunDropdown } from "@kjun-ui/vue3";

const state = reactive({
  "result": ""
});

function selectFirst() {
  state.result = "첫 항목 선택";
}

function selectLast() {
  state.result = "마지막 항목 선택";
}
</script>
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `open` · `boolean` — v-model:open으로 표시 상태를 제어합니다. 생략하면 내부 상태를 사용합니다. update:open은 변경 요청이며 open·close는 실제 표시 전환을 알립니다. disabled 또는 로딩 중인 트리거는 열리지 않습니다.
- `disabled` · `boolean` · 기본값 `false` — 사용자 입력·선택·실행을 막는 비활성 상태입니다.
- `placement` · `"top-start" | "top-end" | "bottom-start" | "bottom-end"` · 기본값 `"bottom-start"` — 트리거에 대한 팝업·도움말의 선호 위치입니다.
- `menuId` · `string` — 접근성 연결에 사용할 메뉴 식별자입니다.
- `triggerId` · `string` — 메뉴와 접근성으로 연결할 트리거 식별자입니다.
- `menuClass` · `string` · 기본값 `""` — 팝업 메뉴에 추가할 웹 CSS 클래스입니다.
- `density` · `"compact" | "comfortable"` · 기본값 `"comfortable"` — compact는 32px 행으로 표·툴바 같은 데스크톱 화면에 씁니다. 터치 기기는 44px를 유지합니다.
- `returnFocus` · `FocusReturn` — 메뉴가 항목 선택이나 Escape로 닫힐 때 트리거 대신 초점을 옮길 요소입니다(요소, ref, 또는 요소를 돌려주는 함수. 닫히는 순간에 읽습니다). 바깥을 눌러 다른 요소로 초점이 간 경우에는 옮기지 않습니다. 웹 전용입니다.

## Events

- `update:open` — update:open 이벤트를 통지합니다.
- `open` — open 이벤트를 통지합니다.
- `close` — close 이벤트를 통지합니다.

## Slots

- `trigger` · `제공 데이터 없음` — trigger 영역의 기본 내용을 교체합니다.
- `default` · `제공 데이터 없음` — default 영역의 기본 내용을 교체합니다.
