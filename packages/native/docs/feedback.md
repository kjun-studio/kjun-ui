# 피드백 서비스

영역별 Toast·Confirm·Prompt를 연결합니다.

- 문서: https://ui.kjun.dev/feedback?platform=native

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunButton, useKjunFeedback } from "@kjun-ui/native";
import { Text, View } from "react-native";

export default function Example() {
  const [state, setState] = useState({
    "result": ""
  });
  const feedback = useKjunFeedback();
  function showToast() {
    feedback.toast.success("저장했습니다", {
      "title": "저장 완료",
      "duration": 0,
      "closable": true
    });
  }
  async function requestConfirm() {
    // onConfirm이 실패하면 창에 오류가 남고, 결과는 true(확인) 또는 false(취소)로만 끝납니다.
    const confirmed = await feedback.confirm({
        title: "변경을 저장할까요?",
        message: "확인하면 변경 사항을 저장합니다.",
        confirmText: "확인",
        cancelText: "취소",
        type: "success",
        onConfirm: async () => {
          // 저장 요청을 연결하는 위치입니다.
        },
    });
    setState(state => ({ ...state, result: String(confirmed) }));
  }
  async function requestPrompt() {
    const result = await feedback.prompt({
        title: "목록 이름 입력",
        message: "두 글자 이상의 이름을 입력하세요.",
        confirmText: "확인",
        cancelText: "취소",
        type: "success",
        initialValue: "",
        label: "목록 이름",
        maxLength: 20,
        validator: value => value.trim().length > 1 || "두 글자 이상 입력하세요.",
    });
    setState(state => ({ ...state, result: String(result) }));
  }
  async function requestAlert() {
    await feedback.alert({
        title: "저장했습니다",
        message: "변경 사항이 모든 기기에 반영됩니다.",
        confirmText: "확인",
        type: "success",
    });
    setState(state => ({ ...state, result: "확인함" }));
  }
  return (
    <View>
      <View>
        <KjunButton onPress={showToast}>
          <Text>{"Toast 표시"}</Text>
        </KjunButton>
        <KjunButton onPress={requestConfirm}>
          <Text>{"Confirm 요청"}</Text>
        </KjunButton>
        <KjunButton onPress={requestPrompt}>
          <Text>{"Prompt 요청"}</Text>
        </KjunButton>
        <KjunButton onPress={requestAlert}>
          <Text>{"Alert 요청"}</Text>
        </KjunButton>
      </View>
      <Text>
        {state.result}
      </Text>
    </View>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다. 이 예제는 `KjunFeedbackProvider`로 감싼 영역(docs/feedback.md)도 필요합니다.

## 메서드

- `toast.success` · `(message: string, options?: Partial<ToastOptions>) => number` — 영역에 알림을 추가하고 ID를 반환합니다.
- `toast.error` · `(message: string, options?: Partial<ToastOptions>) => number` — 영역에 알림을 추가하고 ID를 반환합니다.
- `toast.warning` · `(message: string, options?: Partial<ToastOptions>) => number` — 영역에 알림을 추가하고 ID를 반환합니다.
- `toast.info` · `(message: string, options?: Partial<ToastOptions>) => number` — 영역에 알림을 추가하고 ID를 반환합니다.
- `toast.dismiss` · `(id: number) => void` — 지정한 알림을 제거합니다.
- `toast.clearAll` · `() => void` — 이 영역의 모든 알림을 제거합니다.
- `toast.update` · `(id: number, patch: ToastPatch) => void` — 보이는 알림의 문장·종류·제목·행동·시간을 그 자리에서 바꿉니다.
- `toast.loading` · `(message: string, options?: Omit<ToastOptions, "duration">) => number` — 돌아가는 아이콘의 알림을 보이고 ID를 돌려줍니다. toast.update로 결과 알림으로 바꿉니다.
- `toast.promise` · `<T>(promise: Promise<T> | (() => Promise<T>), messages: { loading; success; error }, options?) => Promise<T>` — 기다리는 동안 돌아가는 아이콘의 알림을 보이고, 끝나면 같은 알림을 성공 또는 오류로 바꿉니다.
- `confirm` · `(options: string | ConfirmOptions) => Promise<boolean>` — 확인 창을 요청합니다.
- `prompt` · `(options: string | PromptOptions) => Promise<string | null>` — 입력 창을 요청합니다.
- `alert` · `(options: string | AlertOptions) => Promise<void>` — 버튼 하나로 확인만 받는 알림 창을 요청합니다.

## 옵션

- `ToastOptions.title` · `string` — 알림의 보조 제목입니다.
- `ToastOptions.message` · `string` · 기본값 `호출 인자` — 알림 본문입니다.
- `ToastOptions.type` · `FeedbackTone | "error"` · 기본값 `호출 메서드` — 알림의 종류입니다.
- `ToastOptions.duration` · `number` · 기본값 `종류별 자동` — 자동 종료 시간(ms)입니다.
- `ToastOptions.closable` · `boolean` · 기본값 `true` — 닫기 버튼을 표시합니다.
- `ToastOptions.compact` · `boolean` · 기본값 `false` — 제목 없는 한 줄 알림을 내용 폭의 캡슐로 표시합니다.
- `ToastOptions.showProgress` · `boolean` — 더 이상 사용하지 않습니다.
- `ToastOptions.key` · `string` — 같은 key의 알림이 보이면 새로 쌓지 않고 그 알림을 바꿉니다.
- `ToastOptions.onDismiss` · `(reason: "timeout" | "close" | "action" | "api") => void` — 알림이 사라질 때 한 번 호출합니다.
- `ToastOptions.icon` · `string | false` · 기본값 `종류별 아이콘` — 종류의 상태 아이콘 대신 보일 아이콘입니다.
- `ToastOptions.action` · `{ label: string; onClick: () => void }` — 알림 안에 추가 행동을 제공합니다.
- `ConfirmOptions.title / PromptOptions.title / AlertOptions.title` · `string` · 기본값 `Confirm: 확인 / Prompt: 입력 / Alert: 알림` — 창의 제목입니다.
- `ConfirmOptions.message / PromptOptions.message / AlertOptions.message` · `string` — 창의 설명입니다.
- `ConfirmOptions.type / PromptOptions.type / AlertOptions.type` · `FeedbackTone` — 확인 버튼의 위험 강조 여부를 정합니다.
- `ConfirmOptions.confirmText / PromptOptions.confirmText / AlertOptions.confirmText` · `string` · 기본값 `"확인"` — 확인 버튼 문구입니다.
- `ConfirmOptions.cancelText / PromptOptions.cancelText` · `string` · 기본값 `"취소"` — 취소 버튼 문구입니다.
- `ConfirmOptions.onConfirm / AlertOptions.onConfirm` · `() => void | Promise<void>` — 확정 전에 실행할 비동기 작업입니다.
- `ConfirmOptions.signal / PromptOptions.signal / AlertOptions.signal` · `AbortSignal` — 앱이 요청을 바깥에서 닫습니다.
- `PromptOptions.initialValue` · `string` · 기본값 `""` — 입력 창의 초기 문자열입니다.
- `PromptOptions.validateOn` · `"submit" | "change"` · 기본값 `"submit"` — 검증 시점입니다.
- `PromptOptions.allowEmpty` · `boolean` · 기본값 `false` — 빈 값으로 확인할 수 있게 합니다.
- `PromptOptions.inputMode` · `"text" | "numeric" | "decimal" | "email" | "url" | "tel" | "search"` · 기본값 `"text"` — 화면 키보드 종류입니다.
- `PromptOptions.autoComplete` · `string` — 자동 완성 힌트입니다.
- `PromptOptions.multiline` · `boolean` · 기본값 `false` — 여러 줄 입력(Textarea)으로 엽니다.
- `PromptOptions.label` · `string` · 기본값 `title` — 입력칸 위 라벨입니다.
- `PromptOptions.maxLength` · `number` — 최대 글자 수입니다.
- `PromptOptions.requiredValue` · `string` — 정확히 이 값을 입력해야 확인할 수 있습니다.
- `PromptOptions.onConfirm` · `(value: string) => void | Promise<void>` — 입력을 확정하기 전에 실행할 작업입니다.
- `PromptOptions.placeholder` · `string` — 입력 안내 문자열입니다.
- `PromptOptions.validator` · `(value: string) => boolean | string | Promise<boolean | string>` — 입력 값을 검증합니다.

## 상태 소유

- 알림·요청 대기열·진행 중 표시·입력 초안: 해당 KjunFeedbackProvider 영역이 관리합니다.
- 토스트 개수: KjunFeedbackProvider의 maxToasts(기본 3)만큼 보입니다. 오류를 먼저, 그다음 최신 알림을 보이고, 나머지는 닫지 않고 시간을 멈춘 채 뒤에서 기다리며 마지막 카드 뒤에 겹친 가장자리와 '+N'으로 표시합니다. 여러 장이면 같은 폭으로 맞추고, 캡슐은 들어오는 가장자리 쪽에 모입니다. 새 알림은 그 가장자리에 가장 가깝게 놓이고, 짧은 간격으로 연달아 오면 한 번에 들어옵니다. 640px 이하 화면과 Native 휴대폰에서는 가장 최근의 오류(없으면 최신 알림) 한 장만 펼치고 나머지는 뒤에 겹칩니다. 어느 화면에서든 겹친 가장자리 버튼을 누르면 기다리는 알림까지 모두 펼치고, 같은 자리의 "알림 접기" 버튼·Esc·바깥 누르기로 다시 접습니다. 펼친 동안은 모든 알림이 멈추고, 화면보다 길면 스택 안에서 스크롤합니다. 접히거나 기다리는 알림도 화면 낭독기에는 도착할 때 한 번 읽힙니다. 마우스나 포커스가 어느 알림에든 있는 동안 스택 전체가 멈춥니다(터치 탭은 멈추지 않음).
- 토스트 닫기: 닫기 버튼 외에 터치로 옆으로 밀어 닫을 수 있고, 민 방향으로 이어서 사라집니다. 자동으로 닫히지 않는 알림(duration 0)은 closable이 false여도 닫기 버튼을 둡니다. 오류만 role=alert로 바로 읽히고 나머지는 role=status로 말이 끝난 뒤 읽힙니다. iOS VoiceOver에는 알림이 나타날 때 읽어 줍니다.
- 토스트 위치: KjunFeedbackProvider의 placement("top" 기본·"bottom")로 화면 위나 아래에 쌓습니다. 넓은 웹 화면은 오른쪽, 좁은 화면과 Native는 전체 폭입니다. 토스트는 KjunProvider의 safeArea(웹은 없으면 env(safe-area-inset-*))만큼 가장자리에서 더 떨어지고, offset으로 하단 내비게이션 높이처럼 거리를 더 둘 수 있습니다.
- 실제 저장·검증·성공 후 이동: 소비자가 콜백과 반환 Promise에서 처리합니다.
- Provider 해제: 미완료 Confirm은 false, Prompt는 null, Alert는 undefined로 정리하고 알림 타이머와 대기열을 제거합니다. controller로 받은 컨트롤러는 정리하지 않으며, Provider가 없는 동안 부른 요청은 다음에 마운트되는 Provider가 표시합니다.
- 컴포넌트 밖 호출: 모듈에서 const feedback = createKjunFeedback()을 한 번 만들고 <KjunFeedbackProvider controller={feedback}>에 넘기면 같은 confirm·prompt·alert·toast를 일반 함수에서 부를 수 있습니다. 한 컨트롤러를 동시에 두 Provider에 넘기지 마세요(개발 모드 경고).
- useKjunFeedback()은 KjunFeedbackProvider 안에서 호출합니다. Vue는 setup에서 호출합니다. createKjunFeedback()의 결과는 같은 메서드를 가지며 어디서든 호출합니다.
- Native KjunFeedbackProvider는 앱 화면을 감싸는 View가 부모 크기를 그대로 이어받습니다. 레이아웃을 바꾸려면 style을 넘깁니다.
