# KjunButtonGroup

서로 연결된 보기나 조건을 버튼 형태로 선택합니다.

- 분류: Actions (실행과 작업)
- 문서: https://ui.kjun.dev/components/button-group?platform=native
- 다른 이름: 버튼 그룹, 선택 버튼, SegmentedControl, 분할 선택
- 쓰임: 분할 선택 레시피

## 동작과 책임

보기·조건 중 하나를 선택하는 버튼 그룹입니다. value와 변경 통지로 선택을 연결하며 필드 오류나 loading API는 없습니다. 선택한 항목의 굵은 글자 폭을 미리 확보하려고 라벨을 보이지 않는 사본과 함께 그리므로 textContent에는 라벨이 두 번 나타납니다. 테스트는 역할과 접근성 이름(getByRole('radio', { name }))으로 찾으세요. 여러 행동 버튼을 묶는 도구 모음은 role="group"과 aria-label을 단 앱 래퍼로 만드세요.

## 상태·크기

그룹 안쪽 여백은 xs 2px, sm 3px, md·lg·xl 4px입니다. 바깥 모서리는 Button과 같은 크기별 토큰을 사용하고 내부 버튼·선택 표시의 모서리는 바깥 모서리에서 여백을 뺀 값으로 계산합니다. Native는 항목의 최소 터치 높이 44px를 확보합니다. 현재 선택값과 그룹 disabled를 구분하며 Vue와 React·Native의 옵션별 disabled 지원 차이에 유의하세요.

## 플랫폼 차이

세 플랫폼 모두 그룹 disabled와 options의 항목별 disabled를 함께 적용합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunButtonGroup } from "@kjun-ui/native";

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
    "group": "a"
  });
  return (
    <KjunButtonGroup
      value={state.group}
      onValueChange={value => setState(state => ({ ...state, group: value }))}
      options={options}
      multiple={false}
      disabled={false}
      ariaLabel={"과일 보기"}
      size={"md"}
      fullWidth={false} />
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `value` · `ChoiceValue` · 필수 — 현재 선택한 옵션의 값입니다. 변경 결과를 소비자 상태에 반영합니다.
- `options` · `ChoiceOption<ChoiceValue>[]` · 필수 — 선택할 수 있는 옵션 배열입니다. icon이 있는 옵션에 iconOnly를 켜면 높이와 같은 너비의 정사각형 칸에 아이콘만 그리고, label은 접근성 이름과 툴팁이 됩니다. 글자 칸과 한 그룹에 섞을 수 있습니다.
- `size` · `"xs" | "sm" | "md" | "lg" | "xl" | undefined` · 기본값 `"md"` — 이 컴포넌트의 크기 규격을 선택합니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 사용자 입력·선택·실행을 막는 비활성 상태입니다.
- `fullWidth` · `boolean | undefined` · 기본값 `false` — 선택 버튼 그룹이 가용 너비를 채우도록 합니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨과 별도로 접근성 이름을 제공합니다.
- `onValueChange` · `((value: ChoiceValue) => void) | undefined` — 다음 입력·선택값을 전달합니다. 제어값에 반영해야 화면 값이 유지됩니다.
- `onChange` · `((value: ChoiceValue) => void) | undefined` — 값 변경 또는 기본 요소의 change 이벤트를 전달합니다. 인자 타입을 확인하세요.
