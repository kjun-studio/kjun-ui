# KjunBadge

짧은 상태명과 의미를 작은 표시로 전달합니다.

- 분류: Data Display (데이터 표현)
- 문서: https://ui.kjun.dev/components/badge?platform=native
- 다른 이름: 배지, 뱃지, 상태 표시

## 동작과 책임

짧은 상태명을 콘텐츠로 넣고 variant·size·dot으로 강조합니다. 자체 선택이나 닫기 행동을 제공하지 않습니다.

## 상태·크기

크기와 의미 색상, dot 표시를 조합합니다. 자체 상태 변경 없이 전달한 콘텐츠를 표시합니다.

## 플랫폼 차이

Vue default 슬롯, React·Native children으로 문구를 전달합니다. React HTML 속성과 Native style은 각 기본 요소에 적용됩니다.

## 기본 사용법

```jsx
import { KjunBadge } from "@kjun-ui/native";
import { Text, View } from "react-native";

export default function Example() {
  return (
    <View>
      <KjunBadge variant={"default"} dot={true}>
        <Text>{"default"}</Text>
      </KjunBadge>
      <KjunBadge variant={"primary"} dot={true}>
        <Text>{"primary"}</Text>
      </KjunBadge>
      <KjunBadge variant={"success"} dot={true}>
        <Text>{"success"}</Text>
      </KjunBadge>
      <KjunBadge variant={"warning"} dot={true}>
        <Text>{"warning"}</Text>
      </KjunBadge>
      <KjunBadge variant={"danger"} dot={true}>
        <Text>{"danger"}</Text>
      </KjunBadge>
      <KjunBadge variant={"price-up"} dot={true}>
        <Text>{"price-up"}</Text>
      </KjunBadge>
      <KjunBadge variant={"price-down"} dot={true}>
        <Text>{"price-down"}</Text>
      </KjunBadge>
    </View>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다. 이 예제는 금융 색상 역할 연결(README.md)도 필요합니다.

## Props

- `variant` · `"secondary" | "default" | SemanticTone | "price-up" | "price-down" | undefined` — 시각적 강조 방식을 선택합니다. 허용값은 타입을 따릅니다.
- `size` · `DisplaySize | undefined` — 이 컴포넌트의 크기 규격을 선택합니다.
- `dot` · `boolean | undefined` — 글자 앞에 톤 색 점을 그립니다. 글자 없이 점만 주면 채움과 여백 없이 8px 점만 그리므로 label로 뜻을 함께 주세요.
- `count` · `number | undefined` — children 대신 보일 숫자입니다. max보다 크면 "99+"처럼 보이고, 0 이하면 배지를 그리지 않습니다. 숫자 배지는 내비게이션 배지처럼 완전한 알약이고 최소 폭이 높이와 같아 한 자리 수는 원으로 그립니다.
- `max` · `number | undefined` · 기본값 `99` — 전부 보여 줄 가장 큰 숫자입니다. 넘으면 max+로 보입니다.
- `label` · `string | undefined` — 화면 낭독기가 읽을 배지의 뜻입니다(예: 읽지 않은 알림 3개). 주면 그린 글자는 낭독기에서 숨깁니다. 점만 있는 배지에는 꼭 주세요.
- `accessibilityLabel` · `string | undefined` — Native 전용 별칭입니다. 그린 글자 대신 화면 낭독기가 읽을 이름으로 label과 같은 일을 하며 label보다 우선합니다. 세 플랫폼에 같은 코드를 쓰려면 label을 쓰세요.
- `testID` · `string | undefined` — 테스트에서 배지를 찾는 ID입니다.
- `children` · `ReactNode` — 기본 콘텐츠 영역에 배치할 요소입니다.
- `style` · `StyleProp<ViewStyle>` — 기본 요소에 추가할 플랫폼 스타일입니다.
