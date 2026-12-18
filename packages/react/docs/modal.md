# KjunModal

현재 흐름에서 확인이나 입력을 수행하고 이전 포커스로 돌아갑니다.

- 분류: Layout (화면과 영역 구성)
- 문서: https://ui.kjun.dev/components/modal?platform=react
- 다른 이름: 모달, 대화상자, 다이얼로그
- 쓰임: 저장 폼, 삭제 확인

## 동작과 책임

confirm은 확인 요청을 전달합니다. 성공 후 소비자가 열림 값을 바꾸고 취소·닫기 요청에도 외부 열림 상태를 반영합니다.

## 상태·크기

열림·확인 중·확인 비활성·헤더/푸터 표시를 조합합니다. closable·closeOnEsc·closeOnOverlay로 닫힘 경로를 제어합니다.

## 플랫폼 차이

Vue v-model:open과 React·Native open·onOpenChange를 사용합니다. React·Vue는 returnFocus에 요소·ref·함수를 전달해 닫힌 뒤 돌아갈 현재 버튼을 지정할 수 있습니다. Native는 Modal·뒤로 가기를 처리하며 HTML 폼 제출은 별도로 연결합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunButton, KjunInput, KjunModal, useKjunFeedback } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "open": false,
    "result": "",
    "input": ""
  });
  const feedback = useKjunFeedback();
  function openDialog() {
    setState(state => ({ ...state, open: true }));
  }
  function confirm() {
    setState(state => ({ ...state, open: false }));
    setState(state => ({ ...state, result: "저장했습니다" }));
  }
  function showToast() {
    feedback.toast.info("열린 레이어의 영역 알림", { duration: 0 });
  }
  return (
    <div>
      <div>
        <KjunButton onClick={openDialog}>
          {"모달 열기"}
        </KjunButton>
        <KjunModal
          open={state.open}
          onOpenChange={value => setState(state => ({ ...state, open: value }))}
          title={"작업 확인"}
          size={"md"}
          confirmText={"확인"}
          showFooter={true}
          loading={false}
          confirmDisabled={false}
          onConfirm={confirm}>
          <KjunInput
            value={state.input}
            onValueChange={value => setState(state => ({ ...state, input: value }))}
            ariaLabel={"입력 예제"}
            clearable={true} />
          <KjunButton onClick={showToast}>
            {"알림 표시"}
          </KjunButton>
        </KjunModal>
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
- `onOpenChange` · `(open: boolean) => void` · 필수 — 요청된 다음 열림 여부를 전달합니다. 제어형 사용 시 open에 반영하세요.
- `onClose` · `(() => void) | undefined` — 닫기 행동 또는 메뉴 닫힘을 통지합니다.
- `onAfterClose` · `(() => void) | undefined` — 닫힘 애니메이션이 끝나 화면에서 완전히 사라진 뒤 한 번 호출합니다. 다음 시트·완료 안내를 여기서 띄우세요. 처음부터 닫힌 채 마운트되거나 닫히는 도중 다시 열리면 호출하지 않습니다. 모션 줄이기에서는 닫힌 즉시 호출합니다.
- `onCancel` · `(() => void) | undefined` — 취소 행동이 실행되면 호출합니다.
- `onConfirm` · `(() => void) | undefined` — 확인 행동이 실행되면 호출합니다. 저장 처리는 소비자가 담당합니다.
- `title` · `string | undefined` · 기본값 `""` — 헤더·알림·패널의 제목입니다.
- `size` · `"sm" | "md" | "lg" | "xl" | "full" | undefined` · 기본값 `"md"` — 이 컴포넌트의 크기 규격을 선택합니다.
- `closable` · `boolean | undefined` · 기본값 `true` — 닫기 버튼을 표시합니다.
- `closeOnOverlay` · `boolean | undefined` · 기본값 `true` — 배경 오버레이 클릭·누름으로 닫기를 허용합니다.
- `closeOnEsc` · `boolean | undefined` · 기본값 `true` — 웹 Escape 또는 지원 플랫폼의 뒤로 가기로 닫기를 허용합니다.
- `showHeader` · `boolean | undefined` · 기본값 `true` — 모달 기본 머리를 표시합니다. 제목과 header가 모두 없으면 제목 줄 없이 닫기 버튼만 오른쪽에 둡니다.
- `showFooter` · `boolean | undefined` · 기본값 `false` — 기본 푸터 영역을 표시합니다.
- `showConfirmButton` · `boolean | undefined` · 기본값 `true` — 모달 기본 푸터의 확인 버튼을 표시합니다.
- `showCancelButton` · `boolean | undefined` · 기본값 `true` — 모달 기본 푸터의 취소 버튼을 표시합니다.
- `confirmText` · `string | undefined` — 확인 버튼 문구입니다.
- `cancelText` · `string | undefined` — 취소 버튼 문구입니다.
- `form` · `string | undefined` — 페이지의 다른 곳에 있는 <form>의 id입니다. 확인 버튼이 그 폼을 제출하고, 입력칸에서 Enter를 눌러도 제출됩니다. 모달 본문의 폼에 숨은 제출 버튼을 둘 필요가 없습니다. 저장은 폼의 submit 이벤트에서 처리하세요.
- `confirmDisabled` · `boolean | undefined` · 기본값 `false` — 확인 버튼의 실행을 막습니다.
- `loading` · `boolean | undefined` · 기본값 `false` — 확인 버튼에 진행 표시를 합니다. 진행 중에는 취소·닫기 버튼이 비활성되고 Esc·바깥 누름·뒤로 가기로도 닫히지 않습니다. 작업이 끝나면 open을 false로 바꾸거나 loading을 끄세요.
- `noPadding` · `boolean | undefined` · 기본값 `false` — 컨테이너 본문의 기본 안쪽 여백을 제거합니다.
- `height` · `string | undefined` — 콘텐츠 또는 표시 영역의 높이입니다. 플랫폼별 타입의 단위를 따릅니다.
- `confirmVariant` · `"primary" | "danger" | "success" | undefined` · 기본값 `"primary"` — 확인 버튼의 강조 스타일입니다.
- `footerSize` · `"sm" | "md" | "lg" | undefined` · 기본값 `"md"` — 모달 푸터 버튼의 크기 규격입니다.
- `header` · `ReactNode` — 제목 자리를 대신하는 내용입니다. 제목 태그(h2)가 아닌 상자에 넣으므로 버튼·배지를 함께 둘 수 있고, 제목 문장이 필요하면 앱이 h2 등을 직접 넣습니다. 대화상자 이름은 이 영역으로 연결합니다.
- `footer` · `ReactNode` — 기본 푸터 대신 배치할 콘텐츠입니다.
- `children` · `ReactNode` · 필수 — 기본 콘텐츠 영역에 배치할 요소입니다.
- `ariaLabel` · `string | undefined` — 대화상자의 접근성 이름입니다. 명시하면 시각적 제목보다 우선합니다. 헤더를 숨겨도 이름 또는 title을 유지하며, 둘 다 없으면 '대화상자'를 사용합니다.
- `ariaDescribedBy` · `string | undefined` — 대화상자를 설명하는 요소의 id입니다. 화면 낭독기가 이름 다음에 읽습니다.
- `role` · `"dialog" | "alertdialog"` · 기본값 `"dialog"` — 창의 역할입니다. 사용자에게 확인이나 답을 요구하는 창(삭제 확인·경고)은 "alertdialog"로 두어 화면 낭독기가 바로 알리게 합니다. Native는 React Native Web에서만 역할을 바꾸고, 기기에서는 대화상자로 읽습니다.
- `returnFocus` · `FocusReturn | undefined` — 닫힘 애니메이션이 끝난 뒤 초점을 보낼 요소입니다. 요소·ref·요소를 돌려주는 함수를 받으며 닫힐 때 최신 값을 읽습니다. 반응형 헤더처럼 버튼이 교체되면 ref나 함수로 현재 버튼을 지정하세요. 대상이 없거나 제거되면 원래 열기 버튼, 남아 있는 상위 창 순서로 복귀합니다. React·Vue 웹 전용입니다.
