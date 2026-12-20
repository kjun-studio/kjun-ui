# KjunSheet

화면 아래에서 올라오는 시트로 옵션 선택·필터·짧은 입력을 엽니다.

- 분류: Layout (화면과 영역 구성)
- 문서: https://ui.kjun.dev/components/sheet?platform=native
- 다른 이름: 시트, 하단 시트, 하단 패널, BottomSheet, 바텀시트
- 쓰임: 하단 시트 레시피, 모바일 옵션·필터

## 동작과 책임

열림 값을 연결하고, 닫기 통지를 외부 값에 반영합니다. 손잡이 누르기·끌어내리기, 뒤 화면 누르기, Escape·뒤로 가기로 닫히므로 닫기 버튼은 기본으로 두지 않습니다(closable로 켬). detents로 멈출 높이를 auto(내용 높이)·half(화면 절반)·full(위쪽 48px을 남긴 높이) 중에서 고르고, 여러 개면 손잡이가 다음 높이로 바꾸는 버튼이 됩니다. 앱이 높이를 옮기려면 detent를 연결하고, 지도·목록 위에 시트를 띄워 둔 채 뒤 화면을 쓰려면 dimFrom으로 흐림과 모달이 시작되는 높이를 정합니다. 넓은 화면의 측면 작업 영역은 KjunDrawer를 사용하세요.

## 상태·크기

매번 defaultDetent(없으면 첫 높이)로 열립니다. 손잡이나 헤더를 끌면 높이가 따라 바뀌고, 놓으면 가장 가까운 높이에 멈춥니다. 빠르게 튕기면 그 방향의 다음 높이로 갑니다. 가장 낮은 높이보다 64px 넘게 끌어내리거나 빠르게 내리면 닫힙니다(closeOnDrag={false}로 끔). 터치로 본문을 맨 위에서 끌어내리면 시트가 함께 내려가고, 더 높은 단계가 남아 있으면 위로 끌 때 시트가 먼저 커집니다. 본문 안에 휠이나 지도처럼 자체 세로 동작이 있으면 bodyDrag={false}로 끕니다. 위쪽 모서리는 16px로 둥글고, 640px보다 넓은 화면에서는 최대 640px 폭으로 가운데에 놓입니다. 640px 이하에서는 바닥글 버튼이 폭을 나눠 채웁니다. 안전 영역은 KjunProvider의 safeArea를 따르며 화면 키보드가 나오면 키보드 위로 올라갑니다(avoidKeyboard, 웹은 visualViewport). dimFrom보다 낮게 멈춘 동안은 배경을 흐리지 않고 뒤 화면을 누를 수 있으며 포커스를 가두지 않습니다. 높이가 여러 개면 손잡이가 현재 높이(내용 높이·절반·전체)를 화면 낭독기에 알립니다. description은 제목 아래 4px에 고정 표시되며 aria-describedby로 자동 연결됩니다. 본문에 스크롤 여분이 남아 있을 때는 위·아래 가장자리에 표면 페이드를 표시합니다. 접근성 이름은 ariaLabel, 제목·header 영역, 기본 이름(패널) 순서로 정합니다.

## 플랫폼 차이

Vue는 v-model:open·v-model:detent와 detent-change 이벤트, header·headerActions·footer 슬롯을 사용합니다. React·Native는 open·onOpenChange·detent·onDetentChange와 해당 prop을 사용합니다. 웹은 레이어 포커스·스크롤과 returnFocus를, Native는 Modal과 뒤로 가기, 화면 낭독기의 닫기 제스처를 처리합니다. Native는 dimFrom을 주면 Modal 창 대신 렌더링한 위치에 겹쳐 그리므로 화면의 최상위 View에 둡니다. 기기에서는 가장 높은 단계의 긴 본문을 끌어내려도 시트가 내려가지 않으므로 손잡이나 헤더를 끌어내립니다. Native는 renderScrollView로 본문 스크롤을 앱의 목록으로 바꿀 수 있습니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunButton, KjunRadioGroup, KjunFormActions, KjunSheet } from "@kjun-ui/native";
import { Text, View } from "react-native";

const options = [
  {
    "value": "최신순",
    "label": "최신순"
  },
  {
    "value": "인기순",
    "label": "인기순"
  },
  {
    "value": "가격 낮은순",
    "label": "가격 낮은순"
  }
];

export default function Example() {
  const [state, setState] = useState({
    "open": false,
    "sort": "최신순",
    "result": ""
  });
  function openSheet() {
    setState(state => ({ ...state, open: true }));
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
        <KjunButton onPress={openSheet}>
          <Text>{"시트 열기"}</Text>
        </KjunButton>
        <KjunSheet
          open={state.open}
          onOpenChange={value => setState(state => ({ ...state, open: value }))}
          title={"필터"}
          footer={<>
            <KjunFormActions confirmText={"적용"} onCancel={cancel} onConfirm={apply} />
          </>}>
          <KjunRadioGroup
            value={state.sort}
            onValueChange={value => setState(state => ({ ...state, sort: value }))}
            ariaLabel={"정렬"}
            options={options} />
        </KjunSheet>
      </View>
      <Text>
        {state.result}
      </Text>
    </View>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `open` · `boolean` · 필수 — 현재 열림 여부입니다. 생략 시 내부 상태를 사용하는지는 개별 계약을 따릅니다.
- `onOpenChange` · `(open: boolean) => void` · 필수 — 요청된 다음 열림 여부를 전달합니다. 제어형 사용 시 open에 반영하세요.
- `title` · `string | undefined` — 헤더·알림·패널의 제목입니다.
- `description` · `string | undefined` — 제목 아래에 고정 표시하는 보조 설명입니다. 화면 낭독기의 설명(aria-describedby)으로 자동 연결하며, header로 제목 영역을 교체하면 표시하지 않습니다.
- `header` · `ReactNode` — 기본 헤더 대신 배치할 콘텐츠입니다.
- `headerActions` · `ReactNode` — 제목 줄의 보조 행동(초기화·편집 등)입니다. 닫기 버튼 앞에 4px 간격으로 놓이고 제목은 남은 폭에서 줄바꿈합니다. Vue는 headerActions 슬롯입니다.
- `footer` · `ReactNode` — 기본 푸터 대신 배치할 콘텐츠입니다.
- `children` · `ReactNode` — 기본 콘텐츠 영역에 배치할 요소입니다.
- `detents` · `("auto" | "half" | "full")[]` · 기본값 `["auto"]` — 시트가 멈출 수 있는 높이입니다. auto는 내용 높이, half는 화면의 절반, full은 높이 상한입니다. 같은 높이가 되는 단계는 하나로 합칩니다. 여러 개면 끌어서 높이를 바꾸고, 손잡이를 누르면 다음 높이로 갑니다.
- `defaultDetent` · `"auto" | "half" | "full"` · 기본값 `detents의 첫 값` — 열 때마다 처음 보일 높이입니다. detents에 없는 값이면 첫 값을 씁니다.
- `detent` · `"auto" | "half" | "full"` — 앱이 시트를 옮길 높이입니다. 열 때는 이 높이로 열고, 열린 동안 값이 바뀌면 그 높이로 움직입니다(검색칸에 들어가면 full로 올리기 등). 끌기·손잡이로 바뀐 높이는 onDetentChange로 알리므로 값에 반영하세요. detents에 없는 값은 무시합니다.
- `onDetentChange` · `((detent: KjunSheetDetent) => void) | undefined` — 끌기나 손잡이로 다른 높이에 멈췄을 때 그 높이(auto·half·full)를 알립니다. Vue는 detent-change 이벤트입니다.
- `dimFrom` · `"auto" | "half" | "full"` · 기본값 `없음(항상 흐림)` — 뒤 화면을 흐리고 시트를 모달로 바꾸는 가장 낮은 높이입니다. 이보다 낮게 멈춘 동안은 배경을 흐리지 않고 뒤 화면이 터치를 받습니다. dimFrom을 주면 Modal 창 대신 시트를 렌더링한 위치에 겹쳐 그리므로 화면의 최상위 View(전체 화면 컨테이너)의 마지막 자식으로 두세요. Android 뒤로 가기는 계속 시트를 닫습니다.
- `handle` · `boolean | undefined` · 기본값 `true` — 위쪽에 36×4px 손잡이를 둡니다. 손잡이나 헤더를 끌면 시트가 따라오고, 누르면 높이가 하나일 때는 닫고 여러 개일 때는 다음 높이로 바꿉니다. 꺼도 헤더는 끌 수 있습니다.
- `closable` · `boolean | undefined` · 기본값 `false` — 제목 줄 끝에 닫기 버튼을 둡니다. 기본은 손잡이·끌어내리기·뒤 화면·Escape(Native는 뒤로 가기)로 닫습니다.
- `closeOnOverlay` · `boolean | undefined` · 기본값 `true` — 배경 오버레이 클릭·누름으로 닫기를 허용합니다.
- `closeOnEsc` · `boolean | undefined` · 기본값 `true` — 웹 Escape 또는 지원 플랫폼의 뒤로 가기로 닫기를 허용합니다.
- `closeOnDrag` · `boolean | undefined` · 기본값 `true` — 가장 낮은 높이보다 64px 넘게 끌어내리거나 빠르게 내리면 닫습니다. false면 가장 낮은 높이로 돌아가고, 높이가 하나뿐이면 손잡이를 눌러도 닫지 않습니다.
- `bodyDrag` · `boolean | undefined` · 기본값 `true` — 터치로 본문을 맨 위에서 끌어내리면 시트가 따라 내려가고, 더 높은 단계가 있으면 위로 끌 때 시트가 먼저 커집니다. 본문 안에 휠·지도처럼 자체 세로 동작이 있으면 false로 끕니다. 웹은 안쪽의 다른 세로 스크롤 영역에서 시작한 드래그를 그 영역에 맡깁니다. Native는 본문 자체의 스크롤 위치만 보므로, 본문 안에 세로 스크롤 목록을 따로 두면 false로 끄세요.
- `noPadding` · `boolean | undefined` · 기본값 `false` — 컨테이너 본문의 기본 안쪽 여백을 제거합니다.
- `renderScrollView` · `(props: ScrollViewProps) => ReactNode` — 본문의 스크롤 영역을 앱이 만든 것으로 바꿉니다. 보이는 행만 그리는 FlatList나, ref와 스크롤 이벤트가 필요한 ScrollView에 씁니다. 받은 속성(본문 크기와 여백, 키보드 처리, 스크롤 위치·내용 크기 알림, children)을 그대로 펼쳐 넣으세요. 직접 onScroll을 줄 때는 받은 onScroll도 함께 호출해야 본문 끌어내리기와 auto 높이가 맞습니다.
- `onClose` · `(() => void) | undefined` — 닫기 행동 또는 메뉴 닫힘을 통지합니다.
- `onAfterClose` · `(() => void) | undefined` — 닫힘 애니메이션이 끝난 뒤 한 번 호출합니다. iOS는 시스템 창이 실제로 닫힐 때(onDismiss)까지 기다리므로 여기서 다음 Modal을 띄워도 됩니다. 기기에서는 아직 확인하지 않았습니다.
- `ariaLabel` · `string | undefined` — 시트의 접근성 이름입니다. 생략하면 제목이나 header 영역을 이름으로 연결하고, 둘 다 없으면 "패널"로 읽습니다. Native 기기는 header 영역을 이름으로 연결하지 못하므로 title 없이 header만 쓸 때는 ariaLabel을 주세요.
- `ariaDescribedBy` · `string | undefined` — 시트를 설명하는 요소 id입니다. 이름 다음에 읽습니다. Native는 React Native Web에서만 연결합니다.
- `safeArea` · `boolean | undefined` · 기본값 `true` — KjunProvider의 안전 영역을 반영합니다. 아래쪽 안전 영역은 시트 안쪽 여백으로 넣고, 위쪽 안전 영역은 높이 상한에서 비워 둡니다. false면 모두 0입니다.
- `maxHeight` · `number | undefined` · 기본값 `화면 높이 − 위쪽 안전 영역 − 48px` — 시트의 높이 상한(px)입니다. full 높이도 이 값을 넘지 않습니다. 넘치면 본문만 스크롤하고 머리글·footer는 고정합니다.
- `avoidKeyboard` · `boolean | undefined` · 기본값 `true` — 화면 키보드가 시트를 가리지 않게 키보드 위로 올리고 높이 상한을 줄입니다. 기기에서만 동작합니다.
