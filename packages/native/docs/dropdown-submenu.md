# KjunDropdownSubmenu

자기 항목을 메뉴 자리에 펼치는 하위 메뉴 행입니다.

- 분류: Actions (실행과 작업)
- 문서: https://ui.kjun.dev/components/dropdown-submenu?platform=native
- 다른 이름: 하위 메뉴, 서브메뉴

## 동작과 책임

행을 누르면(웹은 →도) 메뉴가 하위 항목으로 바뀌고, 맨 위의 돌아가기 행이나 ←로 이전 메뉴로 돌아갑니다. 하위 항목을 실행하면 메뉴 전체가 닫힙니다.

## 상태·크기

끝에 › 표시를 둡니다. 하위 메뉴의 첫 행은 ‹와 굵은 라벨의 돌아가기 행입니다. disabled면 열 수 없습니다.

## 플랫폼 차이

세 플랫폼 모두 같은 자리 바꿈 방식입니다. 옆으로 펼쳐지는 메뉴는 쓰지 않아 좁은 화면과 Native에서도 같게 동작합니다.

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

- `id` · `string | undefined` — 하위 메뉴를 구분하는 안정적인 키입니다. 생략하면 label을 씁니다. 같은 단계에 라벨이 같은 하위 메뉴가 둘 이상이면 각각 id를 주세요. 주지 않으면 둘이 함께 열립니다.
- `label` · `string` · 필수 — 하위 메뉴 행과 돌아가기 행의 라벨입니다.
- `icon` · `string | undefined` — 하위 메뉴 행 앞쪽 열의 아이콘 이름입니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 하위 메뉴를 열 수 없게 합니다.
- `children` · `ReactNode` · 필수 — 하위 메뉴에서 보일 KjunDropdownItem·KjunDropdownSection입니다.
