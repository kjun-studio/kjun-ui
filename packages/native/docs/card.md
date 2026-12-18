# KjunCard

미디어·헤더·본문·푸터를 공통 표면과 여백 규칙으로 묶습니다.

- 분류: Layout (화면과 영역 구성)
- 문서: https://ui.kjun.dev/components/card?platform=native
- 다른 이름: 카드, 컨테이너, 정보와 후속 행동, 통계 요약, 이미지와 설명, 여백 없이 연결한 표, 입력 폼과 저장, 제목 없는 헤더 액션, 사용자 헤더와 액션, 브랜드 표면, 반투명 표면, 얇은 외곽선
- 쓰임: 설정 화면

## 동작과 책임

관련 콘텐츠를 제목·본문·푸터로 묶습니다. 표면 스타일을 구성하며 입력값이나 조회 상태를 소유하지 않습니다. 카드 안 행동은 secondary 버튼을 기본으로 하고, 확인·취소는 footerAlign="end"로 오른쪽 끝에 둡니다. 페이지 바탕 위에는 default, 흰 영역 안에는 muted 표면을 씁니다. pressable 또는 href를 설정한 카드에 onLongPress(Vue @long-press)를 주면 길게 눌러 이동 없이 보조 동작을 실행합니다.

## 상태·크기

surface는 배경과 전경 역할을 선택하고 border·elevation은 독립적으로 적용합니다. padding은 각 영역의 여백, bodyPadding은 본문만의 여백, radius는 공통 모서리 단계입니다. headerActions는 제목 없이도 표시하며 사용자 header와 함께 쓸 수 있습니다. 일반 카드 안에는 Button·Link를 둘 수 있습니다. 카드 전체를 누르게 했다면 내부에 버튼이나 링크를 넣지 않습니다.

## 플랫폼 차이

Vue의 header·headerActions·media·footer 슬롯은 React·Native의 해당 콘텐츠 prop에 대응합니다. 웹 CSS 길이와 Native style의 값 형식을 구분합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunBadge, KjunButton, KjunCard } from "@kjun-ui/native";
import { Text, View } from "react-native";

export default function Example() {
  const [state, setState] = useState({
    "result": ""
  });
  function viewProject() {
    setState(state => ({ ...state, result: "프로젝트 상세를 확인했습니다." }));
  }
  return (
    <View>
      <KjunCard
        surface={"default"}
        padding={"md"}
        radius={"md"}
        elevation={"flat"}
        border={false}
        dividers={false}
        title={"카드 제목"}
        subtitle={"프로젝트의 문서와 활동"}
        headerActions={<>
          <KjunBadge variant={"success"}>
            <Text>{"진행 중"}</Text>
          </KjunBadge>
        </>}
        footer={<>
          <KjunButton onPress={viewProject}>
            <Text>{"프로젝트 보기"}</Text>
          </KjunButton>
        </>}>
        {"본문과 헤더·푸터 간격을 확인하세요."}
      </KjunCard>
      <Text>
        {state.result}
      </Text>
    </View>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `title` · `ReactNode` — 카드 제목입니다. 아이콘이나 강조한 숫자가 필요하면 노드를 넣습니다. pressable 카드에 노드 제목을 쓰면 ariaLabel을 함께 줍니다.
- `subtitle` · `string | undefined` — 카드 제목 아래의 보조 문구입니다.
- `header` · `ReactNode` — 제목·설명 영역을 교체합니다. headerActions와 함께 사용할 수 있습니다.
- `headerActions` · `ReactNode` — 헤더 오른쪽 행동입니다. 제목 첫 줄에 맞춰 놓이고(제목이 두 줄이어도), 제목이 160px 이상 남으면 배지 같은 짧은 표시는 제목 줄에 그대로 두고, 그보다 넓은 행동은 다음 줄 시작으로 내려가며 긴 Button 문구는 카드 안에서 줄바꿈합니다. 제목이나 header가 없으면 본문과 같은 줄 끝에 세로 가운데로 두고(본문과 16px), 본문이 160px보다 좁아지면 본문 위 줄 끝으로 올립니다. 미디어나 footer가 있으면 헤더 줄 끝에 둡니다.
- `media` · `ReactNode` — 헤더 위(mediaPosition start면 내용 옆)에 표시하는 미디어입니다. 미디어만 있을 때는 아래 모서리까지 카드 반경에 맞춰 자릅니다.
- `mediaPosition` · `CardMediaPosition | undefined` · 기본값 `top` — 미디어 위치입니다. top은 헤더 위, start는 내용 옆 96px 고정 열(썸네일)이며 시작 쪽 모서리만 둥글게 자릅니다. 웹은 넣은 요소를 열 높이에 맞춰 채우고, Native는 넣은 요소가 flex 1이나 100% 크기로 틀을 채우게 합니다.
- `mediaAspect` · `"square" | "wide" | "standard" | undefined` — 미디어 틀의 비율입니다. wide 16:9·standard 4:3·square 1:1이며, 웹은 이미지·영상을 틀에 맞춰 잘라 채웁니다. 생략하면 넣은 요소의 높이를 따릅니다(start 열은 카드 높이).
- `footer` · `ReactNode` — 기본 푸터 대신 배치할 콘텐츠입니다.
- `padding` · `"sm" | "md" | "lg" | "none" | undefined` · 기본값 `"md"` — 헤더·본문·푸터의 기본 여백입니다. none/sm/md/lg이며 기본값은 md입니다. 화면 폭에 따라 자동 변경되지 않습니다.
- `bodyPadding` · `"sm" | "md" | "lg" | "none" | undefined` · 기본값 `padding 상속` — 본문 여백만 바꿉니다. none이면 표나 목록을 카드 가장자리까지 채우면서 헤더·푸터 여백을 유지합니다.
- `radius` · `"sm" | "md" | "lg" | "xl" | "none" | undefined` · 기본값 `"md"` — 공통 모서리 스케일 none/sm/md/lg/xl(0·8·12·16·24)을 선택합니다. 기본값은 md이며 미디어 상단 모서리에도 적용됩니다.
- `surface` · `"brand" | "danger" | "success" | "warning" | "info" | "default" | "muted" | "accent" | "subtle" | "brandSoft" | "glass" | undefined` · 기본값 `"default"` — 표면의 배경·전경·테두리 색상 역할을 선택합니다. 모두 단색 채움이고 glass만 반투명입니다. default가 아닌 색 표면(muted·accent·success·warning·danger·subtle·brand) 안의 배지는 surface 색 바탕으로 그려 표면과 구분합니다. brand 표면 안의 primary·link 버튼은 brand 색 대신 brandAction 역할(기본: onBrand 바탕·brand 글자, link는 onBrand 글자)로 그려 표면에 묻히지 않게 합니다. muted는 흰(surface) 영역 안에 놓을 때 쓰고, 페이지 바탕 위에는 default를 씁니다. border·elevation은 독립적으로 적용됩니다.
- `elevation` · `"flat" | "raised" | undefined` · 기본값 `"flat"` — 콘텐츠 표면의 역할입니다. 기본 flat에는 그림자가 없고 raised에는 옅은 접촉 그림자가 있습니다.
- `border` · `boolean | undefined` · 기본값 `false` — 카드 안쪽에 0.5px 외곽선을 표시합니다. 기본은 선이 없으며, 테두리를 켜도 콘텐츠의 여백과 전체 크기는 바뀌지 않습니다.
- `dividers` · `boolean | undefined` · 기본값 `false` — 헤더·본문·푸터 사이 구분선을 표시합니다. 구분선이 없으면 제목 묶음과 본문 사이는 padding보다 한 단계 좁게(sm 8·md 12·lg 16px), 본문과 푸터 사이는 padding만큼 띄웁니다.
- `children` · `ReactNode` — 기본 콘텐츠 영역에 배치할 요소입니다.
- `style` · `StyleProp<ViewStyle>` — 기본 요소에 추가할 플랫폼 스타일입니다.
- `pressable` · `boolean | undefined` · 기본값 `false` — 카드 전체를 하나의 버튼으로 만듭니다. true일 때만 역할·키보드 포커스·Enter/Space·누름 상태가 생기며, 안에는 버튼·링크 같은 누르는 요소를 넣지 마세요(웹 개발 모드 경고). 웹에서 호출자가 role(radio·checkbox·switch)과 aria-checked를 주면 그 역할을 유지하므로, 카드로 고르는 선택지를 만들 수 있습니다(Native는 accessibilityRole·accessibilityState).
- `href` · `string | undefined` — 카드 전체를 하나의 링크로 만듭니다. Native Web에서는 a 요소로 그리고, 기기에서는 주소로 이동하지 않으므로 onPress에서 앱 라우터로 이동하세요(개발 모드 경고).
- `target` · `string | undefined` — Native Web에서 링크 카드를 열 대상입니다(예: _blank).
- `rel` · `string | undefined` — Native Web 링크 카드의 rel입니다. 생략하면 target이 _blank일 때 noopener noreferrer입니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — pressable·링크 카드의 누름을 막고 흐리게 표시합니다. 링크 카드는 주소 없이 link 역할만 남습니다.
- `ariaLabel` · `string | undefined` — pressable·링크 카드의 접근성 이름입니다. 생략하면 title을 사용합니다.
- `accessibilityRole` · `"button" | "radio" | "checkbox" | "switch"` · 기본값 `"button"` — pressable 카드의 역할입니다. 카드로 하나를 고르는 선택지(radio)나 켜고 끄는 카드(checkbox·switch)에 씁니다. 누름 동작은 그대로이고 선택 상태는 accessibilityState로 알립니다. 링크 카드는 link 역할을 유지합니다.
- `accessibilityState` · `{ checked?: boolean | "mixed"; selected?: boolean; expanded?: boolean; busy?: boolean }` — accessibilityRole과 함께 읽히는 상태입니다(예: 고른 카드에 { checked: true }). disabled는 disabled prop으로 정합니다.
- `testID` · `string | undefined` — 카드 바깥 View의 testID입니다.
- `nativeID` · `string | undefined` — 카드 바깥 View의 nativeID입니다(웹에서는 요소 id). aria-labelledby 등에 씁니다.
- `onLongPress` · `((event: GestureResponderEvent) => void) | undefined` — 길게 눌러 보조 동작을 한 번 실행합니다.
- `onPress` · `((event: GestureResponderEvent) => void) | undefined` — pressable 카드를 누를 때 호출합니다. 비활성 카드에서는 호출하지 않습니다.
- `headingLevel` · `CardHeadingLevel | undefined` · 기본값 `3` — 제목의 문서 제목 수준입니다(h2–h6, Native는 header 역할). false는 일반 문단입니다. pressable 카드는 카드 전체가 버튼이라 제목을 제목 요소로 그리지 않습니다.
- `footerAlign` · `"start" | "end" | undefined` · 기본값 `start` — 푸터 내용의 정렬입니다. end는 확인·취소처럼 오른쪽 끝에 두는 행동에 씁니다(8px 간격, 넘치면 줄바꿈). 카드 안 행동은 secondary 버튼을 기본으로 권장합니다.
