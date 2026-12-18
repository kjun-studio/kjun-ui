# KjunDataState

최초 조회·조건 변경·동일 조건 갱신·실패를 구분하여 표시합니다.

- 분류: Feedback (상태와 안내)
- 문서: https://ui.kjun.dev/components/data-state?platform=native
- 다른 이름: 데이터 상태, 조회 실패, 재시도
- 쓰임: 검색 필터, 조회 실패, 데이터 갱신, 로딩 표시

## 동작과 책임

요청은 소비자가 수행합니다. queryKey는 현재 조건, resultKey는 현재 데이터가 속한 조건이며 성공 시 데이터와 결과 키를 함께 갱신합니다.

## 상태·크기

갱신 표시는 본문을 밀지 않고 본문 위 가운데에 떠 있는 알약으로, 갱신 실패 경고는 본문 아래에 12px 간격으로 배치합니다. 결과가 없는 실패는 ErrorBoundary와 같은 Empty 구성으로 표시합니다. 빈 상태는 Empty를 사용하고 size에 따른 여백을 한 번만 적용하며, sm이면 Empty sm으로 표시합니다. emptyDescription은 제목 아래 설명이고 행동 버튼은 onEmptyAction(Vue @empty-action)이 있을 때만 표시합니다. 로딩·오류·빈 상태는 size별 최소 높이(sm 176px, md 240px, lg 320px)를 함께 써서 상태가 바뀌어도 높이가 튀지 않고 내용은 세로 가운데에 놓입니다(loadingPadding="none" 로딩은 제외). 긴 행동 문구는 줄바꿈합니다. 요청 취소·늦은 응답의 데이터 반영 방지는 소비자가 구현합니다.

## 플랫폼 차이

세 플랫폼 모두 생략한 resultKey와 명시적 null을 구분합니다. Vue는 loading·empty·error 슬롯(error는 error·retry를 받음), React·Native는 loadingContent·emptyContent·errorContent 요소를 사용합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunButton, KjunCard, KjunDataState } from "@kjun-ui/native";
import { Text, View } from "react-native";

export default function Example() {
  const [state, setState] = useState({
    "queryKey": "a",
    "resultKey": "a",
    "queryLoading": false,
    "queryError": null,
    "result": ""
  });
  function changeQuery() {
    setState(state => ({ ...state, queryKey: "b" }));
    setState(state => ({ ...state, queryLoading: true }));
  }
  function refresh() {
    setState(state => ({ ...state, queryLoading: true }));
  }
  function complete() {
    setState(state => ({ ...state, resultKey: state.queryKey }));
    setState(state => ({ ...state, queryLoading: false }));
    setState(state => ({ ...state, queryError: null }));
  }
  function fail() {
    setState(state => ({ ...state, queryLoading: false }));
    setState(state => ({ ...state, queryError: "조회에 실패했습니다" }));
  }
  function resetConditions() {
    setState(state => ({ ...state, result: "조건 초기화 요청" }));
  }
  function retry() {
    setState(state => ({ ...state, queryError: null }));
    setState(state => ({ ...state, queryLoading: true }));
  }
  return (
    <View>
      <View>
        <KjunButton variant={"secondary"} onPress={changeQuery}>
          <Text>{"조건 변경"}</Text>
        </KjunButton>
        <KjunButton variant={"secondary"} onPress={refresh}>
          <Text>{"동일 조건 갱신"}</Text>
        </KjunButton>
        <KjunButton variant={"secondary"} onPress={complete}>
          <Text>{"조회 완료"}</Text>
        </KjunButton>
        <KjunButton variant={"secondary"} onPress={fail}>
          <Text>{"조회 실패"}</Text>
        </KjunButton>
        <KjunDataState
          queryKey={state.queryKey}
          resultKey={state.resultKey}
          loading={state.queryLoading}
          error={state.queryError}
          hasLoadedOnce={true}
          preserveContent={true}
          skeleton={true}
          empty={false}
          size={"md"}
          loadingText={"로딩 중..."}
          refreshingText={"갱신 중..."}
          emptyText={"데이터가 없습니다"}
          emptyDescription={""}
          emptyIcon={""}
          emptyActionText={""}
          retryText={"다시 시도"}
          skeletonCount={1}
          onEmptyAction={resetConditions}
          onRetry={retry}>
          <KjunCard title={"조회 결과"} surface={"muted"}>
            {"이전 결과와 현재 조건을 구분합니다."}
          </KjunCard>
        </KjunDataState>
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

- `preserveContent` · `boolean | undefined` · 기본값 `false` — 가려진 본문의 인스턴스를 유지합니다.
- `refreshing` · `boolean | undefined` · 기본값 `false` — 현재 결과를 유지하는 갱신 진행 상태입니다.
- `refreshError` · `string | null | undefined` — 기존 결과와 함께 표시할 갱신 실패 메시지입니다.
- `refreshingText` · `string | undefined` — 본문 위 가운데에 떠 있는 알약으로 갱신 상태를 표시합니다.
- `loadingPadding` · `"default" | "none" | undefined` · 기본값 `"default"` — 로딩 영역의 여백 규격입니다.
- `empty` · `boolean | undefined` · 기본값 `false` — 성공 결과가 비어 있음을 전달합니다.
- `emptyText` · `string | undefined` — 데이터나 검색 결과가 없을 때 표시할 문구입니다.
- `emptyDescription` · `string | undefined` — 빈 상태 제목 아래에 표시할 설명 문구입니다.
- `emptyIcon` · `string | undefined` — 빈 상태 설명에 사용할 아이콘입니다.
- `emptyActionText` · `string | undefined` — 빈 상태에서 제공할 행동 버튼 문구입니다.
- `loadingText` · `string | undefined` — 최초 로딩 중 표시할 안내 문구입니다.
- `loadingDelay` · `number | undefined` · 기본값 `0` — 최초 로딩이 이 시간(ms)보다 길어질 때만 로딩 표시를 보여 줍니다. 그전에는 같은 공간을 비워 두어 빠른 응답에서 깜빡임과 레이아웃 이동이 없습니다. 기본값 0은 바로 표시합니다.
- `retryText` · `string | undefined` — 오류와 갱신 경고의 재시도 버튼 문구입니다.
- `size` · `"sm" | "md" | "lg" | undefined` · 기본값 `"md"` — 대체 상태의 위아래 여백을 지정합니다.
- `skeleton` · `boolean | undefined` · 기본값 `false` — 최초 로딩을 스피너 대신 스켈레톤으로 표시합니다.
- `skeletonType` · `"text" | "card" | "block" | "line" | "avatar" | "table" | "stat" | undefined` · 기본값 `"text"` — 기본 로딩 스켈레톤의 형태입니다.
- `skeletonCount` · `number | undefined` · 기본값 `3` — 기본 로딩 스켈레톤의 개수입니다.
- `children` · `ReactNode` — 성공 결과의 본문입니다.
- `loadingContent` · `ReactNode` — 기본 최초 로딩 표시를 교체합니다.
- `emptyContent` · `ReactNode` — 기본 빈 상태를 교체합니다.
- `errorContent` · `ReactNode` — 기본 오류 표시를 교체합니다.
- `onRetry` · `(() => void) | undefined` — 재시도 행동을 요청합니다.
- `onEmptyAction` · `(() => void) | undefined` — 빈 상태의 행동을 요청합니다.
- `queryKey` · `string | number | null | undefined` — 현재 요청 조건을 식별합니다.
- `resultKey` · `string | number | null | undefined` — 현재 전달한 데이터가 속한 조건 키입니다.
- `loading` · `boolean | undefined` — 조회가 진행 중임을 표시합니다.
- `error` · `string | null | undefined` — 요청 실패 메시지입니다.
- `hasLoadedOnce` · `boolean | undefined` — 성공한 결과가 이미 있음을 전달합니다.

## 상태 소유

- 조회 조건·결과·loading·error: 소비자가 요청 코드에서 관리합니다. DataState는 요청을 실행하지 않습니다.
- 조회 표시 이력: 컴포넌트가 성공한 조건과 요청 중 조건을 추적합니다. resultKey를 제공하면 외부 결과의 소속 조건을 우선 사용합니다.
- 본문 인스턴스: preserveContent가 켜져도 이전 조회 결과가 있어야 가려진 본문을 유지합니다. 유지와 사용자에게 보이는 상태는 다릅니다.
