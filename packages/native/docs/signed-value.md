# KjunSignedValue

양수·음수·중립의 의미를 숫자 부호와 역할 색상으로 표시합니다.

- 분류: Finance (금융 데이터 표현)
- 문서: https://ui.kjun.dev/components/signed-value?platform=native
- 다른 이름: 부호 수치, 등락, 손익
- 쓰임: 자산 목록

## 동작과 책임

숫자와 표시 단위·부호 규칙을 연결합니다. 값 계산과 stale 판정은 소비자 책임이며 formatter는 표시 변환에만 사용합니다.

## 상태·크기

양수·음수·중립을 부호와 역할 색상으로 구분합니다. loading·미지정 값·stale 상태를 별도로 표시합니다. format="percent"는 값을 보이는 그대로 표시합니다(2.35는 +2.35%).

## 플랫폼 차이

세 플랫폼에서 format·decimals의 단위 계약과 formatter 함수를 공유합니다.

## 기본 사용법

```jsx
import { KjunSignedValue } from "@kjun-ui/native";
import { View } from "react-native";

export default function Example() {
  return (
    <View>
      <KjunSignedValue value={-1.25} format={"percent"} loading={false} stale={false} />
      <KjunSignedValue value={0} format={"percent"} loading={false} stale={false} />
      <KjunSignedValue value={2.35} format={"percent"} loading={false} stale={false} />
    </View>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다. 이 예제는 금융 색상 역할 연결(README.md)도 필요합니다.

## Props

- `value` · `string | number | null | undefined` — 표시·계산에 사용할 숫자 값입니다. 입력 편집이나 변경 통지는 제공하지 않습니다.
- `format` · `"number" | "percent" | undefined` · 기본값 `"number"` — 표시 형식입니다. percent는 값을 보이는 그대로 퍼센트로 표시합니다(2.35 → +2.35%). 비율(0.0235)을 가진 곳은 value * 100으로 넘기세요.
- `decimals` · `number | undefined` · 기본값 `2` — 기본 숫자 형식의 소수 자릿수입니다.
- `prefix` · `string | undefined` · 기본값 `""` — 값이나 입력 앞에 배치할 내용입니다.
- `suffix` · `string | undefined` · 기본값 `""` — 값이나 입력 뒤에 배치할 내용입니다.
- `showSign` · `boolean | undefined` · 기본값 `true` — 양수 값에도 부호를 표시합니다.
- `tone` · `"pill" | "plain" | undefined` · 기본값 `"plain"` — 컴포넌트의 의미·배경 강조 방식을 선택합니다.
- `loading` · `boolean | undefined` · 기본값 `false` — 진행 중인 작업을 표시합니다. 실제 작업의 시작·완료는 소비자가 관리합니다.
- `stale` · `boolean | undefined` · 기본값 `false` — 현재 값이 오래된 상태임을 표시합니다. 시간 판정은 소비자가 담당합니다.
- `formatter` · `((value: number) => string) | undefined` — 현재 숫자·표시 값을 문자열로 변환하는 함수입니다.
