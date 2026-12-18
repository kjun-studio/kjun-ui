# KjunBottomActionBar

화면 하단의 설명과 주요 행동을 묶습니다.

- 분류: Layout (화면과 영역 구성)
- 문서: https://ui.kjun.dev/components/bottom-action-bar?platform=react
- 다른 이름: 하단 CTA, 하단 행동, 저장 영역
- 쓰임: 모바일 화면 구성

## 동작과 책임

저장·취소·로딩은 자식 Button이나 FormActions에 연결합니다. 최하단 영역에만 안전 여백을 전달하세요.

## 상태·크기

구분선과 그림자 없이 내부 여백 16px, 설명 14px·줄 높이 20px, 설명과 버튼 간격 12px을 사용합니다. 내부 폭 448px 미만에서는 설명 아래에 버튼을 배치하고 주요 Button·FormActions 확인 버튼이 남는 폭을 채웁니다. 키보드 표시 중 기본적으로 유지하며 hideOnKeyboard=true이면 숨깁니다.

## 플랫폼 차이

세 플랫폼 모두 일반 배치 흐름을 사용하며 키보드 위치 보정은 앱 화면이 담당합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunFormActions, KjunBottomActionBar } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "result": ""
  });
  function save() {
    setState(state => ({ ...state, result: "저장 요청" }));
  }
  function cancel() {
    setState(state => ({ ...state, result: "취소 요청" }));
  }
  return (
    <div>
      <KjunBottomActionBar description={"저장하면 모든 기기에 적용됩니다."} keyboardVisible={false} hideOnKeyboard={false}>
        <KjunFormActions confirmText={"변경 사항 저장"} onConfirm={save} onCancel={cancel} />
      </KjunBottomActionBar>
      <output>
        {state.result}
      </output>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `description` · `string | undefined` — 제목 또는 행동을 보충하는 설명입니다.
- `children` · `ReactNode` · 필수 — 영역 안에 배치할 소비자 콘텐츠입니다.
- `safeArea` · `boolean | undefined` · 기본값 `true` — KjunProvider의 safeArea(웹은 없으면 브라우저 env(safe-area-inset-*))만큼 화면 가장자리에서 띄웁니다. 기본값 true이며, 앱이 이미 그 공간을 비웠거나(Drawer 안, SafeAreaView 안) 화면 가장자리가 아닌 곳에 놓을 때 false로 끕니다.
- `keyboardVisible` · `boolean | undefined` · 기본값 `false` — 키보드 표시 여부입니다. 웹은 앱이 감지해 넘기고, 창 크기 조절도 앱의 책임입니다.
- `hideOnKeyboard` · `boolean | undefined` · 기본값 `false` — keyboardVisible=true일 때 이 영역을 숨길지 결정합니다.
- `surface` · `boolean | undefined` · 기본값 `true` — 표면색(surface) 바탕을 그립니다. 기본값 true이며 false면 바탕 없이 부모 배경이 그대로 보입니다. 헤더·하단 탭바·하단 버튼 영역에서는 화면 바탕과 이어져 별도의 띠처럼 보이지 않게 할 때 씁니다. 내용이 그 뒤로 스크롤되는 고정 영역에는 바탕을 두세요.
- `variant` · `"docked" | "floating"` · 기본값 `"docked"` — 바의 모양입니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨이 부족한 경우 사용할 접근성 이름입니다. ListRow에서는 누르는 행·링크 행의 이름이 되며, 금액처럼 화면 낭독기가 함께 읽어야 할 값을 넣습니다.
- `sticky` · `boolean | undefined` · 기본값 `false` — 페이지를 스크롤하는 동안 바를 화면 아래 가장자리에 붙여 둡니다(position: sticky). 바는 페이지 흐름 끝에서 자기 높이만큼 자리를 그대로 차지하므로, 높이를 재거나 아래 여백을 따로 주지 않아도 마지막 내용이 바에 가리지 않습니다. 라벨·아이콘·안전 영역·설명 줄 수가 바뀌어도 맞고, 키보드로 숨으면 자리도 사라집니다. 바는 페이지 내용 맨 끝에 두고(바를 감싼 요소의 아래 안쪽 여백이나 바 뒤의 내용은 스크롤 끝에서 바 아래 빈 자리로 남으므로, 여백은 바 앞의 본문에 줍니다), 화면 높이 이상인 세로 flex 열(min-height: 100dvh) 안에 두면 짧은 페이지에서도 맨 아래에 놓입니다. 바와 페이지 스크롤 사이의 조상은 overflow를 visible(또는 clip)로 둡니다. hidden·auto인 조상이 있으면 그 상자에 붙습니다. floating 모양은 띄움 간격을 유지한 채 붙습니다.

## 상태 소유

- 저장·취소·로딩은 자식 Button이나 FormActions에 연결합니다. 최하단 영역에만 안전 여백을 전달하세요.
- 세 플랫폼 모두 일반 배치 흐름을 사용하며 키보드 위치 보정은 앱 화면이 담당합니다.
