# KjunIcon

Tabler 3.48.0의 선형 5,166개·채움형 1,054개를 공통 @kjun-ui/icons 패키지로 제공합니다. 추가 아이콘은 개별 import 후 KjunProvider.icons에 등록합니다.

- 분류: Data Display (데이터 표현)
- 문서: https://ui.kjun.dev/components/icon?platform=vue3
- 다른 이름: 아이콘

## 동작과 책임

name으로 포함된 아이콘을 선택하고 spin으로 회전을 설정합니다. 회전은 시각 효과이며 컴포넌트의 로딩 상태를 생성하지 않습니다.

## 상태·크기

outline·filled·spin과 크기·색상을 설정합니다. 기본 채움형은 heart·star·home·search 등 12개이며 등록한 아이콘의 채움형도 사용할 수 있습니다. 채움형이 없는 유효한 이름은 해당 선형으로 표시하고, 존재하지 않는 이름은 help-circle로 대체합니다.

## 플랫폼 차이

Vue·React size는 숫자(px) 또는 웹 길이, Native size는 숫자입니다. Native는 color 값을, 웹은 기본 SVG 스타일·현재 색상을 사용합니다.

## 기본 사용법

```vue
<template>
  <div>
    <KjunIcon name="heart" :size="28" />
    <KjunIcon name="heart" :filled="true" :size="28" />
    <KjunIcon name="refresh" :spin="false" :size="28" />
  </div>
</template>

<script setup>
import { KjunIcon } from "@kjun-ui/vue3";
</script>
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `name` · `string` · 필수 — 패키지에 포함된 아이콘 이름입니다.
- `size` · `string | number` · 기본값 `"1em"` — 아이콘의 표시 크기입니다. 웹 CSS 길이와 Native 숫자 크기를 구분합니다.
- `spin` · `boolean` · 기본값 `false` — 아이콘의 회전 애니메이션을 사용합니다.
- `filled` · `boolean` · 기본값 `false` — 채움 형태의 아이콘을 사용합니다.
- `ariaLabel` · `string` — 혼자서 뜻을 전하는 아이콘의 이름입니다. 주면 화면 낭독기가 이미지로 읽고, 생략하면 장식으로 숨깁니다. 웹은 aria-label 속성도 같은 뜻으로 받습니다.
