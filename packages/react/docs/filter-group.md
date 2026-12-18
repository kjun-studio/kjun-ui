# KjunFilterGroup

단일 또는 복수 필터 조건을 선택합니다.

- 분류: Inputs (입력과 선택)
- 문서: https://ui.kjun.dev/components/filter-group?platform=react
- 다른 이름: 필터, 검색 필터
- 쓰임: 검색 필터

## 동작과 책임

multiple에 따라 단일 값이나 배열을 선택합니다. 선택 통지는 조건 변경 요청이며 실제 목록 필터링은 소비자가 수행합니다.

## 상태·크기

선택된 조건과 해제 가능한 조건, 비활성 항목을 구분합니다. count를 준 칩은 라벨 뒤에 개수를 보조 글자로 붙입니다. scroll에서 넘치면 칩이 더 있는 가장자리를 흐리고 선택한 칩을 보이는 범위로 옮깁니다. 필터 선택은 이벤트로 전달하며 실제 데이터 필터링은 프로젝트 책임입니다.

## 플랫폼 차이

Vue v-model·change와 React·Native onValueChange·onChange를 사용합니다. scroll은 필터의 가로 배치이며 데이터 요청과 무관합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunFilterGroup } from "@kjun-ui/react";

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
    "filters": [
      "a"
    ]
  });
  return (
    <KjunFilterGroup
      value={state.filters}
      onValueChange={value => setState(state => ({ ...state, filters: value }))}
      options={options}
      multiple={true}
      disabled={false}
      ariaLabel={"과일 보기"} />
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `value` · `ChoiceValue | ChoiceValue[]` · 필수 — 단일 선택값 또는 복수 선택값 배열입니다. multiple에 맞는 형태로 전달합니다.
- `multiple` · `boolean | undefined` · 기본값 `false` — 복수 선택을 사용합니다. value도 배열 형태로 전달하세요.
- `scroll` · `boolean | undefined` · 기본값 `false` — 칩을 한 줄로 두고 가로로 스크롤합니다. 넘치면 칩이 더 있는 가장자리를 흐리고, 선택한 칩을 흐림 밖으로 스크롤합니다(multiple은 처음 그릴 때만).
- `className` · `string | undefined` — 기본 웹 요소에 추가할 CSS 클래스입니다.
- `onValueChange` · `((value: ChoiceValue | ChoiceValue[]) => void) | undefined` — 다음 입력·선택값을 전달합니다. 제어값에 반영해야 화면 값이 유지됩니다.
- `onChange` · `((value: ChoiceValue | ChoiceValue[]) => void) | undefined` — 값 변경 또는 기본 요소의 change 이벤트를 전달합니다. 인자 타입을 확인하세요.
- `size` · `"xs" | "sm" | "md" | "lg" | "xl" | undefined` · 기본값 `"sm"` — 이 컴포넌트의 크기 규격을 선택합니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 사용자 입력·선택·실행을 막는 비활성 상태입니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨과 별도로 접근성 이름을 제공합니다.
- `options` · `ChoiceOption<ChoiceValue>[]` · 필수 — 칩 목록입니다. count를 주면 라벨 뒤에 개수를 보조 글자로 붙이고 접근성 이름은 "라벨, N개"가 됩니다. 문자열 count는 그대로 표시하므로 앱이 미리 서식을 지정할 수 있습니다. multiple에서 value가 null인 옵션은 "전체"로, 다른 칩이 없을 때 켜지고 누르면 선택을 비웁니다.
