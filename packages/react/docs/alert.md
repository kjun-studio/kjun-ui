# KjunAlert

상태의 의미와 사용자가 해야 할 행동을 본문으로 설명합니다.

- 분류: Feedback (상태와 안내)
- 문서: https://ui.kjun.dev/components/alert?platform=react
- 다른 이름: 알림, 안내, 경고
- 쓰임: 조회 실패, 삭제 확인

## 동작과 책임

알림 의미와 본문을 표시하고 닫기 버튼을 실행하면 높이를 접으며 사라진 뒤(동작 줄이기 설정에서는 즉시) 닫힘을 통지합니다. 소비자 알림 목록의 제거와 업무 후속 처리는 별도로 연결합니다. 닫을 때 포커스가 알림 안에 있었다면 다음(마지막이면 이전) 요소로 옮깁니다. 닫기 상태를 앱이 제어하려면 조건부 렌더링과 onClose로 언마운트하세요. live로 보조기기 알림 방식을 정합니다.

## 상태·크기

success는 완료, danger는 작업 실패, warning은 주의, info는 일반 안내, primary는 브랜드 안내에 사용합니다. 테두리 없는 톤 배경과 채운 아이콘으로 표시하고, 색은 아이콘에만 쓰며 제목과 본문은 기본 텍스트 색입니다. info는 텍스트 색을 옅게 깐 반투명 면이라 흰 바탕과 회색 바탕 모두에서 경계가 보입니다. 보조 액션과 닫기 버튼도 같은 반투명 텍스트 색으로 알림 배경에 섞입니다. 크기마다 높이가 달라집니다. sm은 여백 12·14px와 12px 제목, md는 여백 16px와 14px 제목, lg는 여백 20px와 16px/24px 제목·20px 아이콘을 씁니다. md·lg 본문은 제목 유무와 관계없이 14px/20px, sm 본문은 12px/16px입니다. icon으로 종류별 아이콘을 다른 아이콘으로 바꾸거나 false로 숨깁니다. 제목이 있으면 액션은 본문 아래에, 제목이 없으면 문장 오른쪽 첫 줄 가운데에 놓입니다. 그 자리에서 문장이 160px보다 좁아지면 액션은 문장 아래로 내려가 시작 쪽에 맞춥니다. 복구 설명과 액션을 함께 제공하고 닫기 및 액션에서 발생하는 이벤트는 프로젝트 상태에 반영합니다.

## 플랫폼 차이

Vue close 이벤트와 React·Native onClose로 내부 숨김 이후를 통지합니다. 다시 표시하려면 새 알림 인스턴스를 구성하세요. 외부 visible 제어 prop은 없습니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunAlert } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "result": ""
  });
  function closeAlert() {
    setState(state => ({ ...state, result: "알림 닫힘" }));
  }
  return (
    <div>
      <KjunAlert variant={"info"} size={"md"} title={"안내"} closable={true} onClose={closeAlert}>
        {"작업 상태를 설명하는 문장입니다."}
      </KjunAlert>
      <output>
        {state.result}
      </output>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `type` · `"danger" | "success" | "warning" | "error" | "info" | undefined` · 기본값 `"info"` — 호환용 종류입니다. 새 코드는 variant를 쓰세요. error는 danger와 같고, variant가 있으면 variant가 우선합니다.
- `variant` · `SemanticTone | undefined` — info·success·warning·danger·primary 표현입니다. primary는 프로젝트의 brandSubtleBg·brandLight(생략 시 border)·brand 역할을 사용하며 type보다 우선합니다.
- `size` · `"sm" | "md" | "lg" | undefined` · 기본값 `"md"` — sm은 12px/16px 본문과 24px 닫기, md는 14px/20px 본문, lg는 md 본문에 더 큰 제목 줄(16px/24px)과 여백을 씁니다. 제목이 없으면 아이콘·닫기·옆 버튼이 본문 첫 줄 가운데에 맞춰집니다.
- `title` · `ReactNode` — 헤더·알림·패널의 제목입니다.
- `icon` · `string | false | undefined` — 종류별 기본 아이콘 대신 그릴 아이콘 이름입니다(채움형이 있으면 채움형). 기본 세트에 없는 이름은 앱에서 아이콘을 등록해야 합니다. false면 아이콘 없이 본문이 안쪽 여백에서 시작합니다. 크기와 색은 기본 아이콘과 같습니다.
- `closable` · `boolean | undefined` · 기본값 `false` — 닫기 버튼을 표시합니다. sm은 24px, md는 28px이며 터치 화면에서는 누를 수 있는 영역이 최소 터치 크기로 넓어집니다. 닫을 때 포커스가 알림 안에 있었다면 다음(마지막이면 이전) 요소로 옮깁니다.
- `live` · `AlertLive | undefined` — 보조기기 알림 방식입니다. assertive는 role=alert, polite는 status, off는 알리지 않습니다. 생략하면 danger는 alert, 나머지는 status입니다.
- `children` · `ReactNode` — 기본 콘텐츠 영역에 배치할 요소입니다.
- `actions` · `ReactNode` — 행동 버튼입니다. 제목이 있으면 본문 아래에, 없으면 문장 오른쪽에 첫 줄 가운데로 놓입니다. size를 생략한 KjunButton은 sm 알림에서 xs, md에서 sm, lg에서 md 크기를 씁니다. 직접 지정한 size가 우선합니다.
- `className` · `string | undefined` — 바깥 요소의 class입니다. 닫히면 알림과 함께 사라집니다.
- `onClose` · `(() => void) | undefined` — 알림을 내부에서 숨긴 다음 호출합니다. 외부 목록 정리는 소비자가 수행합니다.
- `autoFocus` · `boolean | undefined` — 마운트 시 기본 요소에 포커스를 요청합니다.
- `id` · `string | undefined` — 바깥 요소의 id입니다. 다른 HTML 속성(tabIndex·aria-*·data-*)과 ref도 바깥 요소로 갑니다. 오류 요약처럼 알림으로 포커스를 옮길 때 tabIndex={-1}과 ref를 함께 쓰세요.
- `style` · `CSSProperties | undefined` — 바깥 요소의 style입니다(여백·너비). 종류별 배경 위에 합칩니다.
- `onChange` · `ChangeEventHandler<HTMLDivElement, Element> | undefined` — 값 변경 또는 기본 요소의 change 이벤트를 전달합니다. 인자 타입을 확인하세요.
- `onKeyDown` · `KeyboardEventHandler<HTMLDivElement> | undefined` — 기본 웹 요소의 키보드 이벤트를 전달합니다.
- `onClick` · `MouseEventHandler<HTMLDivElement> | undefined` — 기본 웹 요소의 클릭 이벤트를 전달합니다.
