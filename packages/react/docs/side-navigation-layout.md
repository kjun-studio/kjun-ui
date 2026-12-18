# KjunSideNavigationLayout

사이드 메뉴와 페이지를 나란히 놓는 레이아웃입니다. 메뉴 열의 폭·접힘 전환·고정과 좁은 화면의 서랍을 맡습니다.

- 분류: Navigation (이동과 탐색)
- 문서: https://ui.kjun.dev/components/side-navigation-layout?platform=react
- 다른 이름: 사이드바 레이아웃, 앱 셸, 메뉴 열, 사이드 메뉴 배치

## 동작과 책임

nav에 KjunSideNavigation을 넣고 collapsed를 두 컴포넌트에 같이 넘기세요. nav를 함수로 주면 { collapsed, drawer, closeDrawer }를 받아, 서랍 안에서는 펼친 메뉴를 그리고 메뉴의 onNavigate에서 closeDrawer()로 서랍을 닫을 수 있습니다. 열은 width(sm 224·md 256·lg 288px, 기본 md)로 열고, 접히면 아이콘 열(68px, railLabels이면 80px)로 줄어들며 폭이 200ms 동안 바뀝니다. 기본으로 열은 화면 높이로 고정(sticky)되어 페이지와 따로 스크롤하며, sticky={false}면 페이지와 함께 스크롤됩니다. 위에 고정된 상단 바가 있으면 stickyOffset에 그 높이를 주어 열을 바 아래에 두고 그만큼 짧게 합니다. railBreakpoint를 주면 화면 폭이 그 값을 넘나들 때 열을 줄이거나 펼쳐 달라고 onCollapsedChange(Vue는 v-model:collapsed)로 요청합니다. 그 사이에는 메뉴의 접기 버튼이 정한 상태가 유지됩니다. 화면 폭이 breakpoint(기본 768px)보다 좁으면 열이 사라지고 메뉴가 시작 쪽 서랍에서 열립니다. 서랍은 navOpen(Vue는 v-model:navOpen)으로 앱이 열고, 메뉴의 onNavigate에서 closeDrawer로 닫으세요. 서랍이 열린 채 화면이 넓어지면 서랍을 닫아 달라고 알리므로 다시 좁아져도 저절로 열리지 않습니다. breakpoint={0}이면 늘 열을 둡니다. spaces에 접힌 KjunSideNavigation(공간 목록)을 주면 레일과 nav의 메뉴가 한 띠에 놓입니다. 패널 머리에 spacesTitle(지금 공간 이름)과 접기 버튼이 있고, 접으면 레일 맨 위의 펼치기 버튼으로 다시 엽니다. panelCollapsed와 onPanelCollapsedChange(Vue는 v-model:panelCollapsed)로 앱이 상태를 가지며, railBreakpoint는 이때 패널을 접고 펴 달라고 요청합니다. panelSurface는 card(기본, 띠 안의 카드)와 flat(띠에 붙은 패널과 페이지 쪽 구분선) 중에서 고릅니다. spaces가 있으면 collapsed·railLabels·width는 쓰지 않으며 개발 모드에서 한 번 알려 줍니다. 좁은 화면 서랍에는 레일과 패널이 함께 들어가고 패널은 늘 펼쳐지며, 접기 버튼 자리에 닫기 버튼이 있습니다.

## 상태·크기

열린 열은 width 토큰 폭에 좌우·위아래 12px 여백을 두고, 접힌 열은 44px 행에 좌우 12px 여백을 더한 68px, railLabels이면 72px 행에 좌우 4px 여백을 더한 80px입니다. 폭은 collapse 모션(200ms, ease-out)으로 바뀌고 메뉴 이름은 폭이 다 바뀐 뒤 나타납니다. 동작 줄이기 설정에서는 즉시 바뀝니다. 서랍은 열린 열과 같은 폭으로 시작 쪽에서 열립니다. spaces가 없으면 레이아웃은 배경색·구분선을 그리지 않으므로 열과 본문의 면은 앱이 정합니다. spaces가 있으면 열은 navigationRailBg 띠(기본 secondary)이고, 60px 레일 칸 옆에 216px 패널이 놓여 card는 284px, flat은 276px, 패널을 접으면 60px입니다. 현재 공간은 바탕색 타일로 표시하고 본문에는 면을 그리지 않습니다.

## 플랫폼 차이

웹은 CSS grid와 sticky로 열을 두고 폭 전환을 CSS로 처리합니다. Native는 앱의 ScrollView 안에서 열을 두므로 sticky와 stickyOffset이 없고, 화면 폭(useWindowDimensions)으로 서랍 전환을 정하며 폭 전환은 Animated로 처리합니다. spaces의 접힌 패널은 웹에서는 hidden으로 빠지고, Native에서는 언마운트하지 않은 채 화면 낭독기에서 숨겨 메뉴의 열린 묶음이 유지됩니다. 버튼으로 접고 펼 때 포커스는 웹에서 버튼으로 옮기고, iOS·Android에서는 화면 낭독기 초점을 옮깁니다(기기에서는 확인하지 않았습니다).

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunSideNavigation, KjunSideNavigationLayout } from "@kjun-ui/react";

const items = [
  {
    "key": "home",
    "label": "홈",
    "href": "#home",
    "icon": "home"
  },
  {
    "key": "activity",
    "label": "활동",
    "href": "#activity",
    "icon": "list",
    "badge": 3,
    "badgeTone": "neutral"
  },
  {
    "title": "문서",
    "icon": "file-text",
    "items": [
      {
        "key": "projects",
        "label": "프로젝트",
        "href": "#projects",
        "icon": "folder"
      },
      {
        "key": "archive",
        "label": "보관함",
        "href": "#archive",
        "icon": "box"
      }
    ]
  }
];

export default function Example() {
  const [state, setState] = useState({
    "destination": "home",
    "collapsed": false,
    "navOpen": false
  });
  function navigate(key, event) {
    event.preventDefault();
    setState(state => ({ ...state, destination: key }));
    setState(state => ({ ...state, navOpen: false }));
  }
  return (
    <KjunSideNavigationLayout
      collapsed={state.collapsed}
      navOpen={state.navOpen}
      onNavOpenChange={value => setState(state => ({ ...state, navOpen: value }))}
      nav={<>
        <KjunSideNavigation
          ariaLabel={"작업 공간"}
          value={state.destination}
          collapsed={state.collapsed}
          items={items}
          onNavigate={navigate} />
      </>}>
      {"현재 위치: " + state.destination}
    </KjunSideNavigationLayout>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `nav` · `ReactNode | ((state: SideNavigationLayoutState) => ReactNode)` · 필수 — 열(좁은 화면에서는 서랍)에 놓을 메뉴입니다. 보통 KjunSideNavigation입니다. { collapsed, drawer, closeDrawer }를 받는 함수로 주면 서랍 안에서 펼친 메뉴를 그리고, 메뉴의 onNavigate에서 closeDrawer()로 서랍을 닫을 수 있습니다(Vue nav 슬롯). 열에서는 closeDrawer가 아무 일도 하지 않습니다.
- `children` · `ReactNode` — 메뉴 옆에 놓을 페이지 내용입니다.
- `collapsed` · `boolean | undefined` · 기본값 `false` — 열을 아이콘 열로 줄입니다(68px, railLabels이면 80px). 메뉴에도 같은 값을 넘기세요. 폭은 collapse 모션(200ms)으로 바뀝니다.
- `onCollapsedChange` · `((collapsed: boolean) => void) | undefined` — railBreakpoint를 넘나들 때 줄일지(true) 펼칠지(false)를 알립니다. 받은 값을 collapsed와 메뉴의 collapsed에 함께 반영하세요.
- `railBreakpoint` · `number | undefined` · 기본값 `0` — 화면 폭이 이 값(px)보다 좁아지면 열을 아이콘 열로 줄여 달라고(onCollapsedChange(true), Vue update:collapsed), 다시 넓어지면 펼쳐 달라고 요청합니다. 처음 그릴 때 이미 좁으면 줄여 달라고 요청합니다. 값을 넘나들 때만 요청하므로 그 사이에는 메뉴의 접기 버튼이 정한 상태가 유지됩니다. breakpoint보다 큰 값을 주세요. 0이면 쓰지 않습니다.
- `railLabels` · `boolean | undefined` · 기본값 `false` — 메뉴가 접힌 상태에서 아이콘 아래 이름을 보여 줄 때(KjunSideNavigation railLabels) 켜면 접힌 열이 80px이 됩니다.
- `width` · `SideNavigationWidth | undefined` · 기본값 `"md"` — 열린 열의 폭입니다. sm 224px, md 256px, lg 288px입니다. 열 안쪽에 좌우·위아래 12px 여백을 둡니다.
- `sticky` · `boolean | undefined` · 기본값 `true` — 열을 화면 높이로 고정해 페이지와 따로 스크롤합니다. false면 열이 페이지와 함께 스크롤됩니다.
- `stickyOffset` · `number | undefined` · 기본값 `0` — 고정된 열을 화면 위에서 이만큼(px) 내려 둡니다. 위에 고정된 상단 바가 있으면 그 높이를 주세요. 열의 높이는 화면 높이에서 이 값을 뺀 만큼이라 아래가 잘리지 않습니다.
- `breakpoint` · `number | undefined` · 기본값 `768` — 화면 폭이 이 값(px)보다 좁으면 열을 없애고 메뉴를 시작 쪽 서랍에서 엽니다. 0이면 늘 열을 둡니다. 기본값은 tokens.responsive.sideNavigationLayout입니다.
- `navOpen` · `boolean | undefined` · 기본값 `false` — 좁은 화면에서 메뉴 서랍이 열렸는지입니다. 앱의 메뉴 버튼으로 열고, 메뉴의 onNavigate에서 nav의 closeDrawer()로 닫으세요(Vue v-model:navOpen). 서랍이 열린 채 화면이 breakpoint보다 넓어지면 서랍을 닫아 달라고(false) 요청하므로, 다시 좁아져도 서랍이 저절로 열리지 않습니다.
- `onNavOpenChange` · `((open: boolean) => void) | undefined` — 서랍을 닫으려 할 때(바깥 누름, Esc, 닫기 버튼, nav의 closeDrawer, 서랍이 열린 채 화면이 breakpoint보다 넓어질 때) false로 호출합니다. 받은 값을 navOpen에 반영하세요.
- `drawerLabel` · `string | undefined` — 서랍의 접근 가능한 이름입니다. 생략하면 메뉴의 기본 이름(주요 탐색)입니다.
- `spaces` · `ReactNode | ((state: SideNavigationLayoutState) => ReactNode)` — 공간을 고르는 레일입니다. 보통 collapsed인 KjunSideNavigation입니다. 주면 레일과 nav의 메뉴가 navigationRailBg 띠에 함께 놓이고 collapsed·railLabels·width는 쓰지 않습니다. 함수로 주면 { collapsed: true, drawer, closeDrawer }를 받습니다.
- `spacesTitle` · `ReactNode` — spaces와 함께 쓸 때 메뉴 패널 머리에 보일 지금 공간의 이름입니다. 한 줄로 보이고 길면 말줄임합니다.
- `panelSurface` · `SideNavigationPanelSurface | undefined` · 기본값 `"card"` — spaces와 함께 쓸 때 메뉴 패널의 모양입니다. card는 레일 띠 안에 8px 띄운 카드(모서리 12, 열 284px), flat은 띠에 붙은 패널과 페이지 쪽 1px 구분선(열 276px)입니다.
- `panelCollapsed` · `boolean | undefined` · 기본값 `false` — spaces와 함께 쓸 때 메뉴 패널을 접어 60px 레일만 남깁니다(Vue v-model:panelCollapsed). 레일 맨 위의 펼치기 버튼과 패널 머리의 접기 버튼이 바꿔 달라고 요청합니다. 좁은 화면 서랍에서는 늘 펼쳐집니다.
- `onPanelCollapsedChange` · `((collapsed: boolean) => void) | undefined` — 패널의 접기·펼치기 버튼을 누르거나 railBreakpoint를 넘나들 때 다음 값으로 호출합니다. 받은 값을 panelCollapsed에 반영하세요.
- `panelLabel` · `string | undefined` — 메뉴 패널 영역의 접근 가능한 이름입니다. 생략하면 "메뉴 패널"입니다.
- `className` · `string | undefined` — 기본 웹 요소에 추가할 CSS 클래스입니다.
