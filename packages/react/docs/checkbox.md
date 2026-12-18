# KjunCheckbox

단일 여부 또는 배열에 포함되는 선택값을 변경합니다.

- 분류: Inputs (입력과 선택)
- 문서: https://ui.kjun.dev/components/checkbox?platform=react
- 다른 이름: 체크박스, 다중 선택, 체크
- 쓰임: 저장 폼, 설정 화면

## 동작과 책임

boolean 한 개 또는 선택값 배열을 연결합니다(Vue v-model, React·Native value). 배열에서는 val의 포함 여부를 바꾸며 변경 결과를 소비자가 다시 전달합니다. indeterminate는 일부 선택 표시이며 값과 변경 통지의 boolean·배열 형식은 유지됩니다.

## 상태·크기

선택·해제·일부 선택·비활성 상태를 표시합니다. indeterminate의 기본값은 false이며 true이면 빼기 표시와 접근성 mixed 상태를 제공합니다. 전체 선택에서는 선택값과 indeterminate를 소비자가 함께 갱신합니다. 호버·누름은 테두리(선택된 상자는 채움까지)를 한 단계씩 진하게 합니다. FormGroup에 error가 있으면 아직 고르지 않은 상자의 테두리가 danger로 바뀌고, 고른 상자는 강조색을 유지합니다. description은 라벨 아래 보조 설명이며 화면 낭독기에도 설명으로 전달됩니다.

## 플랫폼 차이

Vue v-model·change, React·Native onValueChange·onChange로 다음 값을 받습니다. 세 플랫폼 모두 indeterminate로 일부 선택 상태를 지정합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunCheckbox } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "checked": false
  });
  return (
    <KjunCheckbox
      value={state.checked}
      onValueChange={value => setState(state => ({ ...state, checked: value }))}
      label={"알림 받기"}
      size={"md"}
      disabled={false} />
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `value` · `boolean | T[]` · 필수 — 현재 선택값입니다. Checkbox는 boolean 또는 선택값 배열, Radio는 그룹의 선택값을 사용합니다.
- `indeterminate` · `boolean | undefined` · 기본값 `false` — 일부 선택 상태를 빼기 표시와 실제 체크박스의 mixed 상태로 전달합니다. value(Vue v-model)와 콜백은 boolean 또는 배열을 유지합니다. 누르면 전체 선택(true)을 요청합니다. 전체 선택에서는 value=모두 선택됨, indeterminate=일부만 선택됨으로 설정하고 변경 요청을 반영할 때 함께 갱신하세요.
- `val` · `T | undefined` — 이 항목이 나타내는 값입니다. 현재 그룹 선택값인 value와 구분합니다.
- `label` · `string | undefined` — 사용자에게 표시할 주된 라벨입니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨과 별도로 접근성 이름을 제공합니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 사용자 입력·선택·실행을 막는 비활성 상태입니다.
- `size` · `"sm" | "md" | "lg" | undefined` · 기본값 `"md"` — 이 컴포넌트의 크기 규격을 선택합니다.
- `description` · `string | undefined` — 라벨 아래 보조 설명입니다. Switch와 같은 구조로 라벨 시작 위치에 맞추고, 컨트롤은 두 줄 묶음의 세로 가운데에 둡니다. 웹은 aria-describedby, Native는 accessibilityHint로 컨트롤을 설명합니다.
- `children` · `ReactNode` — 기본 콘텐츠 영역에 배치할 요소입니다.
- `name` · `string | undefined` — 폼 제출 이름입니다. 체크된 동안 formValue를 제출합니다.
- `formValue` · `string | undefined` · 기본값 `"on"` — 체크된 동안 폼이 제출할 값입니다.
- `id` · `string | undefined` — 체크박스 입력의 id입니다. 바깥 <label for>와 연결할 때 씁니다.
- `inputRef` · `Ref<HTMLInputElement>` — 체크박스 입력 요소입니다. 검증에 실패한 묶음의 첫 항목으로 초점을 옮길 때 씁니다.
- `onValueChange` · `((value: boolean | T[]) => void) | undefined` — 다음 입력·선택값을 전달합니다. 제어값에 반영해야 화면 값이 유지됩니다.
- `onChange` · `((value: boolean | T[]) => void) | undefined` — 값 변경 또는 기본 요소의 change 이벤트를 전달합니다. 인자 타입을 확인하세요.
