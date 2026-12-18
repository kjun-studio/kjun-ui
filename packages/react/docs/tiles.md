# KjunTiles

같은 종류의 카드를 같은 폭으로 나열합니다. 열 수와 간격은 화면이 아니라 목록이 놓인 영역의 폭을 따릅니다.

- 분류: Layout (화면과 영역 구성)
- 문서: https://ui.kjun.dev/components/tiles?platform=react
- 다른 이름: 카드 격자, 카드 목록, 타일, Grid, Columns
- 쓰임: 프로젝트 카드 목록, 지표 카드 나열

## 동작과 책임

minItem으로 칸의 최소 폭(sm 160·md 240·lg 320px)을, maxColumns로 넓은 영역의 최대 열 수(2·3·4)를 고릅니다. 칸이 minItem보다 좁아지면 열을 줄이고, 1열에서는 영역 폭까지 줄어듭니다. gap 기본값 auto는 영역 폭이 768px보다 좁으면 16px, 넓으면 24px이고 compact·regular로 고정할 수 있습니다. 자식 하나가 한 칸이며 false·null·빈 문자열과 공백뿐인 문자열은 칸을 만들지 않습니다. 목록 전체가 화면 낭독기에 목록과 항목 수로 읽히므로 화면의 제목을 aria-labelledby로 연결하세요. 목록은 놓인 영역의 폭을 채웁니다. 웹은 가로 flex 행이나 가운데 정렬 열 안에서도 남은 폭을 채우지만, inline-block이나 fit-content처럼 내용으로 폭을 정하는 부모 안에서는 폭이 생기지 않으므로 부모에 폭을 주세요. 칸 폭·간격을 className·style로 바꾸지 말고 minItem·gap 단계를 바꿉니다. 페이지를 본문과 보조 영역으로 나누는 배치나 크기가 서로 다른 카드는 앱 CSS로 만듭니다. 빈 상태와 로딩은 DataState로 감쌉니다.

## 상태·크기

같은 줄의 칸은 가장 높은 칸에 맞춰 늘어나고, 마지막 줄이 덜 차도 칸 폭은 다른 줄과 같습니다. 칸 자체에는 배경·테두리·여백이 없고 모양은 안에 넣은 카드가 정합니다. 기본값은 gap auto, minItem md, maxColumns 4입니다.

## 플랫폼 차이

세 플랫폼 모두 gap·minItem·maxColumns를 사용합니다. 웹은 컨테이너 쿼리와 CSS 그리드로, Native는 목록의 측정 폭으로 같은 열 수와 간격을 계산합니다. 웹은 칸 안의 어떤 요소든 줄의 높이로 늘어나고, Native는 KjunCard만 칸 높이를 채우므로 앱 요소에는 flex: 1을 직접 주세요. Native는 폭을 잴 때까지 목록을 숨기고, 가로 행(flexDirection: row) 안에 넣을 때는 style={{ flex: 1 }}로 남은 폭을 주세요. 이름은 ariaLabel로 정합니다.

## 기본 사용법

```jsx
import { KjunText, KjunCard, KjunTiles } from "@kjun-ui/react";

export default function Example() {
  return (
    <KjunTiles minItem={"md"}>
      <KjunCard title={"모바일 앱 리뉴얼"} surface={"muted"}>
        <KjunText tone={"secondary"}>
          {"진행 중 · 11월 30일 마감"}
        </KjunText>
      </KjunCard>
      <KjunCard title={"파트너 대시보드"} surface={"muted"}>
        <KjunText tone={"secondary"}>
          {"검토 중 · 디자인 시안 3건과 API 문서 정리가 남았습니다"}
        </KjunText>
      </KjunCard>
      <KjunCard title={"온보딩 개선"} surface={"muted"}>
        <KjunText tone={"secondary"}>
          {"진행 중"}
        </KjunText>
      </KjunCard>
      <KjunCard title={"결제 화면 정리"} surface={"muted"}>
        <KjunText tone={"secondary"}>
          {"완료 · 12월 배포"}
        </KjunText>
      </KjunCard>
    </KjunTiles>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `gap` · `TilesGap | undefined` · 기본값 `"auto"` — 칸 사이 가로·세로 간격입니다. compact는 space.stack.md(16px), regular는 space.stack.lg(24px)이고, auto는 목록이 놓인 영역 폭이 768px보다 좁으면 compact, 넓으면 regular입니다.
- `minItem` · `TilesMinItem | undefined` · 기본값 `"md"` — 칸의 최소 폭입니다(sm 160·md 240·lg 320px). 칸이 이보다 좁아지면 열을 줄이고, 1열에서는 영역 폭까지 줄어듭니다.
- `maxColumns` · `TilesMaxColumns | undefined` · 기본값 `4` — 넓은 영역에서도 넘지 않는 최대 열 수(2·3·4)입니다.
- `ref` · `Ref<HTMLDivElement> | undefined` — 목록 루트(div)의 ref입니다. 다른 div 속성(data-*·aria-*·이벤트)도 루트에 그대로 전달됩니다.
- `children` · `ReactNode` — 기본 콘텐츠 영역에 배치할 요소입니다.
- `autoFocus` · `boolean | undefined` — 마운트 시 기본 요소에 포커스를 요청합니다.
- `className` · `string | undefined` — 기본 웹 요소에 추가할 CSS 클래스입니다.
- `id` · `string | undefined` — 기본 요소 또는 연결할 필드의 식별자입니다.
- `style` · `CSSProperties | undefined` — 기본 요소에 추가할 플랫폼 스타일입니다.
- `onChange` · `ChangeEventHandler<HTMLDivElement, Element> | undefined` — 값 변경 또는 기본 요소의 change 이벤트를 전달합니다. 인자 타입을 확인하세요.
- `onKeyDown` · `KeyboardEventHandler<HTMLDivElement> | undefined` — 기본 웹 요소의 키보드 이벤트를 전달합니다.
- `onClick` · `MouseEventHandler<HTMLDivElement> | undefined` — 기본 웹 요소의 클릭 이벤트를 전달합니다.
