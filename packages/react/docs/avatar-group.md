# KjunAvatarGroup

여러 사람을 겹친 아바타와 "+N"으로 한 자리에 보여 줍니다.

- 분류: Data Display (데이터 표현)
- 문서: https://ui.kjun.dev/components/avatar-group?platform=react
- 다른 이름: 아바타 그룹, 참여자, 겹친 아바타
- 쓰임: 범용 목록

## 동작과 책임

pressable이면 그룹 전체가 버튼 하나가 되어 참여자 목록 같은 화면을 엽니다. 목록은 소비자가 onClick에서 KjunPopover나 KjunDrawer로 엽니다. 사람마다 따로 눌러야 하면 겹치지 않는 KjunInline과 KjunAvatar를 사용합니다.

## 상태·크기

max를 넘는 사람은 "+N"으로 접고 99를 넘으면 "+99"로 표시합니다(xs·sm은 "99"). 색을 주지 않은 첫 글자와 "+N"은 tertiary 바탕이라 secondary 카드 위에서도 원이 보입니다. total로 서버가 준 전체 인원을 받습니다. 원형은 지름의 약 4분의 1씩 겹치고, 사각형은 겹치지 않고 간격을 둡니다. 바탕이 surface가 아니면 ringColor에 바탕색을 넘깁니다.

## 플랫폼 차이

웹은 바탕색 링을 box-shadow로, Native는 링 색으로 칠한 감싸기 View로 그리며 원 중심 간격은 같습니다. 클릭 이벤트는 React onClick, Vue click, Native onPress입니다.

## 기본 사용법

```jsx
import { KjunAvatarGroup } from "@kjun-ui/react";

const tones = ["var(--kjun-info-bg)", "var(--kjun-warning-bg)", "var(--kjun-success-bg)", "var(--kjun-danger-bg)", "var(--kjun-selected-bg)"];

const people = [
  "김하늘",
  "이서준",
  "박지우",
  "최민서",
  "정도윤"
].map((name, i) => ({ key: "p" + i, name, color: tones[i] }));

export default function Example() {
  return (
    <KjunAvatarGroup
      items={people}
      max={3}
      ariaLabel={"참여자 5명"}
      size={"md"}
      shape={"circle"}
      pressable={false}
      disabled={false} />
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `items` · `KjunAvatarGroupItem[]` · 필수 — 앞에서부터 그릴 사람 목록입니다.
- `max` · `number | undefined` · 기본값 `4` — 그릴 아바타의 최대 수입니다. 넘는 사람은 "+N" 칩으로 모으며, 칩은 이 수에 들어가지 않습니다. 1보다 작은 값은 1로 봅니다.
- `total` · `number | undefined` — 전체 인원입니다. 서버가 일부 사람만 보낼 때 줍니다.
- `size` · `"xs" | "sm" | "md" | "lg" | "xl"` · 기본값 `"md"` — KjunAvatar와 같은 크기입니다. 원형이 겹치는 폭은 xs 6, sm 8, md 12, lg 16, xl 20px입니다.
- `shape` · `"circle" | "square"` · 기본값 `"circle"` — circle은 겹쳐 놓고 배경색 링으로 경계를 오립니다. square는 겹치지 않고 크기별 2·4·4·6·8px 간격을 둡니다.
- `ariaLabel` · `string | undefined` — 그룹을 읽는 하나의 이름입니다(예: "참여자 128명"). 생략하면 인원 수("3명")를 읽습니다.
- `ringColor` · `string` — 원을 서로 오려 내는 2px 링의 색입니다. 그룹이 놓인 바탕색과 같게 둡니다. 생략하면 표면색(surface)입니다. square에서는 쓰지 않습니다.
- `pressable` · `boolean | undefined` · 기본값 `false` — 그룹 전체를 하나의 버튼으로 만듭니다(전체 목록 열기 등). onClick로 받으며, 포인터를 올리거나 누르면 각 아바타 위에 옅은 덧칠이 생기고 누르면 카드처럼 0.99로 줄어듭니다. 터치에서는 그룹 크기를 그대로 두고 누르는 영역만 44px로 넓힙니다. false면 포커스를 받지 않는 이미지입니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — pressable 그룹의 누름을 막고 흐리게 그립니다. 포커스도 받지 않습니다.
- `onClick` · `((event: MouseEvent<HTMLButtonElement>) => void) | undefined` — 그룹을 눌렀음을 알립니다.
- `className` · `string | undefined` — 루트(div 또는 button)에 KJUN 클래스 뒤로 더할 클래스입니다. 바깥 여백·배치에 씁니다.
- `style` · `CSSProperties | undefined` — 루트에 더할 스타일입니다. 바깥 여백·배치에 쓰고, 겹침·크기는 size·shape로 정하세요.
- `id` · `string | undefined` — 루트(div 또는 button)의 id입니다. ref도 같은 루트를 가리킵니다.
- `aria-describedby` · `string | undefined` — 그룹을 더 설명하는 글의 id입니다(예: 아직 응답하지 않은 사람 안내). 그룹 이름 뒤에 읽힙니다.

## 상태 소유

- pressable이면 그룹 전체가 버튼 하나가 되어 참여자 목록 같은 화면을 엽니다. 목록은 소비자가 onClick에서 KjunPopover나 KjunDrawer로 엽니다. 사람마다 따로 눌러야 하면 겹치지 않는 KjunInline과 KjunAvatar를 사용합니다.
- 웹은 바탕색 링을 box-shadow로, Native는 링 색으로 칠한 감싸기 View로 그리며 원 중심 간격은 같습니다. 클릭 이벤트는 React onClick, Vue click, Native onPress입니다.
