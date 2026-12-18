# KjunSpacer

Stack·Inline 안에서 남는 길이를 차지해 뒤에 오는 자식을 끝으로 밉니다.

- 분류: Layout (화면과 영역 구성)
- 문서: https://ui.kjun.dev/components/spacer?platform=native
- 다른 이름: 빈 공간, Spacer, 밀어내기
- 쓰임: 메뉴 위·프로필 아래, 툴바 양 끝 묶음

## 동작과 책임

세로 메뉴에서 주 메뉴는 위에, 프로필과 설정은 아래에 두거나, 툴바에서 제목은 왼쪽에, 버튼 묶음은 오른쪽에 둘 때 두 묶음 사이에 넣습니다. justify="between"과 달리 묶음 안의 간격은 gap 그대로입니다. 남는 길이가 있어야 하므로 세로 Stack에는 높이를 줍니다. 구분선은 Spacer 옆에 그리지 않습니다.

## 상태·크기

크기와 색이 없습니다. 남는 길이가 없으면 0으로 줄고, 앞뒤에는 Stack의 gap이 그대로 놓입니다.

## 플랫폼 차이

웹은 화면 낭독기에서 숨긴 빈 div, Native는 flexGrow 1인 View입니다. Vue 3는 속성을 받지 않고 class·style을 그대로 넘깁니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunText, KjunSpacer, KjunStack, KjunCard, KjunButton, KjunInline } from "@kjun-ui/native";
import { Text, View } from "react-native";

export default function Example() {
  const [state, setState] = useState({
    "result": ""
  });
  function save() {
    setState(state => ({ ...state, result: "저장했습니다" }));
  }
  return (
    <View>
      <KjunStack gap={"md"}>
        <KjunCard surface={"muted"} style={{
          "width": 240
        }}>
          <KjunStack gap={"xs"} style={{
            "height": 168
          }}>
            <KjunText>
              <Text>{"홈"}</Text>
            </KjunText>
            <KjunText>
              <Text>{"자산"}</Text>
            </KjunText>
            <KjunText>
              <Text>{"혜택"}</Text>
            </KjunText>
            <KjunSpacer />
            <KjunText>
              <Text>{"프로필"}</Text>
            </KjunText>
            <KjunText>
              <Text>{"설정"}</Text>
            </KjunText>
          </KjunStack>
        </KjunCard>
        <KjunCard surface={"muted"}>
          <KjunInline gap={"sm"}>
            <KjunText variant={"cardTitle"}>
              <Text>{"프로젝트"}</Text>
            </KjunText>
            <KjunSpacer />
            <KjunButton variant={"secondary"}>
              <Text>{"취소"}</Text>
            </KjunButton>
            <KjunButton onPress={save}>
              <Text>{"저장"}</Text>
            </KjunButton>
          </KjunInline>
        </KjunCard>
      </KjunStack>
      <Text>
        {state.result}
      </Text>
    </View>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `style` · `StyleProp<ViewStyle>` — Native 바깥 스타일입니다. 길이는 Spacer가 남는 공간으로 정하므로 크기를 주지 않습니다.
