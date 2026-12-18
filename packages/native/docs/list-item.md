# KjunListItem

ListSection 안에서 행이 아닌 내용(테마 전환 버튼, 안내 문구 등)을 담는 칸입니다.

- 분류: Data Display (데이터 표현)
- 문서: https://ui.kjun.dev/components/list-item?platform=native
- 다른 이름: 목록 칸, 목록 안 내용, List Item 내용

## 동작과 책임

자체 행동·선택 상태가 없습니다. 안에 둔 버튼·Switch 같은 컨트롤의 값과 콜백은 소비자가 연결합니다.

## 상태·크기

가로 여백 16, 위아래 여백은 섹션 density(default·compact)를 따릅니다. 섹션의 divider가 true면 다음 항목과의 사이에 구분선을 그립니다.

## 플랫폼 차이

웹은 li.kjun-list-item, Native는 목록 항목 의미를 가진 View입니다. 행과 같은 시작 여백 16을 쓰고 구분선도 16에서 시작합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunText, KjunListItem, KjunListRow, KjunListSection } from "@kjun-ui/native";
import { Text, View } from "react-native";

export default function Example() {
  const [state, setState] = useState({
    "result": ""
  });
  function openFontSize() {
    setState(state => ({ ...state, result: "글자 크기 열기" }));
  }
  return (
    <View>
      <KjunListSection title={"화면"}>
        <KjunListItem>
          <KjunText tone={"secondary"}>
            <Text>{"화면 테마는 기기 설정을 따릅니다."}</Text>
          </KjunText>
        </KjunListItem>
        <KjunListRow title={"글자 크기"} chevron={true} onPress={openFontSize} />
      </KjunListSection>
      <Text>
        {state.result}
      </Text>
    </View>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `children` · `ReactNode` · 필수 — 영역 안에 배치할 소비자 콘텐츠입니다.

## 상태 소유

- 자체 행동·선택 상태가 없습니다. 안에 둔 버튼·Switch 같은 컨트롤의 값과 콜백은 소비자가 연결합니다.
- 웹은 li.kjun-list-item, Native는 목록 항목 의미를 가진 View입니다. 행과 같은 시작 여백 16을 쓰고 구분선도 16에서 시작합니다.
