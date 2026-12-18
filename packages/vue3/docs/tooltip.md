# KjunTooltip

트리거에 대한 짧은 설명을 표시합니다.

- 분류: Feedback (상태와 안내)
- 문서: https://ui.kjun.dev/components/tooltip?platform=vue3
- 다른 이름: 툴팁, 도움말

## 동작과 책임

트리거의 보조 설명을 content로 제공합니다. 핵심 행동이나 필수 정보는 도움말에만 두지 말고 본문에도 표시합니다.

## 상태·크기

content가 비어 있으면 표시하지 않습니다. delay 후 열리며 포인터 이탈·포커스 이탈·Escape에서 닫힙니다. Native Web에서는 툴팁이 포커스를 빼앗지 않습니다.

## 플랫폼 차이

웹은 hover·focus, Native는 누름·포커스 경로로 표시합니다. Native에는 onPress·disabled가 있으며 기기 동작 검증은 별도입니다.

## 기본 사용법

```vue
<template>
  <KjunTooltip content="이 버튼의 도움말" :delay="100">
    <KjunButton>
      도움말
    </KjunButton>
  </KjunTooltip>
</template>

<script setup>
import { KjunButton, KjunTooltip } from "@kjun-ui/vue3";
</script>
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `panelClass` · `string` — 팝업 내용에 적용할 클래스입니다. Popover는 dialog, Tooltip은 말풍선에 적용하며 트리거에는 적용하지 않습니다.
- `panelStyle` · `StyleValue` — 팝업 내용의 스타일입니다. Popover는 dialog, Tooltip은 말풍선에 적용합니다. 일반 class·style은 트리거 영역에 적용합니다.
- `content` · `string` · 기본값 `""` — 도움말에 표시할 설명입니다.
- `title` · `string` — 본문 위에 굵게 보이는 제목입니다(파일 이름 위의 경로 등). 화면 낭독기는 제목과 본문을 함께 읽습니다. 제목만 있어도 툴팁이 열리고, 제목과 본문이 모두 없으면 열리지 않습니다.
- `align` · `"start" | "center"` — 글자 정렬입니다. start 또는 center를 고르며, 생략하면 이전과 같습니다.
- `width` · `"sm" | "md" | "lg"` — 최대 폭 단계입니다(tooltip.maxWidths: sm 192·md 256·lg 320). 생략하면 md(이전 폭)이고, 긴 경로는 폭 안에서 줄바꿈합니다.
- `placement` · `"top" | "bottom" | "left" | "right"` · 기본값 `"top"` — 트리거에 대한 팝업·도움말의 선호 위치입니다.
- `delay` · `number` · 기본값 `0` — 마우스를 올린 뒤 열리기까지의 지연 시간(ms)입니다. 툴팁 하나가 열린 뒤에는 다음 툴팁이 지연 없이 열리고, 모두 닫힌 채 0.5초가 지나면 다시 지연을 기다립니다. 키보드 포커스는 바로 열고, 터치 탭으로는 열지 않습니다(Native 기기는 길게 누르기).
- `open` · `boolean` — 표시 여부를 직접 제어합니다. 생략하면 hover와 포커스로 열립니다. Vue는 v-model:open입니다.

## Events

- `update:open` — update:open 이벤트를 통지합니다.

## Slots

- `default` · `제공 데이터 없음` — default 영역의 기본 내용을 교체합니다.
