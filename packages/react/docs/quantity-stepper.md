# KjunQuantityStepper

직접 입력과 증감 버튼으로 수량을 조절합니다.

- 분류: Inputs (입력과 선택)
- 문서: https://ui.kjun.dev/components/quantity-stepper?platform=react
- 다른 이름: 수량, 스테퍼, 소수 입력, 증감
- 쓰임: 설정 폼

## 동작과 책임

문자열 초안은 내부 상태이며 Enter·blur에서 숫자로 확정합니다. 값과 검증 결과는 소비자가 관리합니다.

## 상태·크기

증감 버튼과 숫자 입력은 하나의 배경을 공유하는 칸으로 나뉩니다. 숫자 입력의 포커스와 오류는 전체 영역에, 버튼 포커스는 해당 버튼에 표시합니다. precision 0~6자리에서 반올림한 뒤 범위로 제한합니다. 잘못된 입력은 마지막 확정값으로 돌아갑니다. step은 버튼 증감 단위입니다.

## 플랫폼 차이

웹 한글 입력 조합 중에는 확정하지 않습니다. Native 키보드와 입력 방식은 실제 기기에서 별도 검증해야 합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunQuantityStepper, KjunFormGroup } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "quantity": 2,
    "result": ""
  });
  function commit(value) {
    setState(state => ({ ...state, result: "확정: " + value }));
  }
  function invalid(draft) {
    setState(state => ({ ...state, result: "잘못된 수량: " + draft }));
  }
  return (
    <div>
      <div style={{
        "width": "360px",
        "maxWidth": "100%"
      }}>
        <KjunFormGroup label={"주문 수량"} error={""}>
          <KjunQuantityStepper
            value={state.quantity}
            onValueChange={value => setState(state => ({ ...state, quantity: value }))}
            min={0}
            max={10}
            step={1}
            precision={0}
            disabled={false}
            error={false}
            size={"md"}
            block={false}
            onChangeCommit={commit}
            onInvalidInput={invalid} />
        </KjunFormGroup>
      </div>
      <output>
        {state.result}
      </output>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `value` · `number` · 필수 — 확정된 숫자 값입니다. 편집 중 문자열과 구분하며 소수 자릿수는 precision 이하여야 합니다. 범위 밖 값(재고가 줄어든 장바구니 수량)은 오류로 표시하되 버튼·입력은 그대로 쓸 수 있고, 누르거나 확정하면 범위 안으로 맞춥니다.
- `min` · `number | undefined` · 기본값 `0` — 허용하는 최솟값입니다.
- `max` · `number | undefined` — 허용하는 최댓값입니다.
- `step` · `number | undefined` · 기본값 `1` — 버튼과 방향키의 증감 단위입니다. 버튼을 길게 누르면 0.4초 뒤부터 0.1초마다 반복하고 범위 끝에서 멈춥니다. 직접 입력은 배수로 강제하지 않습니다.
- `precision` · `number | undefined` · 기본값 `0` — 수량의 소수 자릿수입니다. 0~6의 정수를 받습니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 이 컴포넌트의 사용자 입력 또는 주 행동을 막습니다. 별도 자식 컨트롤의 비활성은 직접 연결합니다.
- `error` · `boolean | undefined` · 기본값 `false` — 입력 영역을 오류로 표현합니다. 검증과 오류 설명은 소비자가 제공합니다.
- `size` · `"sm" | "md" | "lg" | undefined` · 기본값 `"md"` — 공개된 크기 중 하나를 선택합니다. Native 상호작용 영역은 최소 터치 크기를 확보합니다.
- `block` · `boolean | undefined` · 기본값 `false` — 부모의 전체 너비를 채우고 중앙 숫자 입력을 확장합니다. 기본값 false는 80px 입력과 정사각형 증감 버튼으로 구성합니다.
- `id` · `string | undefined` — 실제 숫자 입력의 ID입니다. 외부 라벨과 명시적으로 연결할 때 사용합니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨이 부족한 경우 사용할 접근성 이름입니다. ListRow에서는 누르는 행·링크 행의 이름이 되며, 금액처럼 화면 낭독기가 함께 읽어야 할 값을 넣습니다.
- `name` · `string | undefined` — 폼 제출용 숨은 input의 이름입니다. 확정된 value를 제출하고, 비활성이면 제출하지 않습니다.
- `onValueChange` · `((value: number) => void) | undefined` — 값 변경을 소비자에게 요청합니다.
- `onChangeCommit` · `((value: number) => void) | undefined` — 변경 조작이 완료됐음을 알립니다.
- `onInvalidInput` · `((draft: string) => void) | undefined` — 숫자로 확정할 수 없는 입력을 알립니다.

## 상태 소유

- 문자열 초안은 내부 상태이며 Enter·blur에서 숫자로 확정합니다. 값과 검증 결과는 소비자가 관리합니다.
- 웹 한글 입력 조합 중에는 확정하지 않습니다. Native 키보드와 입력 방식은 실제 기기에서 별도 검증해야 합니다.
