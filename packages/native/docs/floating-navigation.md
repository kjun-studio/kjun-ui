# KjunFloatingNavigation

화면 가장자리에서 띄운 캡슐 안에 주요 목적지를 아이콘으로 표시합니다.

- 분류: Navigation (이동과 탐색)
- 문서: https://ui.kjun.dev/components/floating-navigation?platform=native
- 다른 이름: 플로팅 탐색, 플로팅 탭바, 캡슐 내비게이션
- 쓰임: 모바일 화면 구성

## 동작과 책임

현재 value와 라우팅은 앱이 관리합니다. navigate 요청으로 직접 이동하고 선택값을 갱신하세요. 콘텐츠 위에 띄우려면 화면 하단에 고정한 영역 안에 두세요.

## 상태·크기

52px 원형 항목을 6px 안쪽 여백·4px 간격의 캡슐에 담고, 1px 테두리와 떠 있는 그림자로 콘텐츠와 구분합니다. 캡슐은 가운데 정렬하며 아래에 16px과 안전 영역만큼 띄웁니다. 아이콘이 있는 목적지는 아이콘만 표시하고 label은 접근성 이름으로 읽습니다. 현재 목적지는 글자색 면에 바탕색 채운 아이콘으로 반전합니다. 누르거나 마우스를 올리면 항목 면이 바뀝니다. 아이콘이 없는 목적지는 라벨을 14px·600으로 표시합니다. 배지 규칙은 BottomNavigation과 같습니다. keyboardVisible일 때 기본적으로 숨기며 hideOnKeyboard=false로 유지할 수 있습니다.

## 플랫폼 차이

웹의 href는 실제 링크입니다. Native는 이동 요청 콜백을 사용하며 Native Web에서는 href도 연결합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunFloatingNavigation } from "@kjun-ui/native";
import { Text, View } from "react-native";

const items = [
  {
    "key": "home",
    "label": "홈",
    "href": "#home",
    "icon": "home"
  },
  {
    "key": "search",
    "label": "검색",
    "href": "#search",
    "icon": "search",
    "badge": true
  },
  {
    "key": "activity",
    "label": "알림",
    "href": "#activity",
    "icon": "bell",
    "badge": 3
  },
  {
    "key": "profile",
    "label": "내 정보",
    "href": "#profile",
    "icon": "user"
  }
];

export default function Example() {
  const [state, setState] = useState({
    "destination": "home"
  });
  function navigate(key, event) {
    setState(state => ({ ...state, destination: key }));
  }
  return (
    <View>
      <KjunFloatingNavigation
        value={state.destination}
        keyboardVisible={false}
        hideOnKeyboard={true}
        items={items}
        onNavigate={navigate} />
      <Text>{"현재 위치: " + state.destination}</Text>
    </View>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `items` · `NavigationDestination[]` · 필수 — 안정적인 key와 이름을 가진 목적지 목록입니다.
- `value` · `string` · 필수 — 현재 목적지의 key입니다. 실제 라우팅 결과에 따라 앱이 갱신합니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨이 부족한 경우 사용할 접근성 이름입니다. ListRow에서는 누르는 행·링크 행의 이름이 되며, 금액처럼 화면 낭독기가 함께 읽어야 할 값을 넣습니다.
- `safeArea` · `boolean | undefined` · 기본값 `true` — KjunProvider의 safeArea(웹은 없으면 브라우저 env(safe-area-inset-*))만큼 화면 가장자리에서 띄웁니다. 기본값 true이며, 앱이 이미 그 공간을 비웠거나(Drawer 안, SafeAreaView 안) 화면 가장자리가 아닌 곳에 놓을 때 false로 끕니다.
- `keyboardVisible` · `boolean | undefined` · 기본값 `기기 키보드` — 키보드 표시 여부입니다. 웹은 앱이 감지해 넘기고, 창 크기 조절도 앱의 책임입니다.
- `hideOnKeyboard` · `boolean | undefined` · 기본값 `true` — keyboardVisible=true일 때 이 영역을 숨길지 결정합니다.
- `onNavigate` · `((key: string, event: GestureResponderEvent) => void) | undefined` — 목적지 이동을 요청합니다.
- `onReselect` · `((key: string, event: GestureResponderEvent) => void) | undefined` — 현재 목적지를 다시 눌렀음을 알립니다.
- `sticky` · `boolean | undefined` · 기본값 `false` — Native Web에서 웹과 같이 바를 화면 아래 가장자리에 붙이고 페이지 흐름 끝에서 자기 자리를 차지합니다. iOS·Android에는 스스로 고정되는 뷰가 없습니다. 그곳에서는 바를 화면 세로 열에서 앱의 ScrollView 다음에 두면 이미 내용 아래에 놓여 가리지 않으므로 이 값은 효과가 없습니다.

## 상태 소유

- 현재 value와 라우팅은 앱이 관리합니다. navigate 요청으로 직접 이동하고 선택값을 갱신하세요. 콘텐츠 위에 띄우려면 화면 하단에 고정한 영역 안에 두세요.
- 웹의 href는 실제 링크입니다. Native는 이동 요청 콜백을 사용하며 Native Web에서는 href도 연결합니다.

## 관련 타입

### NavigationDestination

목적지 목록의 항목입니다.

- `key` · `string` — 고유한 목적지 key
- `label` · `string` — 전체 목적지 이름
- `href` · `string | undefined` — 웹 이동 주소. Native에서는 앱 콜백으로 이동합니다.
- `icon` · `string | undefined` — 보조 아이콘
- `badge` · `string | number | boolean | undefined` — 보조 수치 또는 짧은 라벨. true는 점으로 표시하고 99보다 큰 숫자는 99+로 줄입니다. 0과 빈 문자열은 그리지 않습니다.
- `badgeTone` · `"alert" | "neutral" | undefined` — 배지 톤. alert(기본)는 경고색, neutral은 장바구니 개수처럼 확인이 급하지 않은 수치의 회색 배지입니다.
- `disabled` · `boolean | undefined` — 이 목적지 이동 비활성
