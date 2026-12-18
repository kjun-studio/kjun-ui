# KjunAnimatedNumber

값 변경을 숫자 전환으로 표현합니다. formatter와 접두·접미사는 프로젝트가 제공합니다.

- 분류: Data Display (데이터 표현)
- 문서: https://ui.kjun.dev/components/animated-number?platform=native
- 다른 이름: 숫자 애니메이션

## 동작과 책임

value는 표시할 값이며 직접 편집하지 않습니다. 숫자 포맷만 formatter에 위임하고 값 계산·갱신은 소비자가 합니다.

## 상태·크기

animated=false 또는 동작 줄이기 설정에서는 값을 즉시 표시합니다. fromPrevious는 첫 렌더에서 현재 값을 표시하고 이후 변경을 이전 값부터 전환합니다. 문자열 값은 그대로 표시합니다.

## 플랫폼 차이

세 플랫폼 모두 formatter 함수로 표시를 바꿉니다. Vue·React는 class(className), Native는 style로 바깥 표시를 꾸밉니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunAnimatedNumber, KjunButton } from "@kjun-ui/native";
import { Text, View } from "react-native";

export default function Example() {
  const [state, setState] = useState({
    "number": 1234567
  });
  function increase() {
    setState(state => ({ ...state, number: state.number + 123 }));
  }
  return (
    <View>
      <KjunAnimatedNumber value={state.number} suffix={"원"} fromPrevious={true} />
      <KjunButton onPress={increase}>
        <Text>{"숫자 변경"}</Text>
      </KjunButton>
    </View>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `value` · `string | number` · 필수 — 표시·계산에 사용할 숫자 값입니다. 입력 편집이나 변경 통지는 제공하지 않습니다.
- `decimals` · `number | undefined` · 기본값 `0` — 기본 숫자 형식의 소수 자릿수입니다.
- `prefix` · `string | undefined` · 기본값 `""` — 값이나 입력 앞에 배치할 내용입니다.
- `suffix` · `string | undefined` · 기본값 `""` — 값이나 입력 뒤에 배치할 내용입니다.
- `animated` · `boolean | undefined` · 기본값 `true` — 표시 값 또는 스켈레톤의 애니메이션을 사용합니다.
- `fromPrevious` · `boolean | undefined` · 기본값 `false` — 값이 바뀌면 이전 값에서 새 값으로 애니메이션을 시작합니다.
- `formatter` · `((value: number) => string) | undefined` — 현재 숫자·표시 값을 문자열로 변환하는 함수입니다.
- `style` · `StyleProp<TextStyle>` — 기본 요소에 추가할 플랫폼 스타일입니다.
