# KjunDrawer

화면 왼쪽이나 오른쪽 가장자리에서 작업 영역을 엽니다.

- 분류: Layout (화면과 영역 구성)
- 문서: https://ui.kjun.dev/components/drawer?platform=react
- 다른 이름: 드로어, 사이드 패널, 측면 패널, 상세 패널
- 쓰임: 목록 옆 상세·편집

## 동작과 책임

별도 영역을 열림 값에 연결합니다. 닫기 통지를 외부 값에 반영하고 내부 업무 완료 여부는 소비자가 판단합니다. 넓은 화면에서 목록 옆에 상세·편집을 여는 데 씁니다. 휴대폰에서 아래에서 올라오는 작업은 KjunSheet를, 좁은 화면의 내비게이션 메뉴는 KjunSideNavigationLayout을 사용하세요.

## 상태·크기

열림 상태와 위치(left·right)·너비·헤더 표시를 제어합니다. 열린 동안 배경 스크롤을 잠그고 최상위 레이어의 닫기 동작을 처리합니다. 안전 영역은 KjunProvider의 safeArea를 따릅니다(safeArea={false}로 끔). 640px 이하 화면에서는 뒤 화면을 48px 남깁니다. 머리·본문·바닥글은 구분선 없이 여백으로 나눕니다(제목 아래 16px, 본문 아래 20px). 긴 제목은 줄바꿈하며 닫기 버튼과 12px 떨어지고, 제목과 header가 없으면 닫기 버튼만 둡니다. 바닥글은 버튼을 12px 간격으로 오른쪽에 모으고, 직접 만든 배치 요소 하나를 넣으면 전체 폭을 그대로 씁니다. headerActions는 제목 줄의 닫기 버튼 앞에 4px 간격으로 놓입니다. 접근성 이름은 ariaLabel, 제목·header 영역, 기본 이름(패널) 순서로 정합니다. Native는 화면 키보드를 피합니다(avoidKeyboard).

## 플랫폼 차이

Vue v-model:open과 React·Native open·onOpenChange를 사용합니다. Vue는 headerActions·footer를 슬롯으로 받습니다. 웹은 레이어 포커스·스크롤과 returnFocus를, Native는 Modal과 뒤로 가기 경로를 처리합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunButton, KjunInput, KjunFormActions, KjunDrawer, useKjunFeedback } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "open": false,
    "input": "",
    "result": ""
  });
  const feedback = useKjunFeedback();
  function openDialog() {
    setState(state => ({ ...state, open: true }));
  }
  function showToast() {
    feedback.toast.info("열린 레이어의 영역 알림", { duration: 0 });
  }
  function cancel() {
    setState(state => ({ ...state, open: false }));
  }
  function apply() {
    setState(state => ({ ...state, open: false }));
    setState(state => ({ ...state, result: "적용했습니다" }));
  }
  return (
    <div>
      <div>
        <KjunButton onClick={openDialog}>
          {"패널 열기"}
        </KjunButton>
        <KjunDrawer
          open={state.open}
          onOpenChange={value => setState(state => ({ ...state, open: value }))}
          title={"작업 확인"}
          footer={<>
            <KjunFormActions confirmText={"적용"} onCancel={cancel} onConfirm={apply} />
          </>}>
          <KjunInput
            value={state.input}
            onValueChange={value => setState(state => ({ ...state, input: value }))}
            ariaLabel={"입력 예제"}
            clearable={true} />
          <KjunButton onClick={showToast}>
            {"알림 표시"}
          </KjunButton>
        </KjunDrawer>
      </div>
      <output>
        {state.result}
      </output>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다. 이 예제는 `KjunFeedbackProvider`로 감싼 영역(docs/feedback.md)도 필요합니다.

## Props

- `open` · `boolean` · 필수 — 현재 열림 여부입니다. 생략 시 내부 상태를 사용하는지는 개별 계약을 따릅니다.
- `onOpenChange` · `(v: boolean) => void` · 필수 — 요청된 다음 열림 여부를 전달합니다. 제어형 사용 시 open에 반영하세요.
- `title` · `string | undefined` — 헤더·알림·패널의 제목입니다.
- `position` · `"left" | "right"` · 기본값 `"right"` — 패널이 열리는 가장자리입니다. 아래에서 올라오는 시트는 KjunSheet를 사용합니다.
- `width` · `string | number | undefined` — 컨테이너 또는 표시 영역의 너비입니다.
- `closable` · `boolean | undefined` · 기본값 `true` — 닫기 버튼을 표시합니다.
- `closeOnOverlay` · `boolean | undefined` · 기본값 `true` — 배경 오버레이 클릭·누름으로 닫기를 허용합니다.
- `closeOnEsc` · `boolean | undefined` · 기본값 `true` — 웹 Escape 또는 지원 플랫폼의 뒤로 가기로 닫기를 허용합니다.
- `noPadding` · `boolean | undefined` · 기본값 `false` — 컨테이너 본문의 기본 안쪽 여백을 제거합니다.
- `header` · `ReactNode` — 기본 헤더 대신 배치할 콘텐츠입니다.
- `headerActions` · `ReactNode` — 제목 줄의 보조 행동(초기화·편집 등)입니다. 닫기 버튼 앞에 4px 간격으로 놓이고 제목은 남은 폭에서 줄바꿈합니다. Vue는 headerActions 슬롯입니다.
- `footer` · `ReactNode` — 기본 푸터 대신 배치할 콘텐츠입니다.
- `children` · `ReactNode` · 필수 — 기본 콘텐츠 영역에 배치할 요소입니다.
- `onClose` · `(() => void) | undefined` — 닫기 행동 또는 메뉴 닫힘을 통지합니다.
- `onAfterClose` · `(() => void) | undefined` — 닫힘 애니메이션이 끝나 화면에서 완전히 사라진 뒤 한 번 호출합니다. 다음 시트·완료 안내를 여기서 띄우세요. 처음부터 닫힌 채 마운트되거나 닫히는 도중 다시 열리면 호출하지 않습니다. 모션 줄이기에서는 닫힌 즉시 호출합니다.
- `ariaLabel` · `string | undefined` — 패널의 접근성 이름입니다. 생략하면 제목이나 header 영역을 이름으로 연결하고, 둘 다 없으면 "패널"로 읽습니다.
- `ariaDescribedBy` · `string | undefined` — 패널을 설명하는 요소 id입니다. 이름 다음에 읽습니다. Native는 React Native Web에서만 연결합니다.
- `returnFocus` · `FocusReturn | undefined` — 닫힘 애니메이션이 끝난 뒤 초점을 보낼 요소입니다. 요소·ref·요소를 돌려주는 함수를 받으며 닫힐 때 최신 값을 읽습니다. 대상이 없거나 제거되면 원래 열기 버튼, 남아 있는 상위 창 순서로 복귀합니다. React·Vue 웹 전용입니다.
- `safeArea` · `boolean | undefined` · 기본값 `true` — KjunProvider의 안전 영역을 반영합니다. 패널 안쪽 위와 footer 아래에 여백으로 넣습니다. false면 모두 0입니다.
