# KjunSlider

한 값을 가로 슬라이더로 조절합니다.

- 분류: Inputs (입력과 선택)
- 문서: https://ui.kjun.dev/components/slider?platform=react
- 다른 이름: 슬라이더, 값 조절, 연속 값
- 쓰임: 설정 폼

## 동작과 책임

value는 소비자 상태입니다. 변경 중 값과 조작 완료를 구분해 연결합니다.

## 상태·크기

6px 트랙과 20px 테두리 손잡이를 사용하며 현재 값까지 구간을 채웁니다. 호버·드래그는 테두리 색, 키보드 포커스는 손잡이 바깥 링으로 표시합니다. min·max·step과 disabled를 지원합니다.

## 플랫폼 차이

웹 키보드와 포인터, Native responder 및 접근성 증감 액션을 지원합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunSlider } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "slider": 40,
    "result": ""
  });
  function commit(value) {
    setState(state => ({ ...state, result: "확정: " + value }));
  }
  return (
    <div>
      <KjunSlider
        value={state.slider}
        onValueChange={value => setState(state => ({ ...state, slider: value }))}
        min={0}
        max={100}
        step={1}
        disabled={false}
        label={"알림 음량"}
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

- `value` · `number` · 필수 — 현재 숫자 값입니다. min~max 범위의 유한한 값을 전달합니다.
- `min` · `number | undefined` · 기본값 `0` — 허용하는 최솟값입니다.
- `max` · `number | undefined` · 기본값 `100` — 허용하는 최댓값입니다.
- `step` · `number | undefined` · 기본값 `1` — 최솟값부터 시작하는 선택 간격입니다. 소수 여섯 자리까지 지원합니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 이 컴포넌트의 사용자 입력 또는 주 행동을 막습니다. 별도 자식 컨트롤의 비활성은 직접 연결합니다.
- `label` · `string | undefined` — 표시하거나 조절하는 값의 목적을 설명하는 라벨입니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨이 부족한 경우 사용할 접근성 이름입니다. ListRow에서는 누르는 행·링크 행의 이름이 되며, 금액처럼 화면 낭독기가 함께 읽어야 할 값을 넣습니다.
- `showValue` · `boolean | undefined` — 값 출력을 표시합니다. false여도 숫자 값·키보드 조작·접근성 이름은 유지합니다. label도 없으면 빈 캡션 영역을 만들지 않습니다.
- `formatValue` · `((value: number) => string) | undefined` — 각 손잡이의 숫자를 표시 문자열로 바꿉니다.
- `marks` · `boolean | { value: number; label?: string }[]` — 트랙 위 눈금입니다.
- `size` · `"sm" | "md"` · 기본값 `"md"` — sm은 12px 라벨·값, 4px 트랙, 16px 손잡이입니다. 누름 영역은 크기와 상관없이 44px입니다.
- `orientation` · `"horizontal" | "vertical"` · 기본값 `"horizontal"` — 트랙 방향입니다.
- `length` · `number` · 기본값 `160` — 세로 슬라이더의 트랙 길이(px)입니다. 가로 슬라이더는 부모 폭을 채우므로 무시합니다.
- `valueLabel` · `"off" | "drag" | "always"` · 기본값 `"off"` — 손잡이 위 말풍선에 값을 보여 줄 때를 정합니다.
- `fillOrigin` · `number` — 채움이 min 대신 이 값에서 시작합니다. −50~50 같은 양방향 값에 쓰며, 기준점에 세로 눈금을 함께 그립니다. min과 max 사이일 때만 적용됩니다.
- `name` · `string` — 폼 제출 이름입니다. 숨은 input으로 값을 보내며, RangeSlider는 같은 이름으로 시작·끝 두 값을 보냅니다.
- `id` · `string` — 루트 그룹의 id입니다.
- `className` · `string` — 루트(kjun-slider)에 더할 클래스입니다. 크기는 size·length로 정하세요.
- `style` · `CSSProperties | undefined` — 루트에 더할 스타일입니다. 폭과 바깥 여백 정도만 바꾸세요.
- `onValueChange` · `((value: number) => void) | undefined` — 값 변경을 소비자에게 요청합니다.
- `onChangeCommit` · `((value: number) => void) | undefined` — 변경 조작이 완료됐음을 알립니다.

## 상태 소유

- value는 소비자 상태입니다. 변경 중 값과 조작 완료를 구분해 연결합니다.
- 웹 키보드와 포인터, Native responder 및 접근성 증감 액션을 지원합니다.
