# KjunPressable

버튼·카드·목록 행이 아닌 영역을 통째로 누르게 합니다. 지도 미리보기나 사진 칸처럼 모양을 앱이 정하는 자리에 씁니다.

- 분류: Actions (실행과 작업)
- 문서: https://ui.kjun.dev/components/pressable?platform=vue3
- 다른 이름: 누름 영역, 프레서블, 터치 영역, 클릭 영역

## 동작과 책임

누름 동작은 앱이 연결합니다(웹 click, Native onPress). 모양(모서리·여백·배경)은 앱이 style이나 class로 정하고, 컴포넌트는 눌림 표시·포커스 링·button 역할·비활성 상태를 맡습니다. 안에 버튼이나 링크를 넣지 마세요. 버튼처럼 보여야 하면 Button, 목록 행은 ListRow, 카드는 Card의 pressable을 사용하세요. onLongPress(Vue @long-press)를 연결하면 500ms 동안 누르거나 웹에서 우클릭·Shift+Enter로 보조 동작을 실행합니다. 손을 떼도 일반 누름을 다시 실행하지 않습니다.

## 상태·크기

눌림 표시는 내용 위에 글자색 막을 덮는 방식입니다. 마우스를 올리면 불투명도 0.08, 누르면 0.16이며 사진과 글 위 어디서나 보입니다. 막과 포커스 링은 앱이 준 모서리를 따릅니다. pressEffect="none"이면 막을 그리지 않습니다. 비활성은 누름을 막고 불투명도 0.5로 흐려집니다. focusRingInset이면 화면 끝까지 닿는 영역에서도 링이 잘리지 않도록 안쪽에 그립니다.

## 플랫폼 차이

웹은 role=button 요소로 Enter·Space를 처리하고 눌림 층을 CSS로 그립니다. Native는 Pressable이며 보이는 크기가 44px보다 작으면 터치 영역을 44px까지 넓힙니다. 포커스 링은 웹과 Native Web의 키보드 포커스에만 나타납니다.

## 기본 사용법

```vue
<template>
  <div>
    <div>
      <KjunPressable
        aria-label="추억 지도에서 보기"
        press-effect="overlay"
        :focus-ring-inset="false"
        :disabled="false"
        :style="{ borderRadius: '16px', overflow: 'hidden' }"
        @click="openMap"
        @long-press="previewMap">
        <KjunCard title="교토 3박 4일" subtitle="사진 128장 · 7월 14일–17일" surface="muted" />
      </KjunPressable>
    </div>
    <output>
      {{ state.result }}
    </output>
  </div>
</template>

<script setup>
import { reactive } from "vue";
import { KjunCard, KjunPressable } from "@kjun-ui/vue3";

const state = reactive({
  "result": ""
});

function openMap() {
  state.result = "지도 열기";
}

function previewMap() {
  state.result = "지도 미리보기";
}
</script>
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `onLongPress` · `(() => void)` — 길게 눌러 보조 동작을 한 번 실행합니다. 템플릿에서는 @long-press로 연결합니다.
- `ariaLabel` · `string` — 화면 낭독기가 읽는 이름입니다. 내용에 글자가 없으면(지도, 사진) 반드시 줍니다.
- `disabled` · `boolean` · 기본값 `false` — 누름을 막고 내용을 흐리게 표시합니다. 화면 낭독기에는 비활성으로 알립니다.
- `pressEffect` · `"none" | "overlay"` · 기본값 `"overlay"` — 눌림 표시 방식입니다. overlay는 마우스를 올리거나 누를 때 내용 위에 글자색 막을 덮어(0.08, 0.16) 사진과 글 위 어디서나 보입니다. none은 막을 그리지 않으며, 내용이 스스로 눌림을 그릴 때만 씁니다.
- `focusRingInset` · `boolean` · 기본값 `false` — 키보드 포커스 링을 영역 안쪽에 그립니다. 화면 끝까지 닿는 영역이나 넘침을 자르는 부모 안에서 바깥 링이 잘릴 때 씁니다.

## Events

- `click` — click 이벤트를 통지합니다.

## Slots

- `default` · `제공 데이터 없음` — default 영역의 기본 내용을 교체합니다.
