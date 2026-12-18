# KjunSplitPane

두 패널 사이의 경계를 끌어 첫 패널의 크기를 바꿉니다.

- 분류: Layout (화면과 영역 구성)
- 문서: https://ui.kjun.dev/components/split-pane?platform=react
- 다른 이름: 분할 패널, 패널 크기 조절, 스플리터, 리사이즈, Split pane
- 쓰임: 반응형 데이터 화면

## 동작과 책임

크기는 첫 패널이 경계 옆 공간에서 차지하는 비율(0~1)입니다. 창 폭이 바뀌어도 사이드 목록이 같은 폭을 지켜야 하면 sizeUnit="px"로 픽셀을 씁니다. 직접 관리하거나 size와 onSizeChange(Vue v-model:size)로 앱이 관리합니다. 끌기를 놓거나 키로 옮기면 onChangeCommit(Vue change)이 한 번 발생하며, 크기 저장은 이때 앱이 합니다. 경계에 포커스를 두면 화살표 키로 16px씩, Home·End로 한계까지 옮기고 Enter로 defaultSize로 돌아갑니다. 경계를 두 번 눌러도 defaultSize로 돌아갑니다. collapsible을 주면 첫 패널을 접을 수 있습니다. 최소 크기의 절반쯤보다 작게 끌면 collapsedSize로 접히고, Enter가 접기와 펼치기를 오가며 Home이 접습니다. collapsedSize를 48처럼 주면 접힌 자리에 아이콘 레일이 남으므로, collapsed(Vue v-model:collapsed) 값을 보고 first에 레일을 그리세요.

## 상태·크기

direction horizontal은 좌우, vertical은 상하로 나눕니다. 상하 분할은 부모가 높이를 정해야 합니다. minSize·maxSize는 [첫 패널, 둘째 패널]의 px 한계입니다. 비율과 한계가 부딪치면 최소 크기가 이기고, 두 최소 크기의 합보다 좁으면 첫 패널의 최소 크기를 지킵니다. 컨테이너 크기가 바뀌면 비율을 유지한 채 한계를 다시 적용합니다. disabled는 경계를 고정하고 포커스·키·끌기를 받지 않습니다. 좁은 화면에서 한 패널만 보이게 하는 일은 앱이 정합니다.

## 플랫폼 차이

웹은 경계를 separator 역할로 그리고 현재·최소·최대 크기를 백분율로 알립니다. 누르는 영역은 20px이고 터치 화면에서는 44px입니다. Native는 경계를 조절 컨트롤로 알리고 스크린리더의 늘리기·줄이기 동작으로 16pt씩 옮기며, 키보드 조작은 Native Web에서만 동작합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunIcon, KjunCard, KjunSplitPane } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "split": 0.6,
    "result": ""
  });
  function commit(value) {
    setState(state => ({ ...state, result: "확정: " + value }));
  }
  return (
    <div>
      <div>
        <div style={{
          "height": "180px"
        }}>
          <KjunSplitPane
            ariaLabel={"메시지 목록 크기"}
            size={state.split}
            onSizeChange={value => setState(state => ({ ...state, split: value }))}
            defaultSize={0.6}
            minSize={[
              160,
              200
            ]}
            onChangeCommit={commit}
            first={<>
              <KjunCard title={"메시지 목록"} subtitle={"첫 패널"} />
            </>}
            second={<>
              <KjunCard title={"상세 내용"} subtitle={"둘째 패널"} />
            </>} />
        </div>
        {"첫 패널 비율: " + Math.round(state.split * 100) + "%"}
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

- `direction` · `SplitDirection | undefined` · 기본값 `"horizontal"` — 나누는 방향입니다. horizontal(기본값)은 패널을 좌우로, vertical은 상하로 둡니다. 상하 분할은 부모가 높이를 정해야 합니다.
- `sizeUnit` · `SplitUnit | undefined` · 기본값 `"ratio"` — 크기 값의 단위입니다. ratio(기본값)는 경계를 뺀 공간에서 첫 패널이 차지하는 비율(0~1)이라 컨테이너가 커지면 함께 커집니다. px는 첫 패널의 픽셀이라 창 폭이 바뀌어도 사이드 목록이 같은 폭을 지킵니다. size·defaultSize와 크기 콜백 값이 모두 이 단위를 따릅니다.
- `size` · `number | undefined` — 제어할 때 첫 패널의 크기입니다(sizeUnit 단위). 한계를 벗어난 값은 화면에서 가장 가까운 허용 크기로 그립니다.
- `defaultSize` · `number | undefined` — 제어하지 않을 때의 처음 크기이자 손잡이를 두 번 누르면(접히지 않는 패널은 Enter도) 되돌아가는 크기입니다(sizeUnit 단위). 생략하면 공간의 절반입니다.
- `minSize` · `SplitMin | undefined` — [첫 패널, 둘째 패널]의 최소 크기(px)입니다. 기본값 [0, 0]입니다. 비율이나 maxSize와 부딪치면 최소 크기가 이기고, 컨테이너가 두 최소 크기의 합보다 좁으면 첫 패널의 최소 크기를 지킵니다.
- `maxSize` · `SplitMax | undefined` — [첫 패널, 둘째 패널]의 최대 크기(px)입니다. null은 제한 없음이며 기본값 [null, null]입니다.
- `ariaLabel` · `string` · 필수 — 경계 손잡이의 접근성 이름입니다(예: 메시지 목록 크기). 손잡이는 현재·최소·최대 크기를 백분율로 함께 알립니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 경계를 고정합니다. 손잡이는 포커스·키·끌기를 받지 않고 막대가 옅은 테두리색이 됩니다. 기본값 false입니다.
- `collapsible` · `boolean | undefined` · 기본값 `false` — 첫 패널을 접을 수 있게 합니다. 최소 크기와 접힌 크기의 중간보다 작게 끌면 접히고 다시 끌어 넓히면 펼쳐집니다. Enter는 접기와 펼치기를 오가고, Home은 접으며, 접힌 상태에서 증가 키는 접기 전 크기로 펼칩니다. 기본값 false입니다.
- `collapsedSize` · `number | undefined` — 접힌 첫 패널이 남기는 크기(px)입니다. 기본값 0이면 패널이 사라지고 읽기·탭 순서에서도 빠집니다. 48처럼 주면 아이콘 레일이 남으며, 레일 내용은 앱이 collapsed 값을 보고 first에 그립니다.
- `collapsed` · `boolean | undefined` — 제어할 때 첫 패널의 접힘 상태입니다. 접는 조작은 변경 요청을 보내고, 소비자가 이 값을 갱신해야 접힙니다.
- `defaultCollapsed` · `boolean | undefined` · 기본값 `false` — 제어하지 않을 때 접힌 채로 시작합니다. 기본값 false입니다.
- `onCollapsedChange` · `((collapsed: boolean) => void) | undefined` — 첫 패널을 접거나 펼치라는 요청입니다.
- `secondHidden` · `boolean | undefined` · 기본값 `false` — 둘째 패널과 경계 손잡이를 숨기고 첫 패널이 공간 전체를 씁니다. 목록 옆에 상세를 열 때만 둘째 칸이 생기는 화면에 씁니다. 첫 패널은 다시 그리지 않으므로 스크롤·선택·초점이 그대로 남고, 둘째 패널 내용도 숨긴 채 유지합니다(키보드·화면 낭독기에서는 빠집니다). 숨긴 동안 첫 패널은 접히지 않고, 다시 보이면 이전 크기로 돌아갑니다. 기본값 false입니다.
- `onSizeChange` · `((size: number) => void) | undefined` — 첫 패널의 새 크기를 알립니다.
- `onChangeCommit` · `((size: number) => void) | undefined` — 크기 조절이 끝났음을 알립니다.
- `first` · `ReactNode` · 필수 — 첫 패널의 내용입니다. 좌우 분할에서는 시작 쪽, 상하 분할에서는 위쪽입니다.
- `second` · `ReactNode` · 필수 — 둘째 패널의 내용입니다. 첫 패널과 경계를 뺀 나머지 공간을 채웁니다.
- `className` · `string | undefined` — 루트에 더할 클래스입니다. 패널 크기는 size·minSize·maxSize로 정하세요.
- `style` · `CSSProperties | undefined` — 루트에 더할 스타일입니다. 바깥 크기나 여백에 사용하세요. 루트는 부모의 폭과 높이를 채웁니다.
- `id` · `string | undefined` — 루트의 ID입니다.

## 상태 소유

- 크기는 첫 패널이 경계 옆 공간에서 차지하는 비율(0~1)입니다. 창 폭이 바뀌어도 사이드 목록이 같은 폭을 지켜야 하면 sizeUnit="px"로 픽셀을 씁니다. 직접 관리하거나 size와 onSizeChange(Vue v-model:size)로 앱이 관리합니다. 끌기를 놓거나 키로 옮기면 onChangeCommit(Vue change)이 한 번 발생하며, 크기 저장은 이때 앱이 합니다. 경계에 포커스를 두면 화살표 키로 16px씩, Home·End로 한계까지 옮기고 Enter로 defaultSize로 돌아갑니다. 경계를 두 번 눌러도 defaultSize로 돌아갑니다. collapsible을 주면 첫 패널을 접을 수 있습니다. 최소 크기의 절반쯤보다 작게 끌면 collapsedSize로 접히고, Enter가 접기와 펼치기를 오가며 Home이 접습니다. collapsedSize를 48처럼 주면 접힌 자리에 아이콘 레일이 남으므로, collapsed(Vue v-model:collapsed) 값을 보고 first에 레일을 그리세요.
- 웹은 경계를 separator 역할로 그리고 현재·최소·최대 크기를 백분율로 알립니다. 누르는 영역은 20px이고 터치 화면에서는 44px입니다. Native는 경계를 조절 컨트롤로 알리고 스크린리더의 늘리기·줄이기 동작으로 16pt씩 옮기며, 키보드 조작은 Native Web에서만 동작합니다.
