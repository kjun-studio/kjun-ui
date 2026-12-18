# KjunDrawer

화면 가장자리에서 작업 영역을 엽니다.

- 분류: Layout (화면과 영역 구성)
- 문서: https://ui.kjun.dev/components/drawer?platform=native
- 다른 이름: 드로어, 사이드 패널, 하단 패널, BottomSheet, 바텀시트
- 쓰임: 하단 Drawer 레시피

## 동작과 책임

별도 영역을 열림 값에 연결합니다. 닫기 통지를 외부 값에 반영하고 내부 업무 완료 여부는 소비자가 판단합니다.

## 상태·크기

열림 상태와 위치·크기·헤더 표시를 제어합니다. 열린 동안 배경 스크롤을 잠그고 최상위 레이어의 닫기 동작을 처리합니다. 안전 영역은 KjunProvider의 safeArea를 따르고(safeArea={false}로 끔), 위·아래 Drawer는 내용 높이에 맞추고 반대쪽 끝에서 48px을 비운 높이까지 커지며 넘치면 본문만 스크롤합니다. 화면 쪽 모서리는 16px로 둥글고, 640px보다 넓은 화면에서는 최대 640px 폭으로 가운데에 놓입니다. 좌·우 Drawer는 640px 이하 화면에서 뒤 화면을 48px 남깁니다. 머리·본문·바닥글은 구분선 없이 여백으로 나눕니다(제목 아래 16px, 본문 아래 20px). 긴 제목은 줄바꿈하며 닫기 버튼과 12px 떨어지고, 제목과 header가 없으면 닫기 버튼만 둡니다. 바닥글은 버튼을 12px 간격으로 오른쪽에 모으고(640px 이하의 아래 Drawer에서는 버튼과 KjunFormActions의 버튼이 폭을 같게 나눠 채우며, fill="primary"를 주면 그 비율을 따름), 직접 만든 배치 요소 하나를 넣으면 전체 폭을 그대로 씁니다. headerActions는 제목 줄의 닫기 버튼 앞에 4px 간격으로 놓입니다. 아래 Drawer에 handle을 켜면 위쪽에 36×4px 손잡이가 생기고, 손잡이나 헤더를 끌어내리면 패널이 따라 내려오며 64px 넘게 끌거나 빠르게 내리면 닫힙니다. 접근성 이름은 ariaLabel, 제목·header 영역, 기본 이름(패널) 순서로 정합니다. Native는 화면 키보드를 피합니다(avoidKeyboard).

## 플랫폼 차이

Vue v-model:open과 React·Native open·onOpenChange를 사용합니다. Vue는 headerActions·footer를 슬롯으로 받습니다. 웹은 레이어 포커스·스크롤과 returnFocus를, Native는 Modal과 뒤로 가기 경로를 처리합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunButton, KjunInput, KjunFormActions, KjunDrawer, useKjunFeedback } from "@kjun-ui/native";
import { Text, View } from "react-native";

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
    <View>
      <View>
        <KjunButton onPress={openDialog}>
          <Text>{"패널 열기"}</Text>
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
            onChangeText={value => setState(state => ({ ...state, input: value }))}
            ariaLabel={"입력 예제"}
            clearable={true} />
          <KjunButton onPress={showToast}>
            <Text>{"알림 표시"}</Text>
          </KjunButton>
        </KjunDrawer>
      </View>
      <Text>
        {state.result}
      </Text>
    </View>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다. 이 예제는 `KjunFeedbackProvider`로 감싼 영역(docs/feedback.md)도 필요합니다.

## Props

- `open` · `boolean` · 필수 — 현재 열림 여부입니다. 생략 시 내부 상태를 사용하는지는 개별 계약을 따릅니다.
- `onOpenChange` · `(v: boolean) => void` · 필수 — 요청된 다음 열림 여부를 전달합니다. 제어형 사용 시 open에 반영하세요.
- `title` · `string | undefined` — 헤더·알림·패널의 제목입니다.
- `position` · `"top" | "bottom" | "left" | "right" | undefined` · 기본값 `"right"` — 드로어가 열리는 화면 가장자리입니다.
- `width` · `number | undefined` — 컨테이너 또는 표시 영역의 너비입니다.
- `closable` · `boolean | undefined` · 기본값 `true` — 닫기 버튼을 표시합니다.
- `closeOnOverlay` · `boolean | undefined` · 기본값 `true` — 배경 오버레이 클릭·누름으로 닫기를 허용합니다.
- `closeOnEsc` · `boolean | undefined` · 기본값 `true` — 웹 Escape 또는 지원 플랫폼의 뒤로 가기로 닫기를 허용합니다.
- `noPadding` · `boolean | undefined` · 기본값 `false` — 컨테이너 본문의 기본 안쪽 여백을 제거합니다.
- `header` · `ReactNode` — 기본 헤더 대신 배치할 콘텐츠입니다.
- `headerActions` · `ReactNode` — 제목 줄의 보조 행동(초기화·편집 등)입니다. 닫기 버튼 앞에 4px 간격으로 놓이고 제목은 남은 폭에서 줄바꿈합니다. Vue는 headerActions 슬롯입니다.
- `footer` · `ReactNode` — 기본 푸터 대신 배치할 콘텐츠입니다.
- `children` · `ReactNode` — 기본 콘텐츠 영역에 배치할 요소입니다.
- `renderScrollView` · `(props: ScrollViewProps) => ReactNode` — 본문의 스크롤 영역을 앱이 만든 것으로 바꿉니다. 보이는 행만 그리는 FlatList나, ref와 스크롤 이벤트가 필요한 ScrollView에 씁니다. 드로어가 자기 스크롤에 주던 속성(본문 크기와 여백, 키보드 처리, children)을 받으므로 그대로 펼쳐 넣으세요. 머리말·바닥글·크기·안전 영역은 드로어가 그대로 맡습니다.
- `onClose` · `(() => void) | undefined` — 닫기 행동 또는 메뉴 닫힘을 통지합니다.
- `onAfterClose` · `(() => void) | undefined` — 닫힘 애니메이션이 끝난 뒤 한 번 호출합니다. iOS는 시스템 창이 실제로 닫힐 때(onDismiss)까지 기다리므로 여기서 다음 Modal을 띄워도 됩니다. 기기에서는 아직 확인하지 않았습니다.
- `ariaLabel` · `string | undefined` — 패널의 접근성 이름입니다. 생략하면 제목이나 header 영역을 이름으로 연결하고, 둘 다 없으면 "패널"로 읽습니다.
- `ariaDescribedBy` · `string | undefined` — 패널을 설명하는 요소 id입니다. 이름 다음에 읽습니다. Native는 React Native Web에서만 연결합니다.
- `handle` · `boolean | undefined` · 기본값 `false` — 아래 Drawer 위쪽에 36×4px 손잡이를 둡니다. 손잡이나 헤더를 아래로 끌면 패널이 따라 내려오고, 64px 넘게 끌거나 빠르게 내리면 닫힙니다. 그보다 적게 끌면 제자리로 돌아갑니다. 닫기 버튼·Esc·뒤 화면 누르기는 그대로입니다. position이 bottom일 때만 그립니다.
- `safeArea` · `boolean | undefined` · 기본값 `true` — KjunProvider의 안전 영역을 반영합니다. 위·좌우 Drawer는 안쪽 위, 아래·좌우 Drawer는 footer 아래 여백으로 넣고, 시트는 반대쪽 안전 영역을 높이 상한에서 비워 둡니다. false면 모두 0입니다.
- `maxHeight` · `number | undefined` · 기본값 `화면 높이 − 반대쪽 안전 영역 − 48px` — 위·아래 Drawer의 전체 높이 상한(px)입니다. 넘치면 본문만 스크롤하고 머리글·footer는 고정합니다. 좌우 Drawer에는 쓰지 않습니다.
- `avoidKeyboard` · `boolean | undefined` · 기본값 `true` — 화면 키보드가 패널을 가리지 않게 합니다. 아래 Drawer는 키보드 위로 올라가고 다른 위치는 높이를 줄입니다. 기기에서만 동작합니다.
