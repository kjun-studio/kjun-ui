# KjunRangeSlider

두 손잡이로 값의 시작과 끝을 선택합니다.

- 분류: Inputs (입력과 선택)
- 문서: https://ui.kjun.dev/components/range-slider?platform=react
- 다른 이름: 범위 슬라이더, 구간 선택, 최소 최대
- 쓰임: 설정 폼

## 동작과 책임

value는 순서가 있는 숫자 쌍입니다. 손잡이가 서로 넘거나 역할이 교환되지 않습니다.

## 상태·크기

6px 트랙과 20px 테두리 손잡이를 사용하며 두 손잡이 사이를 채웁니다. min·max·소수 step과 disabled를 지원하고, 손잡이별 최소·최대는 다른 손잡이 값으로 제한됩니다.

## 플랫폼 차이

각 손잡이는 별도의 접근성 이름과 일정한 Tab 순서를 유지합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunRangeSlider } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "range": [
      20,
      80
    ],
    "result": ""
  });
  function commit(value) {
    setState(state => ({ ...state, result: "확정: " + value }));
  }
  return (
    <div>
      <KjunRangeSlider
        value={state.range}
        onValueChange={value => setState(state => ({ ...state, range: value }))}
        min={0}
        max={100}
        step={1}
        disabled={false}
        label={"조회 범위"}
        thumbLabels={[
          "시작 값",
          "끝 값"
        ]}
        onChangeCommit={commit} />
      <output>
        {state.result}
      </output>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `value` · `[number, number]` · 필수 — 순서가 있는 [시작 값, 끝 값] 숫자 쌍입니다. 시작 값은 끝 값보다 클 수 없습니다.
- `minStepsBetweenThumbs` · `number` · 기본값 `0` — 두 손잡이가 유지할 최소 step 수입니다. 끌기·키보드·트랙 누름 모두 이 간격 앞에서 멈춥니다. 0이면 두 손잡이가 같은 값에 겹칠 수 있습니다.
- `thumbLabels` · `[string, string] | undefined` · 기본값 `["최솟값", "최댓값"]` — 시작·끝 손잡이의 접근성 이름 쌍입니다.
- `formatRange` · `(start: number, end: number) => string` — 범위 전체의 표시 문구를 만듭니다.
- `onValueChange` · `((value: [number, number]) => void) | undefined` — 값 변경을 소비자에게 요청합니다.
- `onChangeCommit` · `((value: [number, number]) => void) | undefined` — 변경 조작이 완료됐음을 알립니다.
- `size` · `"sm" | "md"` · 기본값 `"md"` — sm은 12px 라벨·값, 4px 트랙, 16px 손잡이입니다. 누름 영역은 크기와 상관없이 44px입니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 이 컴포넌트의 사용자 입력 또는 주 행동을 막습니다. 별도 자식 컨트롤의 비활성은 직접 연결합니다.
- `name` · `string` — 폼 제출 이름입니다. 숨은 input으로 값을 보내며, RangeSlider는 같은 이름으로 시작·끝 두 값을 보냅니다.
- `className` · `string` — 루트(kjun-slider)에 더할 클래스입니다. 크기는 size·length로 정하세요.
- `id` · `string` — 루트 그룹의 id입니다.
- `style` · `CSSProperties | undefined` — 루트에 더할 스타일입니다. 폭과 바깥 여백 정도만 바꾸세요.
- `ariaLabel` · `string | undefined` — 시각적 라벨이 부족한 경우 사용할 접근성 이름입니다. ListRow에서는 누르는 행·링크 행의 이름이 되며, 금액처럼 화면 낭독기가 함께 읽어야 할 값을 넣습니다.
- `max` · `number | undefined` · 기본값 `100` — 허용하는 최댓값입니다.
- `min` · `number | undefined` · 기본값 `0` — 허용하는 최솟값입니다.
- `step` · `number | undefined` · 기본값 `1` — 최솟값부터 시작하는 선택 간격입니다. 소수 여섯 자리까지 지원합니다.
- `label` · `string | undefined` — 표시하거나 조절하는 값의 목적을 설명하는 라벨입니다.
- `showValue` · `boolean | undefined` — 값 출력을 표시합니다. false여도 숫자 값·키보드 조작·접근성 이름은 유지합니다. label도 없으면 빈 캡션 영역을 만들지 않습니다.
- `formatValue` · `((value: number) => string) | undefined` — 각 손잡이의 숫자를 표시 문자열로 바꿉니다.
- `marks` · `boolean | { value: number; label?: string }[]` — 트랙 위 눈금입니다.
- `orientation` · `"horizontal" | "vertical"` · 기본값 `"horizontal"` — 트랙 방향입니다.
- `length` · `number` · 기본값 `160` — 세로 슬라이더의 트랙 길이(px)입니다. 가로 슬라이더는 부모 폭을 채우므로 무시합니다.
- `valueLabel` · `"off" | "drag" | "always"` · 기본값 `"off"` — 손잡이 위 말풍선에 값을 보여 줄 때를 정합니다.

## 상태 소유

- value는 순서가 있는 숫자 쌍입니다. 손잡이가 서로 넘거나 역할이 교환되지 않습니다.
- 각 손잡이는 별도의 접근성 이름과 일정한 Tab 순서를 유지합니다.
