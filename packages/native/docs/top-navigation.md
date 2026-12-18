# KjunTopNavigation

화면 제목과 앞쪽 탐색·보조 행동을 배치합니다.

- 분류: Navigation (이동과 탐색)
- 문서: https://ui.kjun.dev/components/top-navigation?platform=native
- 다른 이름: 상단 탐색, 헤더, 상단바
- 쓰임: 모바일 화면 구성

## 동작과 책임

뒤로 가기와 라우팅은 앱이 연결합니다. 안전 영역은 앱이 KjunProvider의 safeArea로 한 번 전달하고, 화면 가장자리가 아닌 곳(Drawer·모달 머리글)에서는 safeArea={false}로 끕니다.

## 상태·크기

구분선 없이 20px·600 굵기 제목을 표시합니다. 설명은 제목 아래에 배치합니다. 막대는 항상 한 줄이라 긴 제목은 말줄임하고, 아이콘 행동은 크기를 유지한 채 다음 줄로 넘어가지 않습니다. 문구 행동은 제목의 120px 기준 폭을 남기는 데까지만 넓어지고 넘치면 한 줄 말줄임하며, 앞쪽 탐색 영역은 최대 40% 폭에서 버튼 문구를 한 줄 말줄임합니다. 내부 Button은 최소 44px 높이, IconToggle은 44px 영역을 사용하며 아이콘은 24px입니다. 양끝의 아이콘 전용 컨트롤은 터치 영역을 안쪽 여백까지 넓히고 아이콘을 콘텐츠 시작·끝선에 맞춥니다. variant와 안전 영역은 소비자가 제공합니다.

## 플랫폼 차이

웹 header와 Native View는 모두 일반 배치 흐름에 공간을 차지합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunButton, KjunTopNavigation } from "@kjun-ui/native";
import { Text, View } from "react-native";

export default function Example() {
  const [state, setState] = useState({
    "result": ""
  });
  function back() {
    setState(state => ({ ...state, result: "뒤로 가기 요청" }));
  }
  function action0() {
    setState(state => ({ ...state, result: "저장 요청" }));
  }
  return (
    <View>
      <View style={{
        "width": 390,
        "maxWidth": "100%"
      }}>
        <KjunTopNavigation
          title={"프로젝트 설정"}
          description={"변경할 내용을 선택하세요."}
          leading={<>
            <KjunButton
              ariaLabel={"뒤로 가기"}
              prefixIcon={"arrow-left"}
              variant={"ghost"}
              size={"sm"}
              disabled={false}
              onPress={back}>
              <Text>{""}</Text>
            </KjunButton>
          </>}
          actions={<>
            <KjunButton variant={"ghost"} size={"sm"} disabled={false} loading={false} onPress={action0}>
              <Text>{"저장"}</Text>
            </KjunButton>
          </>} />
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

- `title` · `string` · 필수 — 영역이나 행의 제목입니다. 긴 문구는 줄바꿈합니다.
- `description` · `string | undefined` — 제목 또는 행동을 보충하는 설명입니다.
- `leading` · `ReactNode` — 뒤로 가기 등 앞쪽 탐색 행동입니다.
- `actions` · `ReactNode` — 화면의 보조 행동 묶음입니다.
- `safeArea` · `boolean | undefined` · 기본값 `true` — KjunProvider의 safeArea(웹은 없으면 브라우저 env(safe-area-inset-*))만큼 화면 가장자리에서 띄웁니다. 기본값 true이며, 앱이 이미 그 공간을 비웠거나(Drawer 안, SafeAreaView 안) 화면 가장자리가 아닌 곳에 놓을 때 false로 끕니다.
- `surface` · `boolean | undefined` · 기본값 `true` — 표면색(surface) 바탕을 그립니다. 기본값 true이며 false면 바탕 없이 부모 배경이 그대로 보입니다. 헤더·하단 탭바·하단 버튼 영역에서는 화면 바탕과 이어져 별도의 띠처럼 보이지 않게 할 때 씁니다. 내용이 그 뒤로 스크롤되는 고정 영역에는 바탕을 두세요.

## 상태 소유

- 뒤로 가기와 라우팅은 앱이 연결합니다. 안전 영역은 앱이 KjunProvider의 safeArea로 한 번 전달하고, 화면 가장자리가 아닌 곳(Drawer·모달 머리글)에서는 safeArea={false}로 끕니다.
- 웹 header와 Native View는 모두 일반 배치 흐름에 공간을 차지합니다.
