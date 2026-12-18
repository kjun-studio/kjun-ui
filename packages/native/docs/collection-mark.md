# KjunCollectionMark

즐겨찾기·관심 여부를 표시합니다. 변경 액션은 IconToggle을 사용합니다.

- 분류: Finance (금융 데이터 표현)
- 문서: https://ui.kjun.dev/components/collection-mark?platform=native
- 다른 이름: 컬렉션 표시
- 쓰임: 자산 목록

## 동작과 책임

kind는 favorite·interest의 종류이고 active는 현재 등록 여부입니다. 표시 전용이며 변경 행동은 IconToggle로 제공합니다.

## 상태·크기

kind는 favorite 또는 interest이며 active로 채움과 선택 색상을 바꿉니다. 변경 이벤트는 없습니다.

## 플랫폼 차이

세 플랫폼 모두 kind·active·size를 받습니다.

## 기본 사용법

```jsx
import { KjunCollectionMark } from "@kjun-ui/native";
import { View } from "react-native";

export default function Example() {
  return (
    <View>
      <KjunCollectionMark kind={"favorite"} active={true} />
      <KjunCollectionMark kind={"interest"} active={true} />
    </View>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다. 이 예제는 금융 색상 역할 연결(README.md)도 필요합니다.

## Props

- `kind` · `"favorite" | "interest"` · 필수 — 표시 종류를 지정합니다. 허용값은 해당 컴포넌트 타입을 따릅니다.
- `active` · `boolean | undefined` · 기본값 `false` — 등록·관심 여부를 표시합니다. 이 컴포넌트는 변경 행동을 제공하지 않습니다.
- `size` · `"sm" | "md" | "lg" | undefined` · 기본값 `"md"` — 이 컴포넌트의 크기 규격을 선택합니다.
- `label` · `string | undefined` · 기본값 `"즐겨찾기" · "관심"` — 켜진 표시를 화면 낭독기가 읽는 이름입니다. 생략하면 kind에 따라 메시지의 favoriteMark·interestMark를 씁니다. 꺼진 표시는 그림으로만 두고 읽지 않습니다.
