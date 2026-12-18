# KjunScrollFade

가로나 세로로 긴 콘텐츠의 스크롤 영역을 구성합니다.

- 분류: Layout (화면과 영역 구성)
- 문서: https://ui.kjun.dev/components/scroll-fade?platform=react
- 다른 이름: 스크롤 페이드, 스크롤 힌트

## 동작과 책임

기본은 가로 스크롤입니다. direction="vertical"이면 위아래로 스크롤하며, 이때는 style이나 class로 높이를 정해야 합니다. 자식 콘텐츠의 선택값이나 조회 상태는 관리하지 않습니다.

## 상태·크기

가로 콘텐츠의 스크롤 위치를 유지합니다. 웹은 가장자리 페이드와 가로 넘침을 처리하고 Native는 ScrollView로 터치 스크롤을 제공합니다.

## 플랫폼 차이

웹은 가장자리 페이드를 계산하고 Native는 방향에 맞는 ScrollView·스크롤 표시기를 사용합니다. 웹의 페이드와 같은 그림을 Native에 보장하지 않습니다.

## 기본 사용법

```jsx
import { KjunButton, KjunScrollFade } from "@kjun-ui/react";

export default function Example() {
  return (
    <KjunScrollFade>
      <div>
        <KjunButton variant={"secondary"} size={"sm"}>
          {"항목 1"}
        </KjunButton>
        <KjunButton variant={"secondary"} size={"sm"}>
          {"항목 2"}
        </KjunButton>
        <KjunButton variant={"secondary"} size={"sm"}>
          {"항목 3"}
        </KjunButton>
        <KjunButton variant={"secondary"} size={"sm"}>
          {"항목 4"}
        </KjunButton>
        <KjunButton variant={"secondary"} size={"sm"}>
          {"항목 5"}
        </KjunButton>
        <KjunButton variant={"secondary"} size={"sm"}>
          {"항목 6"}
        </KjunButton>
        <KjunButton variant={"secondary"} size={"sm"}>
          {"항목 7"}
        </KjunButton>
        <KjunButton variant={"secondary"} size={"sm"}>
          {"항목 8"}
        </KjunButton>
        <KjunButton variant={"secondary"} size={"sm"}>
          {"항목 9"}
        </KjunButton>
        <KjunButton variant={"secondary"} size={"sm"}>
          {"항목 10"}
        </KjunButton>
        <KjunButton variant={"secondary"} size={"sm"}>
          {"항목 11"}
        </KjunButton>
        <KjunButton variant={"secondary"} size={"sm"}>
          {"항목 12"}
        </KjunButton>
      </div>
    </KjunScrollFade>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `children` · `ReactNode` — 기본 콘텐츠 영역에 배치할 요소입니다.
- `direction` · `ScrollFadeDirection | undefined` · 기본값 `"horizontal"` — 내용이 스크롤되는 방향입니다. horizontal(기본)은 좌우, vertical은 위아래로 스크롤하며 그 방향의 양 끝을 흐리게 합니다. vertical은 높이(style·class)가 있어야 스크롤됩니다.
- `ariaLabel` · `string | undefined` — 스크롤 영역의 이름입니다. 주면 웹은 초점을 받는 영역(region)이 되어 안에 초점 받을 요소가 없어도 키보드로 스크롤할 수 있습니다.
- `className` · `string | undefined` — 기본 웹 요소에 추가할 CSS 클래스입니다.
- `style` · `CSSProperties | undefined` — 기본 요소에 추가할 플랫폼 스타일입니다.
- `id` · `string | undefined` — 기본 요소 또는 연결할 필드의 식별자입니다.
- `onKeyDown` · `KeyboardEventHandler<HTMLDivElement> | undefined` — 기본 웹 요소의 키보드 이벤트를 전달합니다.
- `onClick` · `MouseEventHandler<HTMLDivElement> | undefined` — 기본 웹 요소의 클릭 이벤트를 전달합니다.
