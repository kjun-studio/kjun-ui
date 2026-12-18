# KjunEmpty

결과가 없는 이유와 사용자가 실행할 다음 행동을 설명합니다.

- 분류: Data Display (데이터 표현)
- 문서: https://ui.kjun.dev/components/empty?platform=react
- 다른 이름: 빈 상태, 빈 결과, 데이터 없음
- 쓰임: 검색 필터, 조회 실패

## 동작과 책임

빈 결과의 text·description·icon을 표시합니다. 행동이 필요하면 콘텐츠 영역에 별도 버튼과 처리 함수를 배치합니다. 버튼 여러 개는 8px 간격으로 한 줄에 놓이고, 화면 너비 640px 이하에서는 넣은 순서대로 한 줄에 하나씩 쌓입니다. 카드·목록 안에서는 size="sm"과 secondary 버튼을 권장합니다. 검색·필터 직후 비었다면 live="polite"로 알리고, 페이지의 유일한 내용이면 headingLevel로 제목 구조에 넣습니다.

## 상태·크기

데이터가 없을 때 제목·설명·아이콘과 선택적 액션을 표시합니다. 조회 요청이나 재시도는 액션 이벤트를 받는 프로젝트가 처리합니다.

## 플랫폼 차이

Vue는 default 슬롯, React·Native는 children으로 행동 영역을 구성합니다. Empty 자체에는 재시도 콜백이 없습니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunButton, KjunEmpty } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "result": ""
  });
  function add() {
    setState(state => ({ ...state, result: "추가 요청" }));
  }
  return (
    <div>
      <KjunEmpty text={"항목이 없습니다"} description={"조건을 바꾸거나 새 항목을 추가하세요."} icon={"search"}>
        <KjunButton onClick={add}>
          {"추가"}
        </KjunButton>
      </KjunEmpty>
      <output>
        {state.result}
      </output>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `text` · `string | undefined` — 표시할 문구입니다.
- `description` · `ReactNode` — 비어 있는 이유와 다음 행동입니다. 문자열은 14px/20px 보조색 본문으로 그리고, 링크나 강조가 필요하면 노드를 넣습니다.
- `icon` · `string | ReactElement<unknown, string | JSXElementConstructor<any>> | undefined` — 아이콘 이름이면 tertiary 색의 1.5px 선 아이콘으로 그립니다. 일러스트나 다른 크기의 아이콘은 요소를 직접 넣습니다(색·선 굵기는 넣은 요소가 정합니다).
- `size` · `EmptySize | undefined` · 기본값 `"md"` — md는 페이지·패널용(위아래 32px, 32px 아이콘, 16px 제목), sm은 카드·목록 안용(위아래 24px, 24px 아이콘, 14px 제목)입니다. 설명은 두 크기 모두 14px/20px 본문이고, 아이콘 선은 크기와 관계없이 1.5px입니다.
- `headingLevel` · `false | 2 | 3 | 4 | 5 | 6 | undefined` · 기본값 `false` — 제목을 h2–h6로 그려 페이지 제목 구조에 넣습니다(Native는 header 역할). false(기본)는 일반 문단입니다. 페이지·패널의 유일한 내용일 때 씁니다.
- `live` · `"polite" | "off" | undefined` · 기본값 `"off"` — polite는 빈 상태가 나타날 때 화면 낭독기에 알립니다(role status). 검색·필터 직후 결과가 비었을 때 씁니다. 기본값 off는 알리지 않습니다.
- `children` · `ReactNode` — 설명 아래 행동 영역입니다. 버튼 여러 개는 8px 간격으로 한 줄에 놓이고, 화면 너비 640px 이하에서는 넣은 순서대로 한 줄에 하나씩 최대 280px 너비로 쌓입니다.
- `autoFocus` · `boolean | undefined` — 마운트 시 기본 요소에 포커스를 요청합니다.
- `className` · `string | undefined` — 기본 웹 요소에 추가할 CSS 클래스입니다.
- `id` · `string | undefined` — 기본 요소 또는 연결할 필드의 식별자입니다.
- `style` · `CSSProperties | undefined` — 기본 요소에 추가할 플랫폼 스타일입니다.
- `onChange` · `ChangeEventHandler<HTMLDivElement, Element> | undefined` — 값 변경 또는 기본 요소의 change 이벤트를 전달합니다. 인자 타입을 확인하세요.
- `onKeyDown` · `KeyboardEventHandler<HTMLDivElement> | undefined` — 기본 웹 요소의 키보드 이벤트를 전달합니다.
- `onClick` · `MouseEventHandler<HTMLDivElement> | undefined` — 기본 웹 요소의 클릭 이벤트를 전달합니다.
