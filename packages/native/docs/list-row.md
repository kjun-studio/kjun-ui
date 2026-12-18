# KjunListRow

제목·설명·앞뒤 정보와 별도의 보조 행동으로 범용 목록 행을 구성합니다.

- 분류: Data Display (데이터 표현)
- 문서: https://ui.kjun.dev/components/list-row?platform=native
- 다른 이름: 목록 행, 설정 항목, 활동 내역, 범용 행, List Item
- 쓰임: 범용 목록

## 동작과 책임

주 행동 영역과 보조 버튼은 형제 요소입니다. 선택값과 실제 이동·실행은 소비자가 처리합니다. onLongPress(Vue @long-press)를 주면 행 본문을 길게 눌러 이동·선택·전환 없이 보조 동작을 실행합니다. actions와 순서 변경 조작에는 적용되지 않습니다.

## 상태·크기

표시 전용 또는 이동·실행 상태를 연결합니다. disabled는 주 행동과 actions의 보조 버튼·순서 변경 조작을 함께 막습니다. checked를 주면 주 영역 전체가 스위치이고, actions에 Switch를 넣은 경우 그 스위치만 눌러 값을 바꿉니다. 이동 행에서 chevronPosition을 title로 두면 화살표와 처리 중 스피너가 제목 옆에 놓여 금액의 오른쪽 끝이 맞습니다. icon은 20px 보조색 아이콘을, leading은 아바타·이미지 같은 임의 요소를 최소 40px 앞쪽 열 가운데에 놓습니다. 한 섹션 안에서는 앞쪽 요소가 있는 행이 가장 넓은 앞쪽 열(아바타·크기 지정 박스가 있으면 40px, lg면 56px)을 함께 써서 아이콘 행과 아바타 행의 제목 시작선이 맞고, 아이콘만 있는 목록은 24px 열을 유지합니다. 구분선은 텍스트 시작선부터 그립니다. 설명이 있는 행의 actions는 제목과 설명 첫 줄 묶음의 가운데에 놓여 긴 행에서도 제목 옆에 남습니다. emphasized는 목록이 향하는 값(합계·잔액·예상 수령액)을 크기와 굵기로만 강조하며, 한 섹션에 하나, 많아도 둘까지 씁니다. 증감 색이 필요하면 값 안에 KjunSignedValue를 넣습니다. trailingPosition="below"는 주소·메모처럼 세 줄 이상 가는 값을 라벨 아래 자기 줄로 내립니다.

## 플랫폼 차이

웹은 li와 링크·버튼, Native는 접근성 목록 항목과 Pressable을 사용합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunText, KjunAvatar, KjunButton, KjunListRow, KjunSwitch, KjunListSection } from "@kjun-ui/native";
import { Text, View } from "react-native";

import { appColors } from "./kjun";

export default function Example() {
  const [state, setState] = useState({
    "result": "",
    "notifications": true
  });
  function openProfile() {
    setState(state => ({ ...state, result: "프로필 설정 열기" }));
  }
  function share() {
    setState(state => ({ ...state, result: "프로필 공유" }));
  }
  return (
    <View>
      <KjunListSection title={"설정"} description={"계정과 알림을 관리합니다."}>
        <KjunListRow
          title={"프로필 설정"}
          description={"이름과 사진을 변경합니다."}
          leadingSize={"sm"}
          disabled={false}
          onPress={openProfile}
          leading={<>
            <KjunAvatar name={"김하늘"} size={"sm"} />
          </>}
          actions={<>
            <KjunButton variant={"ghost"} size={"sm"} onPress={share}>
              <Text>{"공유"}</Text>
            </KjunButton>
          </>} />
        <KjunListRow
          title={"알림 받기"}
          description={"중요한 변경 사항을 알려드립니다."}
          icon={"bell"}
          iconColor={appColors.brand}
          iconBackground={appColors.secondary}
          disabled={false}
          actions={<>
            <KjunSwitch
              value={state.notifications}
              onValueChange={value => setState(state => ({ ...state, notifications: value }))}
              ariaLabel={"알림 받기"}
              disabled={false} />
          </>} />
      </KjunListSection>
      <Text>
        {state.result}
      </Text>
    </View>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `title` · `ReactNode` · 필수 — 행의 제목입니다. 노드를 주면 이름 뒤에 티커 같은 짧은 표시를 제목의 자리·글씨 그대로 붙일 수 있습니다. 화면 낭독기와 이동 버튼 이름은 노드 안의 글자를 읽고, 글자가 없으면 ariaLabel을 씁니다. Native의 노드는 문자열과 KjunText로, 제목 글자 안에 들어갑니다.
- `description` · `ReactNode` — 제목 아래 보조 글입니다. 노드를 주면 결제 실패 같은 짧은 상태 글자를 같은 줄·글씨 안에 섞을 수 있습니다(예: KjunText variant="inherit" tone="danger"). 화면 낭독기는 글자를 행 설명으로 읽습니다. Native에서는 글자 노드(문자열·KjunText)만 씁니다.
- `badge` · `ReactNode` — 제목 바로 뒤에 붙이는 짧은 표시입니다(새 기능·베타·개수).
- `icon` · `string | undefined` — 앞쪽 열에 그릴 아이콘 이름입니다.
- `leadingSize` · `"xs" | "sm" | "md" | "lg"` — 앞쪽 정사각형 영역과 기본 아이콘의 크기입니다.
- `iconColor` · `ColorValue` — 기본 아이콘의 앱 소유 색상입니다. 지정하면 기본 textSecondary·destructive의 danger보다 우선하며 제목 색상은 바꾸지 않습니다. 생략하면 기존 색상 규칙을 유지합니다. 커스텀 leading에는 적용하지 않습니다.
- `iconBackground` · `ColorValue` — 기본 아이콘 뒤의 원형 배경 색상입니다.
- `leading` · `ReactNode` — 주 콘텐츠 앞쪽에 배치할 아이콘·이미지입니다.
- `trailing` · `ReactNode` — 행 뒤쪽의 보조 정보입니다.
- `actions` · `ReactNode` — 주 콘텐츠와 분리된 보조 행동입니다.
- `trailingDescription` · `ReactNode` — trailing 값 아래 둘째 줄입니다(결제 뒤 잔액, 등락률). 값은 제목 줄, 둘째 줄은 첫 설명 줄에 맞춰 설명 글씨·3차 글자색으로 그리고 행 설명으로 함께 읽습니다. trailingPosition side, details 섹션 밖에서만 그립니다(다르면 개발 모드 경고).
- `trailingPosition` · `"below" | "side" | "title" | undefined` · 기본값 `"side"` — 끝 칸 값의 자리입니다. side(기본값)는 글 전체 옆의 별도 열이고, title은 제목과 같은 줄, below는 제목 아래 자기 줄(글 폭 전체, 시작 정렬)입니다. below는 주소·메모처럼 긴 값에 씁니다. title이면 설명과 children이 값의 길이와 무관하게 글 폭 전체를 써서, 막대가 있는 행들의 끝선이 맞습니다.
- `href` · `string | undefined` — Native Web에서 이동할 링크 주소입니다. 기기에서는 href로 이동하지 않으므로 onPress에서 앱 라우터로 이동하세요. 기기에서 onPress 없이 href만 주면 개발 모드에서 경고합니다.
- `target` · `string | undefined` — Native Web 링크 행이 열리는 곳입니다(예: "_blank"는 새 탭). 새 탭에는 rel을 주지 않아도 noopener noreferrer가 붙습니다. 기기에서는 쓰지 않습니다.
- `rel` · `string | undefined` — Native Web 링크의 rel입니다. 생략하면 target="_blank"일 때 noopener noreferrer를 씁니다. 기기에서는 쓰지 않습니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 행의 주 행동과 actions 영역의 보조 버튼·순서 변경 조작을 함께 막습니다. 보조 버튼만 끄려면 그 버튼에 disabled를 주세요.
- `destructive` · `boolean | undefined` · 기본값 `false` — 제목을 danger 색으로 그립니다(계정 삭제 등). 설명 색과 동작은 그대로입니다.
- `emphasized` · `boolean | undefined` · 기본값 `false` — 목록이 향하는 값(합계·잔액 등)을 강조합니다. 제목은 한 단계 굵게, 값은 큰 숫자체로 키우며 색은 바꾸지 않습니다.
- `chevron` · `boolean | undefined` · 기본값 `false` — 이동을 뜻하는 장식용 화살표를 표시합니다. 기본 위치는 행 끝이며 화면 낭독기에는 읽히지 않습니다.
- `chevronPosition` · `"end" | "title"` · 기본값 `"end"` — chevron을 켠 버튼·링크 행에서 화살표의 위치를 정합니다. end는 값 뒤, title은 제목과 배지 바로 뒤에 놓습니다. 처리 중인 스피너도 같은 위치에 표시됩니다. 펼침·선택·스위치 표시에는 적용하지 않습니다.
- `current` · `boolean | undefined` · 기본값 `false` — 지금 열린 항목을 표시합니다(목록 옆에 열린 메시지, 보고 있는 설정 화면).
- `selected` · `boolean | undefined` — 목록에서 이 행의 선택 여부를 지정합니다.
- `checked` · `boolean | undefined` — 행 전체를 스위치로 만듭니다.
- `onCheckedChange` · `((checked: boolean) => void) | undefined` — 스위치 행의 다음 켜짐 값을 알립니다.
- `busy` · `boolean | undefined` · 기본값 `false` — 행의 마지막 누름을 아직 처리하는 중입니다.
- `value` · `string | number` — 선택을 소유한 섹션(value) 안에서 이 행이 나타내는 값입니다. 섹션 값에 들어 있으면 selected로 그리고, 누르면 섹션이 다음 값을 알립니다. checked가 있는 스위치 행은 선택에 참여하지 않습니다.
- `onLongPress` · `((event: GestureResponderEvent) => void) | undefined` — 길게 눌러 보조 동작을 한 번 실행합니다.
- `onPress` · `((event: GestureResponderEvent) => void) | undefined` — 목록 행의 주 행동을 실행합니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨이 부족한 경우 사용할 접근성 이름입니다. ListRow에서는 누르는 행·링크 행의 이름이 되며, 금액처럼 화면 낭독기가 함께 읽어야 할 값을 넣습니다.
- `children` · `ReactNode` — 제목·설명 아래 같은 시작선에 놓는 표시용 내용입니다(예산·진행 막대, 보조 수치).
- `expanded` · `boolean | undefined` — 펼친 동안 행 아래에 보이는 내용입니다.
- `onExpandedChange` · `((expanded: boolean) => void) | undefined` — 펼침 행의 다음 펼침 값을 알립니다.
- `expandedContent` · `ReactNode` — 펼친 동안 행 아래에 보이는 내용입니다. 제목이 시작하는 선에서 시작하고, 버튼 바깥이므로 버튼·링크를 넣을 수 있습니다.
- `titleLines` · `number | undefined` — 제목을 이 줄 수까지만 보이고 넘치면 말줄임표로 줄입니다. 생략하면 모두 줄바꿈합니다.
- `descriptionLines` · `number | undefined` — 설명을 이 줄 수까지만 보이고 넘치면 말줄임표로 줄입니다. 생략하면 모두 줄바꿈합니다.

## 상태 소유

- 주 행동 영역과 보조 버튼은 형제 요소입니다. 선택값과 실제 이동·실행은 소비자가 처리합니다. onLongPress(Vue @long-press)를 주면 행 본문을 길게 눌러 이동·선택·전환 없이 보조 동작을 실행합니다. actions와 순서 변경 조작에는 적용되지 않습니다.
- 웹은 li와 링크·버튼, Native는 접근성 목록 항목과 Pressable을 사용합니다.
