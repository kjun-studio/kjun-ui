# KjunRadio

RadioGroup의 단일 선택 항목을 구성합니다.

- 분류: Inputs (입력과 선택)
- 문서: https://ui.kjun.dev/components/radio?platform=vue3
- 다른 이름: 라디오, 단일 선택
- 쓰임: 설정 화면

## 동작과 책임

그룹의 현재 선택값을 value로, 이 항목의 값을 val로 구분합니다. RadioGroup 안에서는 그룹의 선택 맥락을 사용합니다.

## 상태·크기

Checkbox와 같은 바깥 크기(sm 20·md 24·lg 28)와 크기에 비례하는 선택 점(8·10·12), 8px 라벨 간격을 사용합니다. 선택·미선택·비활성을 구분하고 호버·누름은 테두리 색으로 표시합니다. 오류인 그룹에서는 고르지 않은 항목의 테두리가 danger로 바뀝니다. 그룹 내 단일 선택 값은 RadioGroup 또는 프로젝트 상태로 관리합니다.

## 플랫폼 차이

Vue v-model·change, React·Native onValueChange·onChange로 선택값을 전달합니다. 웹 name과 Native 접근성 선택 상태의 연결은 플랫폼 구현을 따릅니다.

## 기본 사용법

```vue
<template>
  <KjunRadioGroup v-model="state.radio" size="md">
    <KjunRadio val="a" label="일반 배송" :disabled="false" />
    <KjunRadio val="c" label="빠른 배송" />
  </KjunRadioGroup>
</template>

<script setup>
import { reactive } from "vue";
import { KjunRadio, KjunRadioGroup } from "@kjun-ui/vue3";

const state = reactive({
  "radio": "a"
});
</script>
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `modelValue` · `ChoiceValue` — 현재 그룹의 선택값입니다. val과 같으면 이 항목을 선택 상태로 표시합니다.
- `val` · `ChoiceValue` · 필수 — 이 항목이 나타내는 값입니다. 현재 그룹 선택값인 value와 구분합니다.
- `label` · `string` — 사용자에게 표시할 주된 라벨입니다.
- `disabled` · `boolean` · 기본값 `false` — 사용자 입력·선택·실행을 막는 비활성 상태입니다.
- `name` · `string` — 폼 제출 또는 항목 식별에 사용하는 이름입니다.
- `ariaLabel` · `string` — 시각적 라벨과 별도로 접근성 이름을 제공합니다.
- `size` · `"sm" | "md" | "lg"` · 기본값 `"md"` — 라디오 크기입니다. Checkbox와 같은 바깥 크기(20·24·28)를 쓰고 점은 8·10·12로 커집니다. RadioGroup 안에서는 그룹의 size를 따르고, 이 값을 주면 그 항목만 바꿉니다.
- `description` · `string` — 라벨 아래 보조 설명입니다. Switch와 같은 구조로 라벨 시작 위치에 맞추고, 컨트롤은 두 줄 묶음의 세로 가운데에 둡니다. 웹은 aria-describedby, Native는 accessibilityHint로 컨트롤을 설명합니다.
- `id` · `string` — 입력 요소의 id입니다. 바깥 <label for>와 연결할 때 씁니다. 초점은 컴포넌트 ref의 focus()로 옮깁니다.

## Events

- `update:modelValue` — update:modelValue 이벤트를 통지합니다.
- `change` — change 이벤트를 통지합니다.

## Slots

- `default` · `제공 데이터 없음` — default 영역의 기본 내용을 교체합니다.
