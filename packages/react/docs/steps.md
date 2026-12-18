# KjunSteps

가입·결제·주문처럼 여러 화면으로 나뉜 흐름에서 지금 몇 번째 단계인지, 무엇이 끝났는지, 다음은 무엇인지 보여 줍니다. 가로 위저드와 세로 배송 추적을 한 컴포넌트로 그립니다.

- 분류: Navigation (이동과 탐색)
- 문서: https://ui.kjun.dev/components/steps?platform=react
- 다른 이름: 단계, 스텝, 진행 단계, 배송 추적, Steps, Stepper

## 동작과 책임

단계 목록 items와 현재 단계 번호 current(0부터)를 앱이 관리합니다. current가 items 개수와 같으면 모든 단계가 완료입니다. 범위를 벗어난 값은 0~개수로 자르고 소수는 내림합니다. 결제 실패나 배송 실패처럼 현재 단계가 막혔을 때는 currentStatus="error"를 줍니다. 단계 사이 이동과 다음·이전 버튼은 이 컴포넌트가 아니라 페이지(KjunBottomActionBar·KjunFormActions)의 몫입니다. onStepSelect(Vue는 step-select 이벤트)를 주면 완료된 단계만 버튼이 되어 눌렀을 때 그 단계 번호를 알립니다. 순서를 건너뛰어도 되는 흐름이면 selectable="all"로 예정 단계도 버튼으로 만듭니다. 현재·오류 단계는 누를 수 없고, 어느 단계로 옮길지는 앱이 정합니다. 축약형에서는 단계를 선택할 수 없으므로 이전 단계로 가는 일은 페이지의 뒤로 가기 버튼에 맡기세요.

## 상태·크기

가로(orientation="horizontal", 기본)는 24px 번호 원을 단계 수만큼 같은 폭의 열에 놓고 라벨을 아래에 둡니다. 완료는 체크, 현재는 번호와 6px 후광, 오류는 느낌표와 후광, 예정은 번호만 보이는 보조색 원입니다. 세로(orientation="vertical")는 12px 점을 쓰고 단계 아래에 meta·description(시각 등 보조 글)을 둡니다. meta는 숫자 글꼴이며 가로에서는 그리지 않습니다. 연결선은 2px이고 다음 단계가 완료·현재·오류이면 브랜드색, 아니면 보조색입니다. layout="auto"(기본)는 컨테이너 폭이 단계 수×80px보다 좁으면 축약형으로 바뀌고, 11단계 이상은 항상 축약형입니다. 축약형은 현재 단계 라벨과 ‘n / N’, 마커 줄, ‘다음 · 라벨’을 보여 줍니다. layout="full"·"compact"로 강제할 수 있고 세로에서는 무시합니다. 가로 라벨은 6자 안팎을 권장합니다. 열 폭이 최소 80px이라 라벨은 어절 단위로 2줄까지 줄바꿈하고 넘치면 말줄임표로 줄입니다. 모든 단계가 완료되면 오류 표시와 aria-current 없이 루트가 data-status="complete"가 됩니다. 앱 팔레트에 brandSubtleBg·dangerBg가 없으면 후광이 보조색으로 떨어져 예정 마커와 같은 색이 되지만, 상태는 아이콘·굵기·숨김 텍스트로도 구분되므로 그대로 쓸 수 있습니다. 상태는 색만으로 전하지 않으며 마커 모양과 굵기, 화면에 보이지 않는 ‘완료·현재 단계·오류·예정’ 텍스트를 함께 씁니다. 색은 앱 팔레트의 brand·danger·secondary와 글자색 역할을 따르고 외곽선과 장식 띠는 쓰지 않습니다.

## 플랫폼 차이

세 플랫폼의 prop 이름·기본값·축약 기준이 같습니다. 웹은 CSS 컨테이너 쿼리로 컴포넌트 자신의 폭을 보고 JS 측정 없이 형태를 고르므로 서버 렌더링 HTML도 처음부터 맞게 보입니다. Native는 onLayout으로 받은 폭을 쓰고, 폭을 받기 전 첫 프레임은 자리만 차지한 채 투명합니다. Native 결과는 React Native Web 미리보기이며 기기 검증이 아닙니다. 목록은 웹에서 ol·li와 aria-current="step"으로, Native에서는 목록 역할로 알립니다. 웹은 줄임으로 잘린 라벨의 전체를 title로 보여 줍니다. 폭이 정해진 부모 안에 두세요. 내용에 맞춰 줄어드는 부모 안에서는 폭이 0으로 측정되어 축약형으로 바뀝니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunSteps } from "@kjun-ui/react";

const steps = [
  {
    "label": "약관 동의"
  },
  {
    "label": "배송지"
  },
  {
    "label": "결제"
  },
  {
    "label": "주문 확인"
  },
  {
    "label": "완료"
  }
];

export default function Example() {
  const [state, setState] = useState({
    "result": ""
  });
  function selectStep(index) {
    setState(state => ({ ...state, result: steps[index].label + " 단계 선택" }));
  }
  return (
    <div>
      <div>
        <KjunSteps
          ariaLabel={"주문 진행"}
          items={steps}
          current={2}
          currentStatus={"active"}
          orientation={"horizontal"}
          layout={"auto"}
          selectable={"complete"}
          onStepSelect={selectStep} />
      </div>
      <output>
        {state.result}
      </output>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `items` · `KjunStepItem[]` · 필수 — 단계 목록입니다. 2개 이상이며 순서대로 그립니다. 각 항목은 key?(없으면 인덱스), label(단계 이름·축약형 제목), description?(세로 전용 설명), meta?(세로 전용, 시각 등. 숫자 글꼴), status?(이 단계의 상태: complete·current·error·upcoming. current로 정한 상태보다 우선합니다), disabled?(onStepSelect가 있어도 버튼으로 만들지 않습니다. 작업 중에 모든 단계를 잠글 때 씁니다)입니다. status는 순서대로 끝나지 않는 흐름에 씁니다. 예를 들어 지금 보는 단계 뒤에 이미 승인된 단계가 있으면 그 단계에 complete를 줍니다. 단계 사이 선은 양쪽 단계가 모두 도달했을 때만 강조 색으로 그립니다. 가로 라벨은 6자 안팎을 권장하며 어절 단위로 2줄까지 줄바꿈한 뒤 말줄임표로 줄입니다. 2개 미만이면 개발 모드에서 경고합니다.
- `current` · `number | undefined` — 현재 단계의 번호(0부터)입니다. items 개수와 같으면 모든 단계가 완료입니다. 범위를 벗어난 값은 0~개수로 자르고 소수는 내림하며 NaN은 0으로 봅니다. 항목에 status를 주면 생략할 수 있고, 그때는 current·error로 표시한 첫 단계(없으면 complete가 아닌 첫 단계)를 현재 단계로 봅니다. 축약형 머리줄은 이 단계를 보여 줍니다.
- `currentStatus` · `KjunStepsCurrentStatus | undefined` · 기본값 `"active"` — 현재 단계의 상태입니다. active(기본)는 진행 중이고, error는 결제 실패·배송 실패처럼 막힌 상태로 danger 색과 느낌표로 그립니다. 모든 단계가 완료이면 무시합니다.
- `orientation` · `"horizontal" | "vertical" | undefined` · 기본값 `"horizontal"` — 배치 방향입니다. horizontal(기본)은 24px 번호 원과 아래 라벨, vertical은 12px 점과 오른쪽 제목·meta·description이며 마커 모양도 이것으로 정해집니다.
- `layout` · `KjunStepsLayout | undefined` · 기본값 `"auto"` — 가로 전용입니다. auto(기본)는 컨테이너 폭이 단계 수×80px보다 좁거나 단계가 11개 이상이면 축약형(현재 라벨 · n / N · 다음)으로 바꾸고, full·compact는 어느 폭에서든 그 형태로 고정합니다. 세로에서는 무시합니다. 축약형에서는 단계를 선택할 수 없습니다.
- `ariaLabel` · `string | undefined` — 목록의 접근성 이름입니다. 생략하면 Provider 언어의 ‘진행 단계’를 씁니다. 단계는 ‘1단계, 약관 동의, 완료’처럼 읽고 현재·오류 단계에 aria-current="step"을 답니다.
- `onStepSelect` · `((index: number) => void) | undefined` — 단계를 골랐음을 알립니다.
- `selectable` · `KjunStepsSelectable | undefined` · 기본값 `"complete"` — onStepSelect가 버튼으로 만드는 단계입니다. complete(기본)는 완료된 단계만 눌러 되돌아가게 하고, all은 현재 단계를 뺀 모든 단계(아직 가지 않은 단계 포함)를 눌러 앞으로 건너뛸 수도 있게 합니다. 축약형에서는 버튼을 만들지 않습니다.
- `className` · `string | undefined` — 루트 목록에 더할 클래스입니다. 크기와 색은 앱 팔레트와 부모 폭으로 정하세요.
- `style` · `CSSProperties | undefined` — 루트에 더할 스타일입니다. 바깥 여백이나 폭 제한에 사용하세요.
- `id` · `string | undefined` — 루트 목록의 ID입니다.

## 상태 소유

- 단계 목록 items와 현재 단계 번호 current(0부터)를 앱이 관리합니다. current가 items 개수와 같으면 모든 단계가 완료입니다. 범위를 벗어난 값은 0~개수로 자르고 소수는 내림합니다. 결제 실패나 배송 실패처럼 현재 단계가 막혔을 때는 currentStatus="error"를 줍니다. 단계 사이 이동과 다음·이전 버튼은 이 컴포넌트가 아니라 페이지(KjunBottomActionBar·KjunFormActions)의 몫입니다. onStepSelect(Vue는 step-select 이벤트)를 주면 완료된 단계만 버튼이 되어 눌렀을 때 그 단계 번호를 알립니다. 순서를 건너뛰어도 되는 흐름이면 selectable="all"로 예정 단계도 버튼으로 만듭니다. 현재·오류 단계는 누를 수 없고, 어느 단계로 옮길지는 앱이 정합니다. 축약형에서는 단계를 선택할 수 없으므로 이전 단계로 가는 일은 페이지의 뒤로 가기 버튼에 맡기세요.
- 세 플랫폼의 prop 이름·기본값·축약 기준이 같습니다. 웹은 CSS 컨테이너 쿼리로 컴포넌트 자신의 폭을 보고 JS 측정 없이 형태를 고르므로 서버 렌더링 HTML도 처음부터 맞게 보입니다. Native는 onLayout으로 받은 폭을 쓰고, 폭을 받기 전 첫 프레임은 자리만 차지한 채 투명합니다. Native 결과는 React Native Web 미리보기이며 기기 검증이 아닙니다. 목록은 웹에서 ol·li와 aria-current="step"으로, Native에서는 목록 역할로 알립니다. 웹은 줄임으로 잘린 라벨의 전체를 title로 보여 줍니다. 폭이 정해진 부모 안에 두세요. 내용에 맞춰 줄어드는 부모 안에서는 폭이 0으로 측정되어 축약형으로 바뀝니다.
