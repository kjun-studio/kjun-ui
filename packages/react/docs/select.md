# KjunSelect

단일·복수 선택, 검색과 비활성 항목을 지원합니다.

- 분류: Inputs (입력과 선택)
- 문서: https://ui.kjun.dev/components/select?platform=react
- 다른 이름: 선택, 셀렉트, 선택 상자
- 쓰임: 저장 폼, 검색 필터

## 동작과 책임

단일 값 또는 multiple에 맞는 배열을 value에 연결합니다. 선택·지우기 결과를 외부 값에 반영하고 열림 상태의 플랫폼 차이를 확인하세요.

## 상태·크기

선택값·빈 선택·비활성·오류와 옵션별 disabled를 구분합니다. clearable은 선택 해제를 제공하며 웹 키보드 이동은 비활성 옵션을 건너뜁니다.

## 플랫폼 차이

세 플랫폼 모두 open을 주면 제어형이며 생략하면 내부 상태입니다(Vue는 v-model:open). 옵션·선택 표시 슬롯과 렌더 함수의 인자는 API에 설명합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunSelect, KjunFormGroup } from "@kjun-ui/react";

const options = [
  {
    "value": "a",
    "label": "나만 보기"
  },
  {
    "value": "b",
    "label": "전체 공개",
    "disabled": true
  },
  {
    "value": "c",
    "label": "팀에 공개"
  }
];

export default function Example() {
  const [state, setState] = useState({
    "select": null,
    "selectOpen": false
  });
  return (
    <div style={{
      "width": "360px",
      "maxWidth": "100%"
    }}>
      <KjunFormGroup label={"공개 범위"} hint={"선택한 범위의 사용자만 목록을 볼 수 있습니다."} error={""}>
        <KjunSelect
          value={state.select}
          onValueChange={value => setState(state => ({ ...state, select: value }))}
          open={state.selectOpen}
          onOpenChange={value => setState(state => ({ ...state, selectOpen: value }))}
          options={options}
          ariaLabel={"공개 범위"}
          multiple={false}
          size={"md"}
          searchable={true}
          clearable={true}
          disabled={false}
          readOnly={false}
          loading={false}
          error={false} />
      </KjunFormGroup>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `value` · `OptionValue | OptionValue[] | null` · 필수 — 현재 선택한 값 또는 값 배열입니다.
- `options` · `T[] | undefined` · 기본값 `[]` — 선택할 옵션 배열입니다.
- `placeholder` · `string | undefined` — 값이 없을 때 표시할 입력·선택 안내입니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨과 별도로 접근성 이름을 제공합니다.
- `labelKey` · `string | undefined` · 기본값 `"label"` — 옵션에서 라벨을 읽을 필드 이름입니다.
- `id` · `string | undefined` — 트리거 버튼 id입니다. 바깥 <label for>가 이름을 붙일 수 있고, 생략하면 FormGroup의 id를 씁니다. id나 FormGroup이 있으면 placeholder를 이름으로 쓰지 않습니다.
- `ariaDescribedBy` · `string | undefined` — 추가 설명 요소 id입니다. FormGroup의 안내·오류와 중복 없이 합칩니다. Vue는 ariaDescribedby입니다.
- `valueKey` · `string | undefined` · 기본값 `"value"` — 옵션의 선택값과 렌더링 식별자로 사용할 필드입니다.
- `size` · `"sm" | "md" | "lg" | undefined` · 기본값 `"md"` — 이 컴포넌트의 크기 규격을 선택합니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 사용자 입력·선택·실행을 막는 비활성 상태입니다.
- `readOnly` · `boolean | undefined` · 기본값 `false` — 값을 보여 주기만 하고 목록을 열거나 지우지 않습니다.
- `searchable` · `boolean | undefined` · 기본값 `false` — 옵션 목록 내부의 문자열 검색을 제공합니다.
- `open` · `boolean | undefined` · 기본값 `내부 상태` — 선택 팝업의 제어형 열림 여부입니다.
- `loading` · `boolean | undefined` · 기본값 `false` — 진행 중인 작업을 표시합니다. 실제 작업의 시작·완료는 소비자가 관리합니다.
- `searchPlaceholder` · `string | undefined` — 옵션·표 검색 입력에 표시할 안내 문구입니다.
- `optionPageSize` · `number | undefined` · 기본값 `0` — 한 번에 표시할 옵션 수입니다. 0이면 옵션 수를 제한하지 않습니다.
- `clearable` · `boolean | undefined` · 기본값 `false` — 현재 선택을 지울 수 있게 합니다.
- `multiple` · `boolean | undefined` · 기본값 `false` — 여러 옵션을 선택합니다.
- `multipleDisplay` · `SelectMultipleDisplay | undefined` · 기본값 `"count"` — 복수 선택 값을 트리거에 표시하는 방식입니다.
- `error` · `boolean | undefined` · 기본값 `false` — 필드를 오류 상태로 표시합니다. 오류 설명과 검증 결과는 소비자가 별도로 제공합니다.
- `menuHeader` · `ReactNode` — 옵션 목록 위에 배치할 콘텐츠입니다.
- `renderOption` · `((option: T, selected: boolean) => ReactNode) | undefined` — 옵션 표시 내용을 반환합니다.
- `renderSelected` · `((option: T | undefined, value: OptionValue | OptionValue[] | null) => ReactNode) | undefined` — 선택한 옵션의 표시를 반환합니다.
- `onValueChange` · `((v: OptionValue | OptionValue[] | null) => void) | undefined` — 다음 선택값을 전달합니다.
- `onChange` · `((v: OptionValue | OptionValue[] | null) => void) | undefined` — 다음 선택값을 전달합니다.
- `onOpenChange` · `((v: boolean) => void) | undefined` — 다음 팝업 열림 여부를 전달합니다.
- `onSearch` · `((v: string) => void) | undefined` — 내부 옵션 검색어를 전달합니다.
- `filterFn` · `((option: T, query: string) => boolean) | undefined` — 검색 일치 판정을 대신합니다. 주면 순위를 매기지 않고 원래 순서를 유지합니다. 서버 검색만 쓰려면 () => true를 넘깁니다.
- `searchKeys` · `string[] | undefined` · 기본값 `[]` — label 외에 검색할 옵션 필드입니다. 기본 검색은 label이 검색어로 시작하는 항목, label에 포함된 항목, 이 필드에 포함된 항목 순으로 정렬합니다.
- `onClear` · `(() => void) | undefined` — 선택 지우기를 통지합니다.
- `returnFocus` · `FocusReturn | undefined` — 메뉴가 항목 선택이나 Escape로 닫힐 때 트리거 대신 초점을 옮길 요소입니다(요소, ref, 또는 요소를 돌려주는 함수. 닫히는 순간에 읽습니다). 바깥을 눌러 다른 요소로 초점이 간 경우에는 옮기지 않습니다. 웹 전용입니다.

## 상태 소유

- 선택값 value: 소비자가 소유합니다. 선택 콜백 결과를 value에 반영하세요. 단일은 옵션 값·null, 복수는 배열을 사용합니다.
- 열림 상태: open이 boolean이면 소비자가 소유하고, 생략하거나 undefined이면 내부 상태를 사용합니다. 일반 선택·닫기 요청을 부모가 거절하면 팝업과 검색어를 유지하며 외부 prop 변경을 열림 이벤트로 되돌려 보내지 않습니다. 새 Modal·Drawer가 열려 소유 영역이 비활성화되면 닫기를 한 번 요청하고, 부모 상태와 무관하게 팝업을 숨깁니다. false로 반영한 뒤 다시 true로 열기 전에는 자동 복귀하지 않습니다.
- 검색어·더 보기 제한·검색 포커스 위치: 실제 열림→닫힘 전이에 초기화합니다. 퇴장 애니메이션 완료를 기다리지 않습니다. 비활성화하면 비제어형 내부 열림을 해제하고, 제어형은 부모 open을 유지하면서 팝업을 숨깁니다.

## 관련 타입

### SelectOption

labelKey·valueKey로 읽을 옵션 객체입니다.

- `label / labelKey` · `string` — 표시 라벨 필드
- `value / valueKey` · `string | number` — 선택값 필드
- `disabled` · `boolean` — 사용자가 선택할 수 없는 옵션
