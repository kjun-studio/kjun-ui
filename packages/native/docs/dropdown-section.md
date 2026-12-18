# KjunDropdownSection

메뉴 항목을 작은 제목 아래로 묶습니다.

- 분류: Actions (실행과 작업)
- 문서: https://ui.kjun.dev/components/dropdown-section?platform=native
- 다른 이름: 메뉴 묶음, 메뉴 제목

## 동작과 책임

Dropdown 안에서 관련 항목을 하나의 묶음으로 둡니다. title은 화면에 작은 제목으로 보이고 화면 낭독기에는 묶음 이름으로 읽힙니다.

## 상태·크기

12px 보조색 제목 아래에 항목을 둡니다. 실행·선택·포커스 상태를 가지지 않습니다.

## 플랫폼 차이

세 플랫폼 모두 title과 자식 항목만 받습니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunDropdownItem, KjunDropdownDivider, KjunDropdownSection, KjunDropdownSubmenu, KjunButton, KjunDropdown } from "@kjun-ui/native";
import { Text, View } from "react-native";

export default function Example() {
  const [state, setState] = useState({
    "result": "",
    "sort": "recent"
  });
  function selectFirst() {
    setState(state => ({ ...state, result: "첫 항목 선택" }));
  }
  function selectLast() {
    setState(state => ({ ...state, result: "마지막 항목 선택" }));
  }
  function copyLink() {
    setState(state => ({ ...state, result: "링크 복사" }));
  }
  function shareTeam() {
    setState(state => ({ ...state, result: "팀에 공유" }));
  }
  return (
    <View>
      <KjunDropdown trigger={<>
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
        <KjunDropdownDivider />
        <KjunDropdownSection
          title={"정렬"}
          value={state.sort}
          onValueChange={value => setState(state => ({ ...state, sort: value }))}>
          <KjunDropdownItem value={"recent"}>
            <Text>{"최근 수정순"}</Text>
          </KjunDropdownItem>
          <KjunDropdownItem value={"name"}>
            <Text>{"이름순"}</Text>
          </KjunDropdownItem>
        </KjunDropdownSection>
        <KjunDropdownSubmenu label={"공유"} icon={"send"}>
          <KjunDropdownItem shortcut={"⌘L"} onPress={copyLink}>
            <Text>{"링크 복사"}</Text>
          </KjunDropdownItem>
          <KjunDropdownItem description={"팀원 모두에게 보입니다"} onPress={shareTeam}>
            <Text>{"팀에 공유"}</Text>
          </KjunDropdownItem>
        </KjunDropdownSubmenu>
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

- `title` · `string | undefined` — 묶음 위의 작은 제목입니다. 화면 낭독기에는 묶음 이름으로 읽힙니다.
- `ariaLabel` · `string | undefined` — 제목 없이 묶을 때 화면 낭독기에 알릴 묶음 이름입니다. title이 있으면 title이 이름이 됩니다.
- `value` · `string | null | undefined` — 주면 value가 있는 항목을 한 묶음의 단일 선택으로 만듭니다. value가 같은 항목에 체크를 그리고 radio 메뉴 항목으로 읽힙니다. null이면 아무것도 고르지 않은 상태입니다. 하위 메뉴 안의 항목은 묶음에 들지 않습니다.
- `onValueChange` · `((value: string) => void) | undefined` — 항목을 고르면 그 항목의 value로 호출합니다. 항목의 onPress 뒤에 호출됩니다.
- `children` · `ReactNode` · 필수 — 묶음에 넣을 KjunDropdownItem·KjunDropdownSubmenu입니다.
