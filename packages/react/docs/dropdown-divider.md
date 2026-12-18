# KjunDropdownDivider

메뉴 항목 사이의 구분선을 표시합니다.

- 분류: Actions (실행과 작업)
- 문서: https://ui.kjun.dev/components/dropdown-divider?platform=react
- 다른 이름: 메뉴 구분선

## 동작과 책임

Dropdown 안의 항목 그룹 사이에 시각적 구분선을 배치합니다. 실행·선택·입력 상태를 갖지 않습니다.

## 상태·크기

항목 그룹 사이를 구분하는 장식선입니다. 선택·포커스·입력 상태를 가지지 않습니다.

## 플랫폼 차이

세 플랫폼 모두 공개 전용 prop이 없습니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunDropdownItem, KjunDropdownDivider, KjunButton, KjunDropdown } from "@kjun-ui/react";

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
    <div>
      <KjunDropdown trigger={<>
        <KjunButton>
          {"메뉴 열기"}
        </KjunButton>
      </>}>
        <KjunDropdownItem disabled={false} onClick={selectFirst}>
          {"첫 항목"}
        </KjunDropdownItem>
        <KjunDropdownDivider />
        <KjunDropdownItem disabled={true}>
          {"비활성 항목"}
        </KjunDropdownItem>
        <KjunDropdownItem variant={"danger"} onClick={selectLast}>
          {"마지막 항목"}
        </KjunDropdownItem>
      </KjunDropdown>
      <output>
        {state.result}
      </output>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.
