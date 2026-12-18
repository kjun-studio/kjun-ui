# KjunDropdownItem

메뉴의 실행·선택·비활성·위험 액션을 표현합니다.

- 분류: Actions (실행과 작업)
- 문서: https://ui.kjun.dev/components/dropdown-item?platform=react
- 다른 이름: 메뉴 항목

## 동작과 책임

Dropdown 안에서 행동 하나를 제공합니다. disabled는 실행을 막고, selected(하나만 고르는 항목)와 checked(켜고 끄는 항목)는 앞쪽 열의 체크 표시와 읽히는 역할만 제어합니다. description은 둘째 줄 설명, shortcut은 끝에 보이는 단축키 안내이며 키 연결은 소비자가 합니다.

## 상태·크기

기본·위험 액션, 선택·미선택, 비활성 상태를 구분합니다. 비활성은 비활성 글자색으로, 위험 항목 hover는 위험 색의 옅은 면으로 표시합니다. 아이콘이나 체크가 있는 항목이 하나라도 있으면 나머지 항목의 라벨도 같은 시작선에 맞춥니다. 활성 항목을 실행하면 액션 후 메뉴를 닫습니다.

## 플랫폼 차이

Vue click, React onClick, Native onPress를 사용합니다. Vue·React textValue는 문자 탐색에 사용하며 Native에는 이 prop이 없습니다.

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

## Props

- `id` · `string | undefined` — 기본 요소 또는 연결할 필드의 식별자입니다.
- `variant` · `"danger" | "default" | undefined` · 기본값 `"default"` — 시각적 강조 방식을 선택합니다. 허용값은 타입을 따릅니다.
- `icon` · `string | undefined` — 콘텐츠와 함께 표시할 아이콘 이름입니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 사용자 입력·선택·실행을 막는 비활성 상태입니다.
- `selected` · `boolean | null | undefined` · 기본값 `null` — 하나만 고르는 항목의 선택 여부입니다. 앞쪽 열에 체크를 그리고 radio 메뉴 항목으로 읽힙니다. null이면 일반 행동 항목입니다.
- `checked` · `boolean | null | undefined` · 기본값 `null` — 켜고 끄는 항목의 상태입니다. 앞쪽 열에 체크를 그리고 checkbox 메뉴 항목으로 읽힙니다. null이면 일반 행동 항목입니다.
- `description` · `string | undefined` — 라벨 아래 둘째 줄 설명입니다. 12px 보조색으로 보입니다.
- `shortcut` · `string | undefined` — 끝에 보이는 단축키 안내(예: ⌘D)입니다. 웹은 aria-keyshortcuts로도 알립니다. 실제 키 연결은 소비자가 합니다. Native는 Native Web에서만 보입니다.
- `textValue` · `string | undefined` — 메뉴 항목의 문자 검색과 접근성에 사용할 문자열입니다.
- `keepOpen` · `boolean | undefined` · 기본값 `false` — 고른 뒤에도 메뉴를 닫지 않습니다. 여러 번 켜고 끄는 checked 항목에 씁니다.
- `value` · `string | undefined` — value가 있는 KjunDropdownSection 안에서 이 항목이 나타내는 값입니다. 묶음의 value와 같으면 선택된 항목으로 그립니다. 묶음 밖에서는 쓰지 않습니다.
- `href` · `string | undefined` — 항목을 링크로 만듭니다. 고르면 브라우저가 이 주소로 이동하고 메뉴는 닫힙니다.
- `target` · `string | undefined` — href 링크를 열 대상입니다(예: _blank).
- `children` · `ReactNode` · 필수 — 기본 콘텐츠 영역에 배치할 요소입니다.
- `onClick` · `(() => void) | undefined` — 기본 웹 요소의 클릭 이벤트를 전달합니다.
