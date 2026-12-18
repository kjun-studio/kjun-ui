# KjunSideNavigation

넓은 화면의 옆에 세로로 놓는 메뉴입니다. 목적지를 묶음 제목과 두 단계까지의 하위 항목으로 정리합니다.

- 분류: Navigation (이동과 탐색)
- 문서: https://ui.kjun.dev/components/side-navigation?platform=react
- 다른 이름: 사이드 내비게이션, 사이드바 메뉴, 옆 메뉴, 세로 탐색

## 동작과 책임

현재 value와 라우팅은 앱이 관리합니다. navigate 요청은 수정 키 없이 누른 일반 클릭에만 오므로, 받으면 기본 이동을 막고 앱에서 이동한 뒤 선택값을 갱신하세요. Cmd·Ctrl·Shift 클릭과 가운데 버튼, target이 있는 링크는 브라우저가 새 탭이나 새 창으로 엽니다. 열린 부모 목록은 컴포넌트가 기억하며, expanded를 주면 앱이 관리합니다. 닫힌 부모 아래 페이지로 이동하면 그 부모가 열리고 onExpandedChange로도 알립니다. 폭은 앱이 정한 자리를 채웁니다. 열의 폭·접힘 전환·sticky·좁은 화면의 서랍은 KjunSideNavigationLayout에 맡기면 폭 토큰(224·256·288px, 접힘 68px)을 그대로 씁니다. 직접 배치할 때는 접힌 열 폭을 44px에 앱의 좌우 여백을 더한 값으로 정하세요. 부모를 누르면 onCollapsedChange(false)로 넓혀 달라고 요청합니다. collapsibleGroups를 주면 묶음 제목이 여닫는 행이 되고, 열린 묶음은 expandedGroups(Vue는 v-model:expandedGroups)로 앱이 저장할 수 있습니다. 묶음은 key가 없으면 제목으로 구분하며, 현재 페이지가 있는 묶음은 열린 채로 시작하고 닫힌 묶음 안으로 이동하면 열립니다. 메뉴 검색처럼 모든 묶음을 열어야 할 때는 expandedGroups로 넘기세요. 묶음마다 collapsible을 주면 collapsibleGroups보다 우선하므로 자주 쓰는 묶음만 늘 펼쳐 둘 수 있고, defaultOpen 묶음은 열린 채로 시작합니다. 접힌 상태에서 부모를 눌렀을 때 열을 넓히지 않으려면 collapsedParent="flyout"으로 아이콘 옆 패널에 하위 항목을 띄우세요. 패널은 아이콘 위끝에 맞춰 열리고 제목은 하위 항목 이름과 같은 자리에서 시작합니다. 로고·검색·계정은 header와 footer에, 접기 버튼은 collapseToggle로 두세요. 행 끝 버튼은 목적지의 actions와 묶음의 action으로 주고 onAction(Vue action 이벤트)으로 받습니다. Next.js Link나 RouterLink를 쓰려면 linkAs(Vue는 linkAs와 linkProp)를 주세요. 이때는 라우터 링크가 이동하므로 onNavigate에서 다시 이동하지 말고 서랍 닫기 같은 부수 작업만 하세요. 처음 그릴 때와 페이지가 바뀔 때 현재 행을 메뉴의 스크롤 영역 안으로 옮기며, scrollToCurrent={false}로 끌 수 있습니다. 접힌 상태에서 rail="groups"이면 묶음마다 아이콘 하나를 세우고, 누르면 그 묶음을 연 채로 넓혀 달라고 요청한 뒤 웹에서는 묶음 제목을 화면 안으로 스크롤합니다. 이때 묶음에 icon을 주세요. railLabels를 함께 주면 접힌 열에 이름이 보이므로 열 폭을 72px에 앱의 좌우 여백을 더한 값으로 정하세요. 최상위 공간이 여럿이고 공간마다 페이지가 많으면 컴포넌트 둘을 나란히 두세요. 왼쪽은 collapsed와 railLabels로 공간을 고르고, 오른쪽은 고른 공간의 items만 density="compact"로 보여 줍니다. 공간을 고르면 그 공간의 첫 페이지로 이동하도록 두 value를 앱이 함께 갱신합니다. 부모의 children에 다시 부모를 넣으면 두 번째 단계가 되며, 세 번째 단계는 그리지 않고 개발 모드에서 경고합니다. 현재 페이지의 부모는 두 단계 모두 열린 채로 시작합니다. 프로젝트·채널처럼 사용자가 늘리는 묶음에는 limit을 주면 처음 행만 보이고 "N개 더 보기" 행이 나머지를 펼칩니다. 현재 페이지 행은 limit 밖에 있어도 보이며, 펼친 묶음은 showAll(Vue는 v-model:showAll)로 앱이 저장할 수 있습니다. 열린 메뉴에서 → 키는 닫힌 부모·묶음을 열거나 첫 행으로 들어가고, ← 키는 열린 부모·묶음을 닫거나 행에서 그 부모·묶음 제목으로 나옵니다(오른쪽에서 왼쪽 문서는 반대). 접힌 메뉴의 옆 패널(collapsedParent="flyout")은 → 키로 열고, 패널 맨 바깥 행에서 ← 키를 누르면 닫혀 아이콘으로 돌아갑니다. Tab은 그대로 모든 행을 지납니다. 묶음 제목은 제목 요소(h2)이므로 페이지 개요에 맞게 headingLevel을 바꾸세요. 단순한 개수는 badgeTone="neutral"로 회색 배지를 쓰고, 빨간 배지(alert, 기본값)는 확인이 필요한 것에만 남기세요. railLabels의 이름 칸은 72px(한글 약 4자)이므로 긴 이름에는 shortLabel(묶음은 shortTitle)을 주세요. 전체 이름은 접근 가능한 이름과 툴팁으로 남습니다. 사용자가 채우는 묶음에는 empty 문구를 주면 행이 없을 때 그 자리에 안내 한 줄이 나와, 비어 있는 묶음이 닫힌 묶음처럼 보이지 않습니다.

## 상태·크기

40px 높이의 항목을 2px 간격으로 쌓고 아이콘 20px·글자 14px를 시작 쪽에 정렬합니다. 이름은 본문 글자색, 아이콘은 2차 글자색이라 행은 글로, 3차 글자색의 묶음 제목은 라벨로 읽힙니다. 현재 목적지는 선택 배경색 면과 중간 굵기(500) 글자, 본문 글자색 아이콘으로 표시하며 강조 줄은 쓰지 않습니다. 굵기를 500에 두어 선택해도 긴 이름의 말줄임 위치가 거의 움직이지 않습니다. 마우스를 올리면 앱 hover 색을 절반 세기로 깔고 글자색은 그대로 두어, 현재 목적지보다 강해 보이지 않습니다. 누르면 active 색 면으로 바뀝니다. 앱 팔레트에서도 선택 배경색은 hover보다 진하게 정하세요. 부모 항목은 끝에 아래 방향 꺾쇠를 달고 누르면 36px 높이의 하위 항목을 부모 글자가 시작하는 선에 펼칩니다. 하위 항목은 아이콘을 그리지 않습니다. 현재 목적지의 부모는 열린 채로 시작하고, 닫으면 부모가 중간 굵기 글자와 본문 글자색 아이콘으로 위치를 알립니다. 선택 배경색 면은 현재 목적지 하나에만 깔리므로, 면은 언제나 '이 페이지'를 뜻합니다. 닫힌 부모는 하위 항목에 배지가 있으면 꺾쇠 앞에 점을 표시하고, 점의 색은 숨은 배지 중 가장 강한 색(alert가 있으면 빨강, 아니면 회색)을 따릅니다. 두 번째 단계의 부모는 하위 항목 높이의 행에 꺾쇠를 달고, 그 아래 목적지는 16px 더 들여 32px 높이로 놓습니다. 가이드 선 없이 들여쓰기와 높이로 깊이를 보여 줍니다. 묶음 제목은 12px 3차 글자색이고, 메뉴가 묶음 제목으로 시작하면 위 여백 없이 붙습니다. 묶음 뒤에 오는 제목 없는 항목은 묶음 제목과 같은 16px 간격을 둡니다. 새 탭으로 여는 목적지는 끝에 바깥 링크 아이콘을 달고 이름에 "(새 창)"을 덧붙입니다. 긴 이름은 한 줄에서 말줄임하고, 배지는 항목 끝에 놓이며 규칙은 BottomNavigation과 같습니다. badgeTone="neutral" 배지는 3차 배경색 면에 2차 글자색 숫자이고, 점은 3차 글자색입니다. collapsed에서는 항목이 아이콘을 감싸는 44×40px 면으로 줄고 아이콘 위치는 펼쳤을 때와 같습니다. 이름과 묶음 제목은 화면 낭독기용으로만 남깁니다. 이름은 오른쪽 툴팁으로 보여 주고, 배지는 아이콘을 가리지 않도록 숫자 대신 점으로 아이콘 모서리에 표시하고(숫자는 이름에 남습니다), 묶음 사이는 간격(16px)으로 나누고, railDividers를 켜면 그 가운데 아이콘 폭의 가는 구분선을 더합니다. 아이콘이 없는 항목은 이름의 첫 글자를 표시합니다. 하위 항목은 숨깁니다. 누르면 하위 항목을 여는 부모와 묶음 아이콘에는 아래 끝 모서리에 10px 꺾쇠 표시를 달아 이동하는 링크와 구분합니다. 아이콘만 표시할 때 현재 페이지를 품은 부모는 이름이 없으므로 선택 배경색의 절반 세기 면을 받습니다. rail="groups"이면 묶음마다 아이콘 하나를 세우고, 현재 페이지가 있는 묶음이 같은 절반 세기 면을 받으며, 안에 배지가 있으면 점을 표시합니다. 여닫는 묶음 제목은 12px 글자의 32px 높이 행이고, 끝에 부모 항목처럼 꺾쇠(14px)를 달아 열면 뒤집히며, 묶음끼리 6px 간격을 둡니다. 닫힌 묶음은 안에 현재 페이지가 있으면 제목을 본문 글자색으로, 배지가 있으면 꺾쇠 앞에 점을 표시합니다. groupCounts이면 열림·닫힘과 상관없이 꺾쇠 앞 같은 자리에 행 수를 3차 글자색 숫자로 표시합니다. limit을 넘는 묶음은 마지막에 3차 글자색 "N개 더 보기" 행(점 세 개 아이콘)을 두고, 펼치면 "접기" 행이 됩니다. 행 끝 동작 버튼은 24px이고 2px 간격으로 놓이며, 마우스 포인터에서는 행에 올리거나 포커스가 들어올 때 배지 자리에 나타나고 터치 포인터에서는 늘 보입니다. header와 footer는 목록 위아래에 12px 간격으로 놓이고 목록만 스크롤됩니다. 접기 버튼은 32px 정사각형이며 접힌 상태에서는 44×40px 행이 됩니다. 다시 넓어질 때 이름·제목·배지는 200ms 뒤 200ms 동안 서서히 나타나 넓어지는 열에 잘리지 않습니다. 터치 포인터에서는 항목 48px, 하위 항목과 묶음 제목 44px입니다. railLabels이면 접힌 항목이 72px 폭으로 아이콘 위·이름 아래로 쌓이고(56×32px 면, 4px 간격, 12px 이름, 위아래 6px), 현재 목적지와 마우스 올림·누름의 면은 항목 전체가 아니라 아이콘을 감싸는 면에만 깔립니다. 배지는 숫자 그대로 아이콘 모서리에 놓이고, railDividers의 구분선은 면의 폭(56px)입니다. density="compact"이면 마우스 포인터에서 항목 32px·하위 항목 30px이고 숫자 배지는 3차 글자색 숫자로 바뀝니다. 빈 묶음의 empty 문구는 하위 항목 이름이 시작하는 자리(44px)에서 3차 글자색 12px 한 줄로 놓이고, 하위 항목 높이(36px)를 차지하며 길면 줄을 바꿉니다. 옆 패널 안에서는 패널 가장자리에서 시작합니다.

## 플랫폼 차이

웹의 href는 실제 링크이고 target을 주면 새 탭에서 엽니다. Native는 이동 요청 콜백을 사용하며 Native Web에서는 href와 target도 연결합니다. 기기에서는 target이 있는 목적지도 onNavigate로 알리므로 앱이 브라우저를 엽니다. 웹은 터치 포인터(pointer: coarse)에서 항목을 48px, 하위 항목과 묶음 제목을 44px로 높입니다. Native는 기기에서 같은 터치 높이를 쓰고, Native Web은 웹의 포인터 높이를 쓰면서 터치 영역만 44px로 넓힙니다. 아이콘만 표시할 때의 이름 툴팁은 길게 눌러 봅니다. Native는 스스로 스크롤하지 않으므로 scrollToCurrent와 linkAs가 없고, 행 끝 동작 버튼은 늘 보입니다. ←/→ 키 이동은 웹에만 있습니다. 아이콘만 표시할 때 웹과 Native 모두 묶음 제목을 보이지 않는 제목으로 남겨 화면 낭독기의 제목 이동이 끊기지 않습니다. KjunSideNavigationLayout은 Native에서 sticky 없이 앱의 스크롤 안에 열을 둡니다. 휴대폰처럼 좁은 화면에서는 BottomNavigation을 사용하세요.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunSideNavigation } from "@kjun-ui/react";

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
    "badge": 3
  },
  {
    "title": "문서",
    "icon": "file-text",
    "items": [
      {
        "key": "projects",
        "label": "프로젝트",
        "icon": "folder",
        "children": [
          {
            "key": "brand",
            "label": "브랜드 웹사이트",
            "href": "#brand",
            "badge": true
          },
          {
            "key": "checkout",
            "label": "결제 화면 개선",
            "href": "#checkout"
          }
        ]
      },
      {
        "key": "archive",
        "label": "보관함",
        "href": "#archive",
        "icon": "box"
      }
    ]
  },
  {
    "key": "help",
    "label": "도움말",
    "href": "https://example.com/help",
    "icon": "help-circle",
    "target": "_blank"
  },
  {
    "title": "관리",
    "icon": "adjustments",
    "items": [
      {
        "key": "settings",
        "label": "설정",
        "href": "#settings",
        "icon": "settings"
      }
    ]
  }
];

export default function Example() {
  const [state, setState] = useState({
    "destination": "home"
  });
  function navigate(key, event) {
    event.preventDefault();
    setState(state => ({ ...state, destination: key }));
  }
  return (
    <div>
      <div style={{
        "width": 240
      }}>
        <KjunSideNavigation ariaLabel={"작업 공간"} value={state.destination} items={items} onNavigate={navigate} />
      </div>
      {"현재 위치: " + state.destination}
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `items` · `SideNavigationEntry[]` · 필수 — 표시할 항목과 항목별 레이블·값·구성 정보입니다.
- `value` · `string | null` · 필수 — 현재 목적지의 key입니다(부모 아래 페이지면 하위 항목의 key). 메뉴에 없는 페이지에서는 null을 줍니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨과 별도로 접근성 이름을 제공합니다.
- `onNavigate` · `((key: string, event: MouseEvent<HTMLAnchorElement>) => void) | undefined` — 수정 키 없는 일반 클릭으로 이 탭의 목적지를 누르면 key와 이벤트로 호출합니다. 기본 이동을 막고 앱에서 이동하세요. 수정 키 클릭과 target이 있는 링크는 브라우저가 엽니다.
- `onReselect` · `((key: string, event: MouseEvent<HTMLAnchorElement>) => void) | undefined` — 현재 목적지를 다시 눌렀을 때 호출합니다(onNavigate 다음). 목록을 맨 위로 올리거나 새로 고칠 때 씁니다.
- `expanded` · `string[] | undefined` — 열린 부모 항목의 key 목록입니다. 생략하면 컴포넌트가 스스로 기억하며, 현재 목적지의 부모를 연 채로 시작합니다. 주면 앱이 관리합니다(Vue v-model:expanded). 닫힌 부모 아래 페이지로 이동하면 그 부모를 더한 목록으로 알립니다.
- `onExpandedChange` · `((expanded: string[]) => void) | undefined` — 부모 항목을 여닫거나 닫힌 부모 아래 페이지로 이동했을 때 다음 key 목록으로 호출합니다. expanded를 주었다면 받은 값을 반영합니다.
- `collapsed` · `boolean | undefined` · 기본값 `false` — 아이콘만 표시합니다. 항목은 아이콘을 감싸는 44×40px 면이 되고 열 폭은 앱이 줄입니다(44px + 앱의 좌우 여백). 이름은 툴팁과 화면 낭독기로 전합니다. 하위 항목은 숨기며, 부모를 누르면 넓혀 달라고 요청하거나(Vue v-model:collapsed) collapsedParent="flyout"이면 옆 패널로 보여 줍니다. 현재 페이지를 품은 부모는 선택 배경의 절반 세기 면으로 표시합니다. 다시 넓어질 때 이름·제목·배지는 열이 펼쳐진 뒤 서서히 나타납니다.
- `onCollapsedChange` · `((collapsed: boolean) => void) | undefined` — collapsed에서 부모 항목이나 rail="groups"의 묶음을 누르면(collapsedParent="widen") false로, 접기 버튼(collapseToggle)을 누르면 반대 값으로 호출합니다. 받은 값으로 사이드바 폭을 바꾸면 눌렀던 부모나 묶음이 열린 채로 보입니다.
- `collapsibleGroups` · `boolean | undefined` · 기본값 `false` — 묶음 제목을 여닫는 32px 행으로 바꿉니다(터치 포인터에서는 44px). 행 끝의 작은 14px 꺾쇠가 부모 항목처럼 열리면 뒤집힙니다. 현재 페이지가 있는 묶음과 defaultOpen 묶음은 열린 채로 시작하고, 닫힌 묶음 안으로 이동하면 열립니다. 닫힌 묶음은 안에 현재 페이지가 있으면 제목을 본문 글자색으로, 배지가 있으면 끝에 점을 표시합니다. 묶음마다 collapsible을 주면 이 값보다 우선합니다(false면 늘 펼친 제목).
- `expandedGroups` · `string[] | undefined` — 열린 묶음 목록입니다. 묶음의 key, 없으면 제목으로 구분합니다. 생략하면 컴포넌트가 스스로 기억하고, 주면 앱이 관리합니다(Vue v-model:expandedGroups). 열린 상태를 저장하거나 메뉴 검색 중 모든 묶음을 열 때 씁니다.
- `onExpandedGroupsChange` · `((expandedGroups: string[]) => void) | undefined` — 묶음을 여닫거나, 닫힌 묶음 안으로 이동했거나, rail="groups"에서 묶음을 눌렀을 때 다음 목록으로 호출합니다. expandedGroups를 주었다면 받은 값을 반영합니다.
- `groupCounts` · `boolean | undefined` · 기본값 `false` — 여닫는 묶음 제목의 꺾쇠 앞에 그 안의 행 수를 3차 글자색 숫자로 표시합니다. 열림·닫힘과 상관없이 같은 자리에 있어 여닫을 때 깜빡이지 않습니다. 닫힌 묶음 안에 배지가 있으면 숫자 대신 점을 표시합니다.
- `showAll` · `string[] | undefined` — limit을 넘는 행을 모두 보여 주는 묶음의 key 목록입니다. 생략하면 컴포넌트가 스스로 기억하고, 주면 앱이 관리합니다(Vue v-model:showAll). 묶음의 limit을 넘으면 처음 행 뒤에 "N개 더 보기" 행이 놓이며, 현재 페이지 행은 limit 밖이어도 보입니다.
- `onShowAllChange` · `((showAll: string[]) => void) | undefined` — "N개 더 보기"나 "접기" 행을 누르면 다음 key 목록으로 호출합니다. showAll을 주었다면 받은 값을 반영합니다.
- `rail` · `SideNavigationRail | undefined` · 기본값 `"items"` — collapsed일 때 아이콘을 세우는 단위입니다. items는 최상위 항목마다, groups는 묶음마다 아이콘 하나를 세웁니다(묶음의 icon, 없으면 제목의 첫 글자). groups에서 묶음을 누르면 그 묶음을 연 채로 넓혀 달라고 요청하고, 웹에서는 넓어진 뒤 묶음 제목을 화면 안으로 스크롤합니다. 묶음 밖 항목은 그대로 한 줄씩 남습니다.
- `railLabels` · `boolean | undefined` · 기본값 `false` — collapsed일 때 아이콘 아래에 짧은 이름을 한 줄로 보여 줍니다. 항목은 72px 폭이 되고(열 폭은 72px + 앱의 좌우 여백), 현재 목적지·마우스 올림·누름은 아이콘을 감싸는 56×32px 면으로 표시합니다. 이름이 보이므로 툴팁은 띄우지 않고, 배지는 숫자 그대로 아이콘 모서리에 놓입니다. 이름 칸은 72px(한글 약 4자)이므로 긴 이름에는 목적지·부모의 shortLabel, 묶음의 shortTitle을 주세요. 전체 이름은 접근 가능한 이름과 툴팁으로 남고, 넘치면 말줄임합니다.
- `collapsedParent` · `SideNavigationCollapsedParent | undefined` · 기본값 `"widen"` — collapsed에서 부모 항목이나 rail="groups"의 묶음을 눌렀을 때의 동작입니다. widen은 그 부모나 묶음을 연 채로 넓혀 달라고 요청합니다(onCollapsedChange). flyout은 열 폭을 그대로 두고 아이콘 옆에 제목과 하위 항목을 담은 비모달 패널을 띄웁니다. → 키로 열고 Esc나 바깥 누름으로 닫으며, 목적지를 누르면 닫힙니다.
- `railDividers` · `boolean | undefined` · 기본값 `false` — collapsed일 때 묶음 사이 간격(16px) 가운데에 아이콘 폭(railLabels이면 56px)의 1px 구분선을 더합니다. 끄면 간격만으로 묶음을 나눕니다.
- `density` · `"default" | "compact" | undefined` · 기본값 `"default"` — compact이면 마우스 포인터에서 항목을 32px, 하위 항목을 30px로 줄이고, 항목 끝의 숫자 배지를 3차 글자색 숫자로 낮춥니다(점 배지는 그대로). 문서·설정처럼 항목이 많은 목록에 씁니다. 터치 포인터와 Native 기기에서는 터치 높이(48·44px)를 유지합니다.
- `headingLevel` · `SideNavigationHeadingLevel | undefined` · 기본값 `2` — 묶음 제목의 제목 요소 단계입니다(2–6). 화면 낭독기의 제목 이동에 쓰이므로 페이지 개요에 맞춥니다. Native에서는 Native Web의 aria-level입니다.
- `header` · `SideNavigationSlot` — 목록 위에 둘 내용입니다(로고, 워크스페이스 전환, 검색). collapsed를 받는 함수로 주면 접힌 상태에서 아이콘만 남길 수 있습니다. header나 footer가 있으면 목록만 스크롤되고 둘은 제자리에 남습니다.
- `footer` · `SideNavigationSlot` — 목록 아래에 둘 내용입니다(계정, 도움말). collapsed를 받는 함수로 줄 수 있습니다. 접힌 상태에서는 아이콘 행 폭에 맞춰 가운데 정렬합니다.
- `collapseToggle` · `boolean | undefined` · 기본값 `false` — 푸터 끝에 사이드바를 접고 펴는 버튼을 둡니다. 누르면 onCollapsedChange(Vue update:collapsed)를 반대 값으로 호출하고, 이름은 메뉴 접기·메뉴 펼치기입니다. 접힌 상태에서는 아이콘 행과 같은 44×40px 면이 되어 푸터 내용 위에 놓입니다.
- `onAction` · `((key: string, action: string, event: MouseEvent<HTMLButtonElement>) => void) | undefined` — 행 끝 동작 버튼(목적지의 actions)이나 묶음 제목 끝 동작 버튼(묶음의 action)을 누르면 행 또는 묶음의 key, 동작의 key, 이벤트로 호출합니다. 버튼은 링크 바깥에 놓여 목적지로 이동하지 않습니다.
- `linkAs` · `ElementType | undefined` — 켜진 링크를 앱 라우터의 링크 컴포넌트(Next.js Link, React Router Link)로 그립니다. href·className·aria-*·data-*·onClick·children을 넘기므로 그 컴포넌트는 받은 속성을 <a>에 그대로 붙여야 합니다. 프리페치 같은 라우터 기능을 그대로 쓸 수 있습니다. 비활성 목적지는 늘 <a>입니다.
- `scrollToCurrent` · `boolean | undefined` · 기본값 `true` — 처음 그릴 때와 현재 페이지가 바뀔 때 현재 행(가려졌다면 그 행을 품은 부모나 묶음)을 메뉴가 들어 있는 스크롤 영역 안으로 가장 짧게 옮깁니다. 창 전체는 스크롤하지 않습니다.
