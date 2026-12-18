# KjunInput

한 줄 입력, 앞뒤 콘텐츠, 지우기와 오류 상태를 표현합니다.

- 분류: Inputs (입력과 선택)
- 문서: https://ui.kjun.dev/components/input?platform=vue3
- 다른 이름: 입력, 입력창, 텍스트 필드
- 쓰임: 저장 폼

## 동작과 책임

입력값은 소비자가 관리하고 변경 통지에서 갱신합니다. FormGroup은 라벨·설명 맥락만 제공하며 입력값 저장·검증을 대신하지 않습니다. 값은 항상 제어형입니다(defaultValue 없음). KJUN 입력 컨트롤 전체가 같은 규칙을 따릅니다.

## 상태·크기

빈 값·입력 중·focus·읽기 전용·비활성·오류를 구분합니다. clearable과 앞뒤 콘텐츠를 연결하며 오류 상태가 포커스 색상보다 우선합니다.

## 플랫폼 차이

Vue v-model은 null을 빈 필드로 표시하고 숫자 0은 유지합니다. 입력·지우기 이벤트는 문자열을 전달합니다. Vue readOnly·HTML 입력 속성, React onValueChange·readOnly, Native onChangeText·TextInput 속성을 구분합니다. Native의 키보드 종류만으로 값 검증을 보장하지 않습니다.

## 기본 사용법

```vue
<template>
  <div :style="{ width: '360px', maxWidth: '100%' }">
    <div data-kjun-layout="form" :style="{ display: 'flex', flexDirection: 'column', gap: '20px' }">
      <KjunFormGroup label="목록 이름" hint="동료가 구분할 수 있는 이름을 입력하세요." error="">
        <KjunInput
          v-model="state.input"
          size="md"
          :disabled="false"
          :read-only="false"
          :error="false"
          :clearable="true"
          placeholder="예: 장기 보유 자산" />
      </KjunFormGroup>
    </div>
  </div>
</template>

<script setup>
import { reactive } from "vue";
import { KjunInput, KjunFormGroup } from "@kjun-ui/vue3";

const state = reactive({
  "input": ""
});
</script>
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `modelValue` · `string | number | null` · 기본값 `""` — 현재 입력값입니다. null은 부모 값을 바꾸거나 update:modelValue를 내보내지 않고 빈 필드로 표시합니다. 직접 입력·날짜 선택은 문자열, 지우기는 빈 문자열을 전달합니다. Input의 숫자 0은 그대로 표시합니다.
- `size` · `"sm" | "md" | "lg"` · 기본값 `"md"` — 이 컴포넌트의 크기 규격을 선택합니다.
- `variant` · `InputVariant` · 기본값 `"default"` — plain은 배경, 좌우 테두리, 좌우 여백을 빼서 글자가 주변 글과 같은 선에 놓이게 합니다. 문서 제목이나 메모 본문처럼 화면 자체가 편집 영역인 자리에만 씁니다. 키보드 포커스 링은 유지하고, 오류는 테두리 없이 아래 문구로 표시합니다.
- `error` · `boolean` · 기본값 `false` — 필드를 오류 상태로 표시합니다. 오류 설명과 검증 결과는 소비자가 별도로 제공합니다.
- `errorMessage` · `string` · 기본값 `""` — 입력 아래 표시할 오류 설명입니다.
- `clearable` · `boolean` · 기본값 `false` — 값이 있을 때 지우기 버튼을 표시합니다. 숫자 0도 값으로 봅니다. 비활성·읽기 전용이면 나타나지 않습니다.
- `revealable` · `boolean` · 기본값 `false` — 비밀번호 필드 끝에 ‘보기’ 글자 버튼을 둡니다. 누르면 입력값을 글자로 보이고 ‘숨기기’로 바뀝니다. 두 낱말 중 넓은 폭을 유지해 입력 칸 폭이 흔들리지 않습니다. 버튼 이름은 KjunProvider 문구(revealPasswordLabel·concealPasswordLabel)를 따릅니다. 웹은 type="password", Native는 secureTextEntry일 때만 나타납니다.
- `showCount` · `boolean` · 기본값 `false` — 필드 끝에 글자 수를 표시합니다. maxLength가 있으면 "길이/최대"로 쓰고, 넘치면 위험 색과 오류 상태로 표시합니다. Textarea와 같은 규칙이며 화면 낭독기에는 필드 설명으로 연결하고 한도에 가까우면 남은 글자 수를 알립니다.
- `maxLength` · `number` — 입력할 수 있는 최대 글자 수(UTF-16 단위)입니다. Textarea와 같은 이름이며 maxlength 속성으로도 줄 수 있습니다. showCount와 함께 쓰면 "길이/최대"로 표시합니다.
- `prefixIcon` · `string` — 내용 앞에 표시할 아이콘입니다.
- `suffixIcon` · `string` — 내용 뒤에 표시할 아이콘입니다.
- `prefix` · `string` — 값이나 입력 앞에 배치할 내용입니다.
- `suffix` · `string` — 값이나 입력 뒤에 배치할 내용입니다.
- `ariaLabel` · `string` — 시각적 라벨과 별도로 접근성 이름을 제공합니다.
- `id` · `string` — 기본 요소 또는 연결할 필드의 식별자입니다.
- `disabled` · `boolean` · 기본값 `false` — 사용자 입력·선택·실행을 막는 비활성 상태입니다.
- `readOnly` · `boolean` · 기본값 `false` — 입력값 편집을 막고 읽기·선택을 허용합니다.
- `required` · `boolean` — 필수 여부를 표시하거나 기본 입력 요소에 전달합니다. 검증 규칙은 소비자가 관리합니다.

## Events

- `update:modelValue` — update:modelValue 이벤트를 통지합니다.
- `clear` — clear 이벤트를 통지합니다.
- `enter` — enter 이벤트를 통지합니다.

## Slots

- `prefix` · `제공 데이터 없음` — prefix 영역의 기본 내용을 교체합니다.
- `suffix` · `제공 데이터 없음` — suffix 영역의 기본 내용을 교체합니다.
