# KjunRadioGroup

서로 배타적인 선택지를 옵션 또는 자식으로 구성합니다.

- 분류: Inputs (입력과 선택)
- 문서: https://ui.kjun.dev/components/radio-group?platform=react
- 다른 이름: 라디오 그룹, 선택지
- 쓰임: 설정 화면

## 동작과 책임

단일 선택값과 옵션을 연결합니다. 그룹의 변경 통지로 소비자 상태를 갱신하며 직접 배치한 Radio도 그룹 맥락을 받습니다.

## 상태·크기

현재 단일 선택, 그룹·옵션별 disabled를 구분합니다. FormGroup 안에서는 그룹 라벨로 이름을 받고 hint·error·필수 여부를 그룹에 전달하며, error가 있으면 고르지 않은 항목의 테두리가 danger로 바뀝니다.

## 플랫폼 차이

세 플랫폼 모두 disabled로 그룹 전체를, options나 자식 Radio의 disabled로 항목 하나를 막습니다. size는 그룹 안 모든 Radio에 전달됩니다. name은 웹 폼 제출 이름이며 Native에서는 쓰이지 않습니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunRadioGroup } from "@kjun-ui/react";

const options = [
  {
    "value": "a",
    "label": "사과"
  },
  {
    "value": "b",
    "label": "배",
    "disabled": true
  },
  {
    "value": "c",
    "label": "체리"
  }
];

export default function Example() {
  const [state, setState] = useState({
    "radio": "a"
  });
  return (
    <KjunRadioGroup
      value={state.radio}
      onValueChange={value => setState(state => ({ ...state, radio: value }))}
      options={options}
      size={"md"}
      disabled={false}
      ariaLabel={"과일 라디오"} />
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `value` · `ChoiceValue` · 필수 — 현재 선택한 옵션의 값입니다. 변경 결과를 소비자 상태에 반영합니다.
- `options` · `ChoiceOption<ChoiceValue>[] | undefined` · 기본값 `[]` — 선택할 수 있는 옵션 배열입니다.
- `direction` · `"horizontal" | "vertical" | undefined` · 기본값 `"horizontal"` — 항목을 가로 또는 세로로 배치합니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨과 별도로 접근성 이름을 제공합니다.
- `size` · `"sm" | "md" | "lg"` · 기본값 `"md"` — 그룹 안 모든 Radio의 크기입니다. 각 Radio의 size가 우선합니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 그룹 안 모든 Radio를 비활성화합니다. 각 option·Radio의 disabled와 함께 쓸 수 있습니다.
- `name` · `string | undefined` · 기본값 `자동 생성` — 선택한 Radio가 폼에 제출될 이름입니다. 각 Radio는 자기 val을 문자열로 제출합니다.
- `children` · `ReactNode` — 기본 콘텐츠 영역에 배치할 요소입니다.
- `onValueChange` · `((value: ChoiceValue) => void) | undefined` — 다음 입력·선택값을 전달합니다. 제어값에 반영해야 화면 값이 유지됩니다.
- `onChange` · `((value: ChoiceValue) => void) | undefined` — 값 변경 또는 기본 요소의 change 이벤트를 전달합니다. 인자 타입을 확인하세요.
