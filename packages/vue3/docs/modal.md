# KjunModal

현재 흐름에서 확인이나 입력을 수행하고 이전 포커스로 돌아갑니다.

- 분류: Layout (화면과 영역 구성)
- 문서: https://ui.kjun.dev/components/modal?platform=vue3
- 다른 이름: 모달, 대화상자, 다이얼로그
- 쓰임: 저장 폼, 삭제 확인

## 동작과 책임

confirm은 확인 요청을 전달합니다. 성공 후 소비자가 열림 값을 바꾸고 취소·닫기 요청에도 외부 열림 상태를 반영합니다.

## 상태·크기

열림·확인 중·확인 비활성·헤더/푸터 표시를 조합합니다. closable·closeOnEsc·closeOnOverlay로 닫힘 경로를 제어합니다.

## 플랫폼 차이

Vue v-model:open과 React·Native open·onOpenChange를 사용합니다. React·Vue는 returnFocus에 요소·ref·함수를 전달해 닫힌 뒤 돌아갈 현재 버튼을 지정할 수 있습니다. Native는 Modal·뒤로 가기를 처리하며 HTML 폼 제출은 별도로 연결합니다.

## 기본 사용법

```vue
<template>
  <div>
    <div>
      <KjunButton @click="openDialog">
        모달 열기
      </KjunButton>
      <KjunModal
        v-model:open="state.open"
        title="작업 확인"
        size="md"
        confirm-text="확인"
        :show-footer="true"
        :loading="false"
        :confirm-disabled="false"
        @confirm="confirm">
        <KjunInput v-model="state.input" aria-label="입력 예제" :clearable="true" />
        <KjunButton @click="showToast">
          알림 표시
        </KjunButton>
      </KjunModal>
    </div>
    <output>
      {{ state.result }}
    </output>
  </div>
</template>

<script setup>
import { reactive } from "vue";
import { KjunButton, KjunInput, KjunModal, useKjunFeedback } from "@kjun-ui/vue3";

const state = reactive({
  "open": false,
  "result": "",
  "input": ""
});
const feedback = useKjunFeedback();

function openDialog() {
  state.open = true;
}

function confirm() {
  state.open = false;
  state.result = "저장했습니다";
}

function showToast() {
  feedback.toast.info("열린 레이어의 영역 알림", { duration: 0 });
}
</script>
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다. 이 예제는 `KjunFeedbackProvider`로 감싼 영역(docs/feedback.md)도 필요합니다.

## Props

- `open` · `boolean` · 필수 — 현재 열림 여부입니다. 생략 시 내부 상태를 사용하는지는 개별 계약을 따릅니다.
- `title` · `string` · 기본값 `""` — 헤더·알림·패널의 제목입니다.
- `size` · `"sm" | "md" | "lg" | "xl" | "full"` · 기본값 `"md"` — 이 컴포넌트의 크기 규격을 선택합니다.
- `closable` · `boolean` · 기본값 `true` — 닫기 버튼을 표시합니다.
- `closeOnOverlay` · `boolean` · 기본값 `true` — 배경 오버레이 클릭·누름으로 닫기를 허용합니다.
- `closeOnEsc` · `boolean` · 기본값 `true` — 웹 Escape 또는 지원 플랫폼의 뒤로 가기로 닫기를 허용합니다.
- `showHeader` · `boolean` · 기본값 `true` — 모달 기본 머리를 표시합니다. 제목과 header가 모두 없으면 제목 줄 없이 닫기 버튼만 오른쪽에 둡니다.
- `showFooter` · `boolean` · 기본값 `false` — 기본 푸터 영역을 표시합니다.
- `showConfirmButton` · `boolean` · 기본값 `true` — 모달 기본 푸터의 확인 버튼을 표시합니다.
- `showCancelButton` · `boolean` · 기본값 `true` — 모달 기본 푸터의 취소 버튼을 표시합니다.
- `confirmText` · `string` — 확인 버튼 문구입니다.
- `cancelText` · `string` — 취소 버튼 문구입니다.
- `form` · `string` — 페이지의 다른 곳에 있는 <form>의 id입니다. 확인 버튼이 그 폼을 제출하고, 입력칸에서 Enter를 눌러도 제출됩니다. 모달 본문의 폼에 숨은 제출 버튼을 둘 필요가 없습니다. 저장은 폼의 submit 이벤트에서 처리하세요.
- `confirmDisabled` · `boolean` · 기본값 `false` — 확인 버튼의 실행을 막습니다.
- `loading` · `boolean` · 기본값 `false` — 확인 버튼에 진행 표시를 합니다. 진행 중에는 취소·닫기 버튼이 비활성되고 Esc·바깥 누름·뒤로 가기로도 닫히지 않습니다. 작업이 끝나면 open을 false로 바꾸거나 loading을 끄세요.
- `noPadding` · `boolean` · 기본값 `false` — 컨테이너 본문의 기본 안쪽 여백을 제거합니다.
- `height` · `string` — 콘텐츠 또는 표시 영역의 높이입니다. 플랫폼별 타입의 단위를 따릅니다.
- `confirmVariant` · `"primary" | "danger" | "success"` · 기본값 `"primary"` — 확인 버튼의 강조 스타일입니다.
- `footerSize` · `"sm" | "md" | "lg"` · 기본값 `"md"` — 모달 푸터 버튼의 크기 규격입니다.
- `ariaLabel` · `string` — 대화상자의 접근성 이름입니다. 명시하면 시각적 제목보다 우선합니다. 헤더를 숨겨도 이름 또는 title을 유지하며, 둘 다 없으면 '대화상자'를 사용합니다.
- `ariaDescribedBy` · `string` — 대화상자를 설명하는 요소의 id입니다. 화면 낭독기가 이름 다음에 읽습니다.
- `role` · `"dialog" | "alertdialog"` · 기본값 `"dialog"` — 창의 역할입니다. 사용자에게 확인이나 답을 요구하는 창(삭제 확인·경고)은 "alertdialog"로 두어 화면 낭독기가 바로 알리게 합니다. Native는 React Native Web에서만 역할을 바꾸고, 기기에서는 대화상자로 읽습니다.
- `returnFocus` · `FocusReturn` — 닫힘 애니메이션이 끝난 뒤 초점을 보낼 요소입니다. 요소·ref·요소를 돌려주는 함수를 받으며 닫힐 때 최신 값을 읽습니다. 반응형 헤더처럼 버튼이 교체되면 ref나 함수로 현재 버튼을 지정하세요. 대상이 없거나 제거되면 원래 열기 버튼, 남아 있는 상위 창 순서로 복귀합니다. React·Vue 웹 전용입니다.

## Events

- `update:open` — update:open 이벤트를 통지합니다.
- `close` — close 이벤트를 통지합니다.
- `after-close` — after-close 이벤트를 통지합니다.
- `cancel` — cancel 이벤트를 통지합니다.
- `confirm` — confirm 이벤트를 통지합니다.

## Slots

- `default` · `제공 데이터 없음` — default 영역의 기본 내용을 교체합니다.
- `header` · `제공 데이터 없음` — header 영역의 기본 내용을 교체합니다.
- `footer` · `제공 데이터 없음` — footer 영역의 기본 내용을 교체합니다.
