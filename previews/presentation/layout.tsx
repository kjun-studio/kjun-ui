import * as K from '@kjun-ui/react';
import { row, stack, field, input, ActivityList, noop } from './common';
import { sampleImage } from '../catalog/example-tools';
function Menu({ name }: { name: string }) {
  const items = name === 'KjunDropdownSection'
    ? <K.KjunDropdownSection title="정렬"><K.KjunDropdownItem selected>최근 수정순</K.KjunDropdownItem><K.KjunDropdownItem selected={false}>이름순</K.KjunDropdownItem></K.KjunDropdownSection>
    : name === 'KjunDropdownSubmenu'
    ? <><K.KjunDropdownItem icon="copy" shortcut="⌘D">복제</K.KjunDropdownItem><K.KjunDropdownSubmenu label="공유" icon="send"><K.KjunDropdownItem>링크 복사</K.KjunDropdownItem></K.KjunDropdownSubmenu></>
    : <><K.KjunDropdownItem icon="pencil" selected={name === 'KjunDropdownItem'}>이름 변경</K.KjunDropdownItem><K.KjunDropdownItem icon="copy">복제</K.KjunDropdownItem><K.KjunDropdownDivider /><K.KjunDropdownItem variant="danger" icon="trash">삭제</K.KjunDropdownItem></>;
  return <div className="presentation-menu-anchor">{name === 'KjunMenuButton' ? <K.KjunMenuButton label="목록 관리" size="md" variant="secondary" compact>{items}</K.KjunMenuButton> : <K.KjunDropdown trigger={<K.KjunButton variant="secondary" suffixIcon="chevron-down">목록 관리</K.KjunButton>}>{items}</K.KjunDropdown>}</div>;
}
export function layout(name: string) {
  switch (name) {
    case 'KjunText': return stack(<><K.KjunText variant="sectionTitle">알림 설정</K.KjunText><K.KjunText tone="secondary">받을 알림을 고르세요.</K.KjunText></>);
    case 'KjunStack': return <K.KjunStack gap="md"><K.KjunText variant="cardTitle">알림 설정</K.KjunText><K.KjunText tone="secondary">받을 알림을 고르세요.</K.KjunText><K.KjunButton>저장</K.KjunButton></K.KjunStack>;
    case 'KjunSpacer': return <K.KjunCard surface="muted"><K.KjunStack gap="xs" style={{ height: 104 }}><K.KjunText>홈</K.KjunText><K.KjunText>자산</K.KjunText><K.KjunSpacer /><K.KjunText>설정</K.KjunText></K.KjunStack></K.KjunCard>;
    case 'KjunInline': return <K.KjunInline gap="sm" justify="end"><K.KjunButton variant="secondary">취소</K.KjunButton><K.KjunButton>저장</K.KjunButton></K.KjunInline>;
    case 'KjunTiles': return <K.KjunTiles minItem="md">{['모바일 앱 리뉴얼', '파트너 대시보드', '온보딩 개선'].map(title => <K.KjunCard key={title} title={title} surface="muted"><K.KjunText tone="secondary">진행 중</K.KjunText></K.KjunCard>)}</K.KjunTiles>;
    case 'KjunDropdown': case 'KjunDropdownItem': case 'KjunDropdownDivider': case 'KjunDropdownSection': case 'KjunDropdownSubmenu': case 'KjunMenuButton': return <Menu name={name} />;
    case 'KjunModal': return <K.KjunModal open onOpenChange={noop} title="목록 이름 변경" size="sm" showFooter confirmText="변경 사항 저장">{field(input())}</K.KjunModal>;
    case 'KjunDrawer': return <K.KjunDrawer open onOpenChange={noop} title="목록 설정" width={360} footer={<K.KjunFormActions confirmText="저장" />}>{stack(<>{field(input())}<K.KjunSwitch value label="활동 알림 받기" /></>)}</K.KjunDrawer>;
    case 'KjunSheet': return <K.KjunSheet open onOpenChange={noop} title="정렬" footer={<K.KjunFormActions confirmText="적용" />}><K.KjunRadioGroup value="최신순" ariaLabel="정렬" options={[{ value: '최신순', label: '최신순' }, { value: '인기순', label: '인기순' }, { value: '가격 낮은순', label: '가격 낮은순' }]} /></K.KjunSheet>;
    case 'KjunPopover': return <div className="presentation-menu-anchor"><K.KjunPopover open placement="bottom" ariaLabel="공개 범위 안내" trigger={<K.KjunButton variant="secondary">공개 범위</K.KjunButton>}><div className="presentation-note"><strong>팀에 공개</strong><p>프로젝트에 참여한 팀원이<br />목록을 함께 볼 수 있습니다.</p></div></K.KjunPopover></div>;
    case 'KjunTooltip': return <K.KjunTooltip content="관심 목록에 추가"><K.KjunButton prefixIcon="star" variant="secondary" ariaLabel="관심 목록" /></K.KjunTooltip>;
    case 'KjunCard': return <K.KjunCard title="팀 프로젝트" subtitle="함께 만드는 새로운 시작" headerActions={<K.KjunBadge variant="success">진행 중</K.KjunBadge>} footer={<K.KjunButton variant="secondary" size="sm">프로젝트 보기</K.KjunButton>}><p>문서와 활동을 한곳에서 관리합니다.</p></K.KjunCard>;
    case 'KjunCollapse': return <K.KjunStack gap="sm"><K.KjunButton variant="secondary" suffixIcon="chevron-up">상세 조건</K.KjunButton>
      <K.KjunCollapse open><K.KjunCard surface="muted"><K.KjunSwitch label="완료한 작업 포함" value /></K.KjunCard></K.KjunCollapse></K.KjunStack>;
    case 'KjunReorder': return <K.KjunReorder order={['자료 수집', '초안 작성', '최종 검토']} gap="sm" controls="handle"
      renderItem={({ value }) => <K.KjunCard padding="sm" surface="muted"><K.KjunText>{value}</K.KjunText></K.KjunCard>} />;
    case 'KjunAccordion': case 'KjunAccordionItem': return <K.KjunAccordion><K.KjunAccordionItem title="누가 목록을 볼 수 있나요?" defaultOpen>공개 범위를 팀으로 설정하면 팀원이 함께 볼 수 있습니다.</K.KjunAccordionItem>{name === 'KjunAccordion' && <K.KjunAccordionItem title="알림은 어떻게 설정하나요?">목록 설정에서 변경할 수 있습니다.</K.KjunAccordionItem>}</K.KjunAccordion>;
    case 'KjunTabs': case 'KjunTabPane': return <K.KjunTabs value="activity" ariaLabel="프로젝트"><K.KjunTabPane name="activity" label="활동" badge={3}><div className="presentation-tab-content"><K.KjunListRow title="새 프로젝트 문서" description="김하늘 · 오늘 오전 9:30" leading={<K.KjunAvatar name="김하늘" size="sm" />} /></div></K.KjunTabPane><K.KjunTabPane name="files" label="파일" /><K.KjunTabPane name="settings" label="설정" /></K.KjunTabs>;
    case 'KjunListRow': return <K.KjunListRow title="새 프로젝트 문서" description="김하늘 · 오늘 오전 9:30" leading={<K.KjunAvatar name="김하늘" />} trailing={<K.KjunBadge variant="success">새 소식</K.KjunBadge>} />;
    case 'KjunListSection': return <ActivityList />;
    case 'KjunListGroup': return <K.KjunListGroup><K.KjunListSection title="계정"><K.KjunListRow title="프로필" trailing="김하늘" chevron /></K.KjunListSection><K.KjunListSection title="알림" footer="이 기기에서만 적용됩니다."><K.KjunListRow title="푸시 알림" checked onCheckedChange={() => {}} /></K.KjunListSection></K.KjunListGroup>;
    case 'KjunListItem': return <K.KjunListSection title="화면"><K.KjunListItem><K.KjunText tone="secondary">화면 테마는 기기 설정을 따릅니다.</K.KjunText></K.KjunListItem><K.KjunListRow title="글자 크기" chevron /></K.KjunListSection>;
    case 'KjunAvatarGroup': return row(<K.KjunAvatarGroup items={['김하늘', '이서준', '박지우', '최민서'].map((name, i) => ({ key: 'p' + i, name }))} max={3} total={12} size="lg" ariaLabel="참여자 12명" />);
    case 'KjunAvatar': return row(<><K.KjunAvatar name="김하늘" size="lg" /><K.KjunAvatar name="이서준" size="lg" /><K.KjunAvatar name="박지우" size="lg" shape="square" /></>);
    case 'KjunSplitPane': return <div style={{ height: 160 }}><K.KjunSplitPane ariaLabel="메시지 목록 크기" defaultSize={0.6} first={<K.KjunCard title="메시지 목록" subtitle="첫 패널" />} second={<K.KjunCard title="상세 내용" subtitle="둘째 패널" />} /></div>;
    case 'KjunCarousel': return <K.KjunCarousel ariaLabel="추천 콘텐츠" slideSize="peek" gap="sm">{['이번 주 추천', '팀 공간', '알림 정리'].map((title, i) => <K.KjunCard key={title} title={title} subtitle="새 소식을 확인하세요" border media={<K.KjunImage src={sampleImage(i)} alt="" decorative aspectRatio={2} lazy={false} />} />)}</K.KjunCarousel>;
    case 'KjunSteps': return <K.KjunSteps ariaLabel="주문 진행" items={['약관 동의', '배송지', '결제', '주문 확인', '완료'].map(label => ({ label }))} current={2} />;
    // A fixed past month keeps the capture the same on every day; the marks use the docs demo palette.
    case 'KjunEventCalendar': return <K.KjunEventCalendar month="2026-09" value="2026-09-17" dimPast={false} swipeable={false}
      marks={iso => iso === '2026-09-03' ? { dots: ['var(--kjun-success)'] } : iso === '2026-09-08' ? { dots: ['var(--kjun-brand)', 'var(--kjun-warning)'], count: 2 } : iso === '2026-09-10' ? { icon: { name: 'heart', color: 'var(--kjun-brand)' } }
        : iso >= '2026-09-14' && iso <= '2026-09-16' ? { spans: [{ color: 'var(--kjun-warning)', start: '2026-09-14', end: '2026-09-16' }] } : undefined}
      isHoliday={iso => iso >= '2026-09-24' && iso <= '2026-09-26' ? '추석' : false} />;
    case 'KjunImage': return <div className="presentation-image"><K.KjunImage src="/brand/kjun-symbol.svg" alt="KJUN 심볼" aspectRatio={16 / 9} fit="contain" lazy={false} /></div>;
  }
}
