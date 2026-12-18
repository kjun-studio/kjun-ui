import { part as p, textPart as t, control as c, type GuideAuthor } from "./types.ts";
import { textExample } from "../text-examples.ts";
export const layout: Record<string, GuideAuthor> = {
  KjunCollapse: {
    parts: [t("여는 버튼", "앱에서 펼침 상태를 버튼에 연결합니다.", "상세 조건", true),
      t("본문", "높이가 바뀌는 영역입니다. 여백과 배경은 안쪽 카드가 정합니다.", "완료한 작업도 표시합니다.")],
    states: [{ id: "closed", label: "접힘", description: "본문을 닫고 버튼을 남깁니다.", values: { expanded: false } }],
    related: "form",
  },
  KjunReorder: {
    parts: [t("항목", "ID가 바뀌지 않는 카드입니다.", "자료 수집"),
      p("이동 버튼", "첫 항목은 아래로만 옮길 수 있습니다.", '[aria-label="자료 수집 아래로 이동"]', true)],
    states: [{ id: "locked", label: "정렬 잠금", description: "이동을 잠근 이유를 안내합니다.", settings: { disabled: true } }],
    related: "form",
  },
  KjunAccordion: {
    action: "첫 항목",
    parts: [
      c("항목 헤더", "최소 48px 영역에 14px·600 제목과 회전하는 16px 화살표를 배치합니다."),
      t("항목 내용", "제목과 시작선을 맞춘 14px·400 본문입니다. 아래 여백 20px로 다음 항목과 구분합니다.", "첫 내용"),
    ],
    related: "form",
  },
  KjunAccordionItem: {
    action: "첫 항목",
    parts: [
      t("자식 헤더", "14px·600 제목과 16px 화살표로 이 항목을 열고 닫습니다.", "첫 항목"),
      t("자식 내용", "해당 항목의 내용입니다.", "첫 내용"),
    ],
    related: "form",
  },
  KjunCard: {
    parts: [
      t("제목", "묶인 콘텐츠의 목적을 요약합니다.", "카드 제목"),
      t("본문", "소비자가 제공하는 카드 내용입니다.", "본문과 헤더·푸터 간격을 확인하세요."),
      t("푸터 행동", "내용과 관련된 후속 행동을 제공합니다.", "프로젝트 보기", true),
    ],
    related: "assets",
  },
  KjunDrawer: {
    action: "패널 열기",
    parts: [
      t("제목", "열린 패널의 목적을 설명합니다.", "작업 확인"),
      p("닫기", "패널을 닫고 이전 흐름으로 돌아갑니다.", '[aria-label="닫기"]', true),
      p("본문", "소비자가 제공한 입력·작업 영역입니다.", "input"),
    ],
    related: "layers",
  },
  KjunSheet: {
    action: "시트 열기",
    parts: [
      p("손잡이", "누르면 닫거나 다음 높이로 바꾸고, 끌어서 높이를 조절합니다.", '[aria-label="닫기"]', true),
      t("제목", "열린 시트의 목적을 설명합니다.", "필터"),
      p("본문", "소비자가 제공한 선택·입력 영역입니다.", '[role="radiogroup"]'),
    ],
    related: "layers",
  },
  KjunModal: {
    action: "모달 열기",
    parts: [
      t("제목", "현재 수행할 작업을 설명합니다.", "작업 확인"),
      p("닫기", "취소 또는 닫기 요청을 전달합니다.", '[aria-label="닫기"]', true),
      p("본문", "입력이나 확인에 필요한 소비자 콘텐츠입니다.", "input"),
      t("확인 행동", "작업을 요청합니다. 완료 후 닫기는 소비자 책임입니다.", "확인", true),
    ],
    related: "layers",
  },
  KjunPopover: {
    action: "추가 정보",
    parts: [
      t("트리거", "부가 영역을 여는 ghost 버튼 예제입니다.", "추가 정보"),
      t("부가 내용", "14px·줄 높이 20px의 본문입니다. 내부 여백 16px과 행동 간격 12px을 사용합니다.", "팝오버 내용"),
      t("실행 행동", "내용에 맞는 너비로 오른쪽에 정렬한 버튼 예제입니다.", "실행", true),
    ],
    related: "layers",
  },
  KjunScrollFade: {
    parts: [
      p("스크롤 영역", "가로 콘텐츠와 넘친 방향의 페이드를 표시합니다."),
      t("소비자 콘텐츠", "영역 안에 배치한 항목입니다.", "항목 1"),
    ],
    related: "toolbar",
  },
  KjunText: {
    parts: [
      t("글자 역할", "variant가 크기·줄 높이·굵기를 정합니다. 예시는 sectionTitle입니다.", textExample.title),
      t("보조 문구", "tone=\"secondary\"는 보조 글자색 역할을 씁니다.", textExample.description),
    ],
    related: "form",
  },
  KjunStack: {
    parts: [
      t("쌓인 제목", "안쪽 Stack(sm)으로 설명과 붙여 한 덩어리로 읽힙니다.", "알림 설정"),
      t("쌓인 설명", "행동 버튼과는 바깥 Stack의 gap만큼 떨어집니다. 자식 사이 간격은 space.stack 토큰입니다.", "받을 알림을 고르세요."),
    ],
    related: "form",
  },
  KjunInline: {
    parts: [
      t("가로 항목", "gap 단계만큼 옆 요소와 떨어지고, 좁으면 줄바꿈합니다.", "취소", true),
      t("가로 항목", "같은 줄의 다음 요소입니다.", "저장", true),
    ],
    related: "toolbar",
  },
  KjunSpacer: {
    parts: [
      t("앞 묶음", "Spacer 앞의 주 메뉴입니다. 묶음 안 간격은 gap 그대로입니다.", "홈"),
      t("뒤 묶음", "Spacer가 남는 높이를 차지해 끝으로 밀린 항목입니다.", "설정"),
    ],
    related: "toolbar",
  },
  KjunTiles: {
    parts: [
      t("첫 칸", "칸의 최소 폭(minItem)을 지키는 만큼 한 줄에 놓이고, 같은 줄 칸은 가장 높은 칸에 맞춰 늘어납니다.", "모바일 앱 리뉴얼"),
      t("다음 칸", "영역 폭이 768px 이상이면 칸 사이가 24px, 좁으면 16px입니다.", "파트너 대시보드"),
    ],
    related: "form",
  },
};
