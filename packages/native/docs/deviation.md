# KjunDeviation

기준과의 편차를 숫자 또는 신호로 표시합니다.

- 분류: Finance (금융 데이터 표현)
- 문서: https://ui.kjun.dev/components/deviation?platform=native
- 다른 이름: 편차, 차이
- 쓰임: 자산 목록

## 동작과 책임

기준 대비 편차를 value에 퍼센트 단위로 전달합니다. 편차 계산과 기준 데이터 선택은 소비자가 합니다.

## 상태·크기

value는 퍼센트 단위입니다. 예를 들어 2.35는 2.35%로 표시합니다. 값이 없으면 대시를 표시하며, 0 부근은 중립이고 signalThreshold를 넘는 편차를 신호로 구분합니다.

## 플랫폼 차이

세 플랫폼 모두 formatter 함수를 받을 수 있고, 생략하면 decimals로 기본 포맷합니다.

## 기본 사용법

```jsx
import { KjunDeviation } from "@kjun-ui/native";
import { View } from "react-native";

export default function Example() {
  return (
    <View>
      <KjunDeviation value={-1.25} variant={"badge"} />
      <KjunDeviation value={0} variant={"badge"} />
      <KjunDeviation value={2.35} variant={"badge"} />
    </View>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다. 이 예제는 금융 색상 역할 연결(README.md)도 필요합니다.

## Props

- `value` · `number | null | undefined` — 표시·계산에 사용할 숫자 값입니다. 입력 편집이나 변경 통지는 제공하지 않습니다.
- `variant` · `"text" | "pill" | "badge" | undefined` · 기본값 `"pill"` — 시각적 강조 방식을 선택합니다. 허용값은 타입을 따릅니다.
- `signalThreshold` · `number | undefined` · 기본값 `1` — 괴리율 신호를 강조할 절댓값 기준입니다.
- `decimals` · `number | undefined` · 기본값 `2` — 기본 숫자 형식의 소수 자릿수입니다.
- `formatter` · `((value: number) => string) | undefined` — 현재 숫자·표시 값을 문자열로 변환하는 함수입니다.
