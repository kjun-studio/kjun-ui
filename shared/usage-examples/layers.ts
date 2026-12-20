import { collapseDraftSource } from '../collapse-example';
import { textExample } from '../text-examples';
import { generateCard } from './card';
import { UsageBuilder, expr, literal, type UsageInput } from './builder';

export function generate(input: UsageInput) {
  const b = new UsageBuilder(input), { name, settings: s } = input;
  const notify = (name: string, text: string) => b.handler(name, '', b.result(JSON.stringify(text)));
  const action = b.native ? 'onPress' : 'onClick';
  const menu = () => [
    b.node('KjunDropdownItem', { disabled: !!s.itemDisabled, [action]: notify('selectFirst', '첫 항목 선택') }, b.text('첫 항목')),
    b.node('KjunDropdownDivider'), b.node('KjunDropdownItem', { disabled: true }, b.text('비활성 항목')),
    b.node('KjunDropdownItem', { variant: 'danger', [action]: notify('selectLast', '마지막 항목 선택') }, b.text('마지막 항목')),
    ...(s.rich ? [
      b.node('KjunDropdownDivider'),
      // The section's value marks the chosen item; choosing writes it back.
      b.node('KjunDropdownSection', { title: '정렬', value: b.state('sort', 'recent'), onValueChange: b.update('sort') }, [
        b.node('KjunDropdownItem', { value: 'recent' }, b.text('최근 수정순')),
        b.node('KjunDropdownItem', { value: 'name' }, b.text('이름순')),
      ].join('\n')),
      b.node('KjunDropdownSubmenu', { label: '공유', icon: 'send' }, [
        b.node('KjunDropdownItem', { shortcut: '⌘L', [action]: notify('copyLink', '링크 복사') }, b.text('링크 복사')),
        b.node('KjunDropdownItem', { description: '팀원 모두에게 보입니다', [action]: notify('shareTeam', '팀에 공유') }, b.text('팀에 공유')),
      ].join('\n')),
    ] : []),
  ].join('\n');
  let content: string;
  switch (name) {
    case 'KjunCollapse': {
      const open = b.state('expanded', true);
      const toggle = b.handler('toggle', '', b.set('expanded', '!state.expanded'));
      if (s.content === '입력') {
        b.use('KjunInput');
        b.declare('DraftInput', collapseDraftSource(input.platform));
      }
      const body = s.content === '필터'
        ? b.node('KjunSwitch', { label: '완료한 작업 포함', value: b.state('include', false), onValueChange: b.update('include') })
        : s.content === '입력'
        ? b.node('DraftInput')
        : s.content === '가변 높이'
        ? b.node('KjunStack', { gap: 'sm' }, [
            b.button('설명 전환', b.handler('toggleMore', '', b.set('more', '!state.more'))),
            b.node('KjunText', {}, b.text(expr(b.state('more', false).code + ' ? "지난 한 달 동안 완료한 작업을 포함합니다." : ""'))),
          ].join('\n'))
        : b.node('KjunText', {}, b.text('완료한 작업도 표시합니다.'));
      content = b.node('KjunStack', { gap: 'sm' }, [
        b.button('상세 조건', toggle, { variant: 'secondary', suffixIcon: expr('state.expanded ? "chevron-up" : "chevron-down"'),
          ...(b.native ? { accessibilityState: expr('{ expanded: state.expanded }') } : { 'aria-expanded': open, 'aria-controls': 'detail-conditions' }) }),
        b.node(name, { open, id: 'detail-conditions', keepMounted: !!s.keepMounted }, b.node('KjunCard', { surface: 'muted' }, body)),
      ].join('\n'));
      break;
    }
    case 'KjunReorder': {
      const nested = s.placement === '중첩', custom = nested || s.placement === '카드 헤더';
      const list = (props: Record<string, unknown>, fields: string, body: string) => b.vue
        ? b.node(name, props, `<template #item="{ ${fields} }">\n${body}\n</template>`)
        : b.node(name, { ...props, renderItem: expr(`({ ${fields} }) => (\n${body}\n)`) });
      const common = { controls: s.controls, disabled: !!s.disabled,
        ...(s.controls === 'handle' && s.handleMenu ? { handlePress: 'menu' } : {}) };
      let steps = '';
      if (nested) {
        const fields = { '자료 찾기': input.values['자료 찾기'] ?? '자료 찾기', '출처 확인': input.values['출처 확인'] ?? '출처 확인' };
        b.state('fields', fields);
        const edit = b.handler('edit', 'step, text', b.set('fields', '{ ...state.fields, [step]: text }'));
        const field = b.node('KjunInput', { ariaLabel: expr('step'), value: expr('state.fields[step]'),
          onValueChange: b.vue ? b.call(edit, 'step, $event') : expr('text => edit(step, text)') });
        steps = list({ ...common, order: b.state('steps', ['자료 찾기', '출처 확인']), onOrderChange: b.update('steps'), ariaLabel: '세부 단계', gap: 'sm' }, 'value: step', field);
        steps = b.vue ? `<template v-if="value === '자료 수집'">${steps}</template>` : `{value === "자료 수집" && (${steps})}`;
      }
      const card = b.node('KjunCard', { title: expr('value'), surface: 'muted', padding: 'sm',
        ...(!b.vue && custom ? { headerActions: expr('moveControls') } : {}) }, steps, b.vue && custom ? { headerActions: '<component :is="moveControls" />' } : {});
      content = list({ ...common, ...(s.fixedLast ? { fixedValues: ['최종 검토'] } : {}), order: b.state('order', ['자료 수집', '초안 작성', '최종 검토']), onOrderChange: b.update('order'),
        controlsPlacement: custom ? 'custom' : 'end', gap: s.gap, ariaLabel: '작업 순서', disabledText: '저장하는 동안 순서를 변경할 수 없습니다.' },
        custom ? 'value, moveControls' : 'value', card);
      break;
    }
    case 'KjunCard': return generateCard(input);
    case 'KjunAlert': {
      const body = String(s.body ?? '');
      const description = b.native ? `{${literal(body)}}` : b.text(body);
      // Unsized buttons in actions follow the alert size.
      const actions: Record<string, string> = s.action ? { actions: b.button('다시 시도', notify('retry', '재시도 요청'), { variant: 'secondary' }) } : {};
      content = b.node(name, { variant: s.tone, ...b.props('size', 'title', 'closable'), onClose: notify('closeAlert', '알림 닫힘') }, body.trim() ? description : '', actions);
      break;
    }
    case 'KjunDropdown': case 'KjunDropdownItem': case 'KjunDropdownDivider': case 'KjunDropdownSection': case 'KjunDropdownSubmenu':
      content = b.node('KjunDropdown', { disabled: s.disabled, ...(s.density === 'compact' ? { density: 'compact' } : {}) }, menu(), { trigger: b.button('메뉴 열기') }); break;
    case 'KjunMenuButton': content = b.node(name, { label: '작업 메뉴', ...b.props('size', 'variant', 'compact', 'disabled', 'loading'), ...(s.icon && s.icon !== '없음' ? { icon: s.icon } : {}), ...(s.chevron === false ? { chevron: false } : {}), ...(s.density === 'compact' ? { density: 'compact' } : {}) }, menu()); break;
    case 'KjunAccordion': case 'KjunAccordionItem':
      content = b.node('KjunAccordion', b.props('tone', 'multiple'), [b.node('KjunAccordionItem', { title: '첫 항목', disabled: !!s.itemDisabled }, b.text('첫 내용')), b.node('KjunAccordionItem', { title: '둘째 항목' }, b.text('둘째 내용'), s.trailing ? { trailing: b.node('KjunBadge', { variant: 'info' }, b.text('새 알림 2')) } : undefined)].join('\n')); break;
    case 'KjunModal': case 'KjunDrawer': {
      b.feedback = true;
      content = b.group([
        b.button(name === 'KjunModal' ? '모달 열기' : '패널 열기', b.handler('openDialog', '', b.set('open', 'true'))),
        b.node(name, { open: b.state('open', false), onOpenChange: b.update('open'), title: s.title ?? '작업 확인',
          ...(name === 'KjunModal' ? { size: s.size, confirmText: s.confirmText, showFooter: true, loading: s.loading, confirmDisabled: s.disabled,
            ...(s.confirmVariant && s.confirmVariant !== 'primary' ? { confirmVariant: s.confirmVariant } : {}), ...(s.showHeader === false ? { showHeader: false } : {}),
            ...(s.closeOnOverlay === false ? { closeOnOverlay: false } : {}), ...(s.noPadding ? { noPadding: true } : {}),
            onConfirm: b.handler('confirm', '', b.set('open', 'false') + '\n' + b.result('"저장했습니다"')) }
            : { ...(s.position && s.position !== 'right' ? { position: s.position } : {}) }),
        }, [b.node('KjunInput', { value: b.state('input', ''), onValueChange: b.update('input'), ariaLabel: '입력 예제', clearable: true }),
          b.button('알림 표시', b.handler('showToast', '', `feedback.toast.info("열린 레이어의 영역 알림", { duration: 0 });`))].join('\n'),
          name === 'KjunDrawer' ? {
            ...(s.footer === false ? {} : { footer: b.node('KjunFormActions', { confirmText: '적용', onCancel: b.handler('cancel', '', b.set('open', 'false')),
              onConfirm: b.handler('apply', '', b.set('open', 'false') + '\n' + b.result('"적용했습니다"')) }) }),
            ...(s.headerActions ? { headerActions: b.button('초기화', b.handler('reset', '', b.result('"초기화했습니다"')), { variant: 'ghost', size: 'sm' }) } : {}),
          } : undefined),
      ]); break;
    }
    case 'KjunSheet': {
      const detents = s.detents === 'half·full' ? ['half', 'full'] : s.detents === 'auto·full' ? ['auto', 'full'] : undefined;
      const rows = s.content ? Array.from({ length: 24 }, (_, i) => '항목 ' + (i + 1)) : ['최신순', '인기순', '가격 낮은순'];
      content = b.group([
        b.button('시트 열기', b.handler('openSheet', '', b.set('open', 'true'))),
        b.node(name, { open: b.state('open', false), onOpenChange: b.update('open'), title: s.title ?? '필터',
          ...(s.description ? { description: '적용할 조건을 고르세요.' } : {}),
          ...(detents ? { detents: b.data('detents', detents) } : {}), ...(s.closable ? { closable: true } : {}), ...(s.dimFull ? { dimFrom: 'full' } : {}) },
          b.node('KjunRadioGroup', { value: b.state('sort', rows[0]), onValueChange: b.update('sort'), ariaLabel: '정렬', options: b.data('options', rows.map(label => ({ value: label, label }))) }),
          {
            ...(s.footer === false ? {} : { footer: b.node('KjunFormActions', { confirmText: '적용', onCancel: b.handler('cancel', '', b.set('open', 'false')),
              onConfirm: b.handler('apply', '', b.set('open', 'false') + '\n' + b.result('"적용했습니다"')) }) }),
            ...(s.headerActions ? { headerActions: b.button('초기화', b.handler('reset', '', b.result('"초기화했습니다"')), { variant: 'ghost', size: 'sm' }) } : {}),
          }),
      ]); break;
    }
    case 'KjunTooltip': content = b.node(name, { content: '이 버튼의 도움말', delay: 100 }, b.button('도움말')); break;
    case 'KjunPopover':
      content = b.node(name, { noPadding:s.noPadding, ariaLabel: '추가 정보', open: b.state('popoverOpen', false), onOpenChange: b.update('popoverOpen') },
        b.native ? b.node('Text', { style: { fontSize: 14, lineHeight: 20 } }, '{"팝오버 내용"}') : b.text('팝오버 내용'), {
          trigger: b.button('추가 정보', undefined, { variant: 'ghost' }),
          footer: b.node('KjunFormActions', { showCancel: false, confirmText: '실행', onConfirm: notify('run', '팝오버 실행') }),
        }); break;
    case 'KjunBreadcrumb':
      content = b.node(name, { items: b.data('items', s.long
        ? [{ label: '홈', to: '#home' }, { label: '프로젝트', to: '#projects' }, { label: '디자인 시스템', to: '#system' }, { label: '컴포넌트', to: '#components' }, { label: '현재 위치' }]
        : [{ label: '홈', to: '#home' }, { label: '목록', to: '#list' }, { label: '현재 위치' }]), ...(s.long ? { maxItems: 3 } : {}), onNavigate: notify('navigate', '탐색') }); break;
    case 'KjunPagination':
      content = b.node(name, { currentPage: b.state('page', 1), onPageChange: b.update('page'), pageSize: b.state('pageSize', 20), onPageSizeChange: b.update('pageSize'), totalPages: 10, totalRows: 195, showInfo: true, showSizeSelector: true, ...(s.layout && s.layout !== 'auto' ? { layout: s.layout } : {}), ...(s.disabled ? { disabled: true } : {}) }); break;
    case 'KjunText': {
      const { title, description, pairs, details } = textExample;
      const cells = pairs.flatMap(({ variants, sample }) => variants.map(variant =>
        b.node('KjunStack', { gap: 'xs' }, [
          b.node(name, { variant: 'caption', tone: 'secondary' }, b.text(variant)),
          b.node(name, { variant }, b.text(sample)),
        ].join('\n'))));
      content = b.node('KjunStack', {}, [
        b.node('KjunStack', { gap: 'xs' }, [
          b.node(name, { variant: 'sectionTitle' }, b.text(title)),
          b.node(name, { tone: 'secondary' }, b.text(description)),
        ].join('\n')),
        b.node('KjunTiles', { minItem: 'sm', maxColumns: 2 }, cells.join('\n')),
        b.node(name, { maxLines: 2, expandable: true }, b.text(details)),
      ].join('\n'));
      break;
    }
    case 'KjunStack': {
      // Only the options the reader changed are written out; the defaults (gap md, align stretch, justify start, column) stay implicit.
      const direction = s.direction === '좁으면 세로' ? { base: 'column', medium: 'row' } : s.direction && s.direction !== 'column' ? s.direction : undefined;
      const own = { ...(s.gap && s.gap !== 'md' ? { gap: s.gap } : {}), ...(s.align && s.align !== 'stretch' ? { align: s.align } : {}),
        ...(s.justify && s.justify !== 'start' ? { justify: s.justify } : {}), ...(s.divider && s.divider !== '없음' ? { divider: s.divider === 'full' ? true : s.divider } : {}),
        ...(direction ? { direction } : {}), ...(s.padding && s.padding !== 'none' ? { padding: s.padding } : {}) };
      const spacer = s.spacer ? [b.node('KjunSpacer')] : [];
      if (s.content === '설정 목록') content = b.node(name, own, ['푸시 알림', '이메일 요약', '야간 방해 금지'].map((label, index) =>
        b.node('KjunSwitch', { label, value: b.state('switch' + index, index === 0), onValueChange: b.update('switch' + index) })).join('\n'));
      else if (s.content === '높이 채우기') content = b.node(name, { ...own, style: { height: b.vue ? '280px' : 280 } }, [
        b.node(name, { gap: 'xs' }, ['홈', '자산', '와치리스트'].map(label => b.node('KjunText', {}, b.text(label))).join('\n')), ...spacer,
        b.node(name, { gap: 'xs' }, [b.node('KjunText', { variant: 'label' }, b.text('김하늘 · 관리자')), b.node('KjunText', {}, b.text('설정'))].join('\n'))].join('\n'));
      else if (s.content === '상품 카드') content = b.node(name, { ...own, align: s.align && s.align !== 'stretch' ? s.align : 'center' }, [
        b.node('KjunAvatar', { name: '무선 이어폰', size: 'xl', shape: 'square' }),
        b.node(name, { gap: 'xs' }, [b.node('KjunText', { variant: 'cardTitle' }, b.text('무선 이어폰')), b.node('KjunText', { tone: 'secondary' }, b.text('39,000원'))].join('\n')),
        ...spacer, b.button('담기', notify('add', '담았습니다'))].join('\n'));
      // Title and description belong together (smMd); the action keeps a step apart.
      else content = b.node(name, own, [b.node(name, { gap: 'smMd' }, [b.node('KjunText', { variant: 'cardTitle' }, b.text('알림 설정')),
        b.node('KjunText', { tone: 'secondary' }, b.text('받을 알림을 고르세요.'))].join('\n')), b.button('저장', notify('save', '저장했습니다'))].join('\n'));
      break;
    }
    case 'KjunInline':
      content = b.node(name, { gap: 'sm', justify: 'end' }, [b.button('취소', undefined, { variant: 'secondary' }), b.button('저장', notify('save', '저장했습니다'))].join('\n')); break;
    case 'KjunSpacer':
      content = b.node('KjunStack', { gap: 'md' }, [
        b.node('KjunCard', { surface: 'muted', style: { width: b.vue ? '240px' : 240 } }, b.node('KjunStack', { gap: 'xs', style: { height: b.vue ? '168px' : 168 } },
          [...['홈', '자산', '혜택'].map(label => b.node('KjunText', {}, b.text(label))), b.node(name), b.node('KjunText', {}, b.text('프로필')), b.node('KjunText', {}, b.text('설정'))].join('\n'))),
        b.node('KjunCard', { surface: 'muted' }, b.node('KjunInline', { gap: 'sm' }, [b.node('KjunText', { variant: 'cardTitle' }, b.text('프로젝트')), b.node(name),
          b.button('취소', undefined, { variant: 'secondary' }), b.button('저장', notify('save', '저장했습니다'))].join('\n')))].join('\n')); break;
    case 'KjunTiles':
      content = b.node(name, { minItem: 'md' }, [['모바일 앱 리뉴얼', '진행 중 · 11월 30일 마감'], ['파트너 대시보드', '검토 중 · 디자인 시안 3건과 API 문서 정리가 남았습니다'],
        ['온보딩 개선', '진행 중'], ['결제 화면 정리', '완료 · 12월 배포']].map(([title, body]) =>
        b.node('KjunCard', { title, surface: 'muted' }, b.node('KjunText', { tone: 'secondary' }, b.text(body)))).join('\n')); break;
    case 'KjunScrollFade':
      content = b.node(name, {}, b.group(Array.from({ length: 12 }, (_, i) => b.button('항목 ' + (i + 1), undefined, { variant: 'secondary', size: 'sm' })))); break;
    case 'KjunErrorBoundary':
      content = b.node(name, { fallbackMessage: '예제를 표시할 수 없습니다', onReset: notify('reset', '다시 시도') }, b.node('KjunAlert', { type: 'success' }, b.text('정상 콘텐츠를 표시합니다.'))); break;
    default: throw Error('기본 사용 코드 생성기 누락: ' + name);
  }
  return b.finish(content);
}
