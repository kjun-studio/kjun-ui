# KjunDropdown

트리거를 기준으로 작업 메뉴를 엽니다.

- 분류: Actions (실행과 작업)
- 문서: https://ui.kjun.dev/components/dropdown?platform=native
- 다른 이름: 드롭다운, 작업 메뉴

## 동작과 책임

트리거와 메뉴 항목을 묶고 내부 열림 상태를 관리합니다. 항목의 실제 업무는 각 DropdownItem의 행동에 연결합니다.

## 상태·크기

열림·닫힘·비활성과 항목별 선택 상태를 구분합니다. 마우스로 열면 아무 항목도 칠하지 않고, 키보드로 열면 첫 항목에 포커스합니다. 현재 항목은 링 없이 배경 면 하나로 표시합니다. 항목 행은 40px(density=compact는 32px, 터치는 44px)이며 메뉴는 1px 테두리와 떠 있는 그림자를 둡니다. 항목 실행·바깥 클릭·Escape로 닫고 트리거 포커스를 복원합니다.

## 플랫폼 차이

Vue trigger 슬롯과 React·Native trigger prop을 사용합니다. 웹은 방향키·문자 탐색과 →(하위 메뉴 열기)·←(돌아가기)를 제공하고 Native는 Modal 메뉴를 사용합니다. Native의 density=compact는 마우스 같은 정밀한 포인터에서만 적용됩니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunDropdownItem, KjunDropdownDivider, KjunButton, KjunDropdown } from "@kjun-ui/native";
import { Text, View } from "react-native";

export default function Example() {
  const [state, setState] = useState({
    "result": ""
  });
  function selectFirst() {
    setState(state => ({ ...state, result: "첫 항목 선택" }));
  }
  function selectLast() {
    setState(state => ({ ...state, result: "마지막 항목 선택" }));
  }
  return (
    <View>
      <KjunDropdown disabled={false} trigger={<>
        <KjunButton>
          <Text>{"메뉴 열기"}</Text>
        </KjunButton>
      </>}>
        <KjunDropdownItem disabled={false} onPress={selectFirst}>
          <Text>{"첫 항목"}</Text>
        </KjunDropdownItem>
        <KjunDropdownDivider />
        <KjunDropdownItem disabled={true}>
          <Text>{"비활성 항목"}</Text>
        </KjunDropdownItem>
        <KjunDropdownItem variant={"danger"} onPress={selectLast}>
          <Text>{"마지막 항목"}</Text>
        </KjunDropdownItem>
      </KjunDropdown>
      <Text>
        {state.result}
      </Text>
    </View>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `open` · `boolean | undefined` — 표시 상태를 제어합니다. 생략하면 내부 상태를 사용합니다. 주면 onOpenChange에서 값을 바꿔야 열리고 닫힙니다. disabled 또는 로딩 중인 트리거는 열리지 않습니다.
- `onOpenChange` · `((open: boolean) => void) | undefined` — 열기·닫기 요청입니다. onOpen·onClose는 실제 표시 전환을 알립니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 사용자 입력·선택·실행을 막는 비활성 상태입니다.
- `placement` · `"top-start" | "top-end" | "bottom-start" | "bottom-end" | undefined` · 기본값 `"bottom-start"` — 트리거에 대한 팝업·도움말의 선호 위치입니다.
- `menuId` · `string | undefined` — 접근성 연결에 사용할 메뉴 식별자입니다.
- `triggerId` · `string | undefined` — 트리거 버튼의 id(nativeID)입니다. Native Web은 이 id로 메뉴 이름을 연결합니다(aria-labelledby). 생략하면 트리거의 라벨을 메뉴 이름으로 씁니다.
- `density` · `"compact" | "comfortable" | undefined` · 기본값 `"comfortable"` — compact는 32px 행으로 표·툴바 같은 데스크톱 화면에 씁니다. 터치 기기는 44px를 유지합니다.
- `trigger` · `ReactNode` · 필수 — 팝업을 열기 위한 트리거 요소 또는 렌더 함수입니다.
- `children` · `ReactNode` · 필수 — 기본 콘텐츠 영역에 배치할 요소입니다.
- `onOpen` · `(() => void) | undefined` — 메뉴가 열리는 행동을 통지합니다.
- `onClose` · `(() => void) | undefined` — 닫기 행동 또는 메뉴 닫힘을 통지합니다.
