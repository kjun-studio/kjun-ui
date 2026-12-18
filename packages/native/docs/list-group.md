# KjunListGroup

목록 섹션 여러 개를 같은 간격과 모서리 규칙으로 쌓는 묶음입니다.

- 분류: Data Display (데이터 표현)
- 문서: https://ui.kjun.dev/components/list-group?platform=native
- 다른 이름: 목록 묶음, 섹션 묶음
- 쓰임: 설정 화면

## 동작과 책임

섹션 배치만 맡으며 선택·정렬·요청 상태를 소유하지 않습니다.

## 상태·크기

inset은 행을 둥근(lg) 카드로 묶고 24px 띄우며, 제목·설명·actions·footer는 카드 밖에 둡니다. 카드는 윤곽선 없이 면 색만 쓰므로 카드 경계를 보이려면 앱이 background와 surface를 다르게 주세요. flush는 직각 섹션을 8px 간격으로 쌓습니다. 섹션의 radius를 직접 주면 그 값을 따릅니다.

## 플랫폼 차이

웹은 div, Native는 View로 구성하고 같은 간격 토큰을 씁니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunListRow, KjunListSection, KjunBadge, KjunListGroup } from "@kjun-ui/native";
import { Text, View } from "react-native";

export default function Example() {
  const [state, setState] = useState({
    "result": "",
    "push": true
  });
  function openProfile() {
    setState(state => ({ ...state, result: "프로필 열기" }));
  }
  return (
    <View>
      <KjunListGroup>
        <KjunListSection title={"계정"}>
          <KjunListRow title={"프로필"} chevron={true} onPress={openProfile} trailing={<>
            <Text>{"김하늘"}</Text>
          </>} />
        </KjunListSection>
        <KjunListSection title={"알림"} footer={<>
          <Text>{"푸시 알림은 이 기기에서만 적용됩니다."}</Text>
        </>}>
          <KjunListRow
            title={"푸시 알림"}
            checked={state.push}
            onCheckedChange={value => setState(state => ({ ...state, push: value }))} />
        </KjunListSection>
        <KjunListSection title={"연결된 기기"} badge={<>
          <KjunBadge count={2} />
        </>}>
          <KjunListRow title={"이 휴대폰"} icon={"device-mobile"} trailing={<>
            <Text>{"방금 전"}</Text>
          </>} />
          <KjunListRow title={"사무실 노트북"} icon={"device-laptop"} trailing={<>
            <Text>{"어제"}</Text>
          </>} />
        </KjunListSection>
      </KjunListGroup>
      <Text>
        {state.result}
      </Text>
    </View>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `style` · `StyleProp<ViewStyle>` — 루트 View에 더할 스타일입니다. 바깥 여백이나 폭 제한에 쓰세요.
- `testID` · `string` — 테스트에서 루트 View를 찾는 ID입니다.
- `variant` · `"inset" | "flush" | "open"` · 기본값 `"inset"` — 섹션을 쌓는 모양입니다.
- `children` · `ReactNode` · 필수 — 영역 안에 배치할 소비자 콘텐츠입니다.

## 상태 소유

- 섹션 배치만 맡으며 선택·정렬·요청 상태를 소유하지 않습니다.
- 웹은 div, Native는 View로 구성하고 같은 간격 토큰을 씁니다.
