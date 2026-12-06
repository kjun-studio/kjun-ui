import { UsageBuilder, expr, literal, type UsageInput } from './builder';
import { defaultOptions, viewOptions, statusFilterOptions, buttonComparisons, inputComparisons, inputCaseProps, fieldOptions, groupedFieldOptions, formActionsComparisons, formActionsFill } from '../../previews/catalog/example-tools';
import { iconToggleExample } from './icon-toggle';
import { swatchColors } from '../swatch-examples';

export function generate(input: UsageInput) {
  const b = new UsageBuilder(input), { name, settings: s } = input;
  const field = (key = 'input', label = '입력 예제') => b.node('KjunInput', {
    // In a FormGroup the group's label names the field, so no ariaLabel repeats it.
    value: b.state(key, ''), onValueChange: b.update(key), ariaLabel: label || undefined,
    ...b.props('size', 'disabled', 'readOnly'), disabled: s.childDisabled ?? s.disabled ?? false,
    error: !!s.error || !!s.errorMessage, clearable: true, placeholder: '내용을 입력하세요',
  });
  const options = () => b.data('options', name === 'KjunSelect' && s.grouped ? groupedFieldOptions(s.data) : ['KjunSelect', 'KjunCombobox'].includes(name) ? fieldOptions(name, s.data) : s.data === 'empty' ? [] : defaultOptions.map(option => s.data === 'long' ? { ...option, label: option.label + ' · 긴 옵션 이름과 설명을 함께 표시합니다' } : option));
  let content: string;
  switch (name) {
    case 'KjunButton': {
      const cases = buttonComparisons[String(s.comparison)];
      if (cases) {
        const wrapper = b.native ? 'View' : 'div';
        content = b.node(wrapper, { style: { display: 'flex', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', gap: b.native ? 12 : '12px' } },
          cases.map(item => b.node(wrapper, { style: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: b.native ? 12 : '12px' } },
            [b.text(item.caption), b.node(name, { ...b.props('size', 'variant', 'disabled', 'loading'), ...item.props }, item.label ? b.text(item.label) : '',
              item.prefixNode ? { prefix: b.node('KjunIcon', item.prefixNode) } : {})].join('\n'),
          )).join('\n'));

        break;
      }
      // Keep the first example small enough to read without scrolling through setup.
      const count = literal(Object.hasOwn(input.values, 'count') ? input.values.count : 0);
      const props = ['size', 'variant', 'disabled', 'loading', 'block'].map(key => b.vue ? (typeof s[key] === 'string' ? `${key}="${String(s[key]).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}"` : `:${key}="${literal(s[key])}"`) : `${key}={${literal(s[key])}}`);
      if (s.iconOnly) props.push(b.vue ? 'prefix-icon="plus" aria-label="항목 추가"' : 'prefixIcon="plus" ariaLabel="항목 추가"');
      const event = b.vue ? '@click="count++"' : `${b.native ? 'onPress' : 'onClick'}={() => setCount(count => count + 1)}`;
      const label = s.iconOnly ? '' : '계속하기';
      const code = b.vue ? `<template>\n  <div>\n    <KjunButton\n      ${props.slice(0, 2).join(' ')}\n      ${props.slice(2).join(' ')}\n      ${event}\n    >${label}</KjunButton>\n    <output>{{ count }}번 실행했습니다</output>\n  </div>\n</template>\n\n<script setup>\nimport { ref } from "vue";\nimport { KjunButton } from "@kjun-ui/vue3";\n\nconst count = ref(${count});\n</script>\n`
        : `import { useState } from "react";\nimport { KjunButton } from "@kjun-ui/${input.platform}";\n${b.native ? 'import { View, Text } from "react-native";\n' : ''}\nexport default function Example() {\n  const [count, setCount] = useState(${count});\n  return (\n    <${b.native ? 'View' : 'div'}>\n      <KjunButton\n        ${props.slice(0, 2).join(' ')}\n        ${props.slice(2).join(' ')}\n        ${event}\n      >${label}</KjunButton>\n      <${b.native ? 'Text' : 'output'}>{count}번 실행했습니다</${b.native ? 'Text' : 'output'}>\n    </${b.native ? 'View' : 'div'}>\n  );\n}\n`;
      return { code, provider: true as const, domainColors: false, feedback: false };
    }
    case 'KjunSwatchGroup':
      content = b.node(name, {
        options: b.data('swatches', swatchColors),
        ariaLabel: '아바타 배경색',
        columns: 5,
        value: b.state('swatch', swatchColors[0].value),
        onValueChange: b.update('swatch'),
      });
      break;
    case 'KjunInput': {
      const cases = inputComparisons[String(s.comparison)];
      const fields = cases ? cases.map((item, index) => b.node('KjunFormGroup', {
        label: item.caption, error: item.props?.error ? '목록 이름을 입력해 주세요.' : '',
      }, b.node(name, { size: s.size, value: b.state('inputCase' + index, item.value || ''),
        onValueChange: b.update('inputCase' + index), placeholder: '목록 이름', ...inputCaseProps(item.props, b.native),
      }, '', item.suffix ? { suffix: b.text(item.suffix) } : {}))) : [b.node('KjunFormGroup', {
        label: '목록 이름', hint: '동료가 구분할 수 있는 이름을 입력하세요.', error: s.error ? '목록 이름을 입력해 주세요.' : '',
      }, b.node(name, { value: b.state('input', ''), onValueChange: b.update('input'), ...b.props('size', 'disabled', 'readOnly', 'error'), clearable: true, placeholder: '예: 장기 보유 자산' }))];
      content = b.node(b.native ? 'View' : 'div', { style: { width: b.native ? 360 : '360px', maxWidth: '100%' } }, b.native ? b.node('KjunFormLayout', { gap: 20 }, fields.join('\n')) : b.node('div', { 'data-kjun-layout': 'form', style: { display: 'flex', flexDirection: 'column', gap: '20px' } }, fields.join('\n'))); break;
    }
    case 'KjunFormGroup':
      content = b.node(name, { ...b.props('label', 'hint', 'required'), error: s.errorMessage }, field('input', s.label ? '' : '입력 예제'),
        s.labelEnd ? { labelEnd: b.text(expr(b.read('input') + '.length + "/30"')) } : {}); break;
    case 'KjunFormActions': {
      const wrapper = b.native ? 'View' : 'div';
      const props = { ...b.props('size', 'variant', 'cancelVariant', 'confirmText', 'cancelText', 'showCancel', 'showConfirm', 'cancelDisabled'), fill: formActionsFill(s.fill), loading: s.loading, confirmDisabled: s.disabled,
        onConfirm: b.handler('confirm', '', b.result('"확인"')), onCancel: b.handler('cancel', '', b.result('"취소"')) };
      const cases = formActionsComparisons[String(s.comparison)] || [{ caption: '', props: {} }];
      content = b.node(wrapper, { style: { width: b.native ? Number(s.exampleWidth || 360) : `${s.exampleWidth || 360}px`, maxWidth: '100%', display: 'flex', flexDirection: 'column', gap: b.native ? 16 : '16px' } },
        cases.map(item => b.node(wrapper, { style: { display: 'flex', flexDirection: 'column', gap: b.native ? 16 : '16px' } },
          [item.caption ? b.text(item.caption) : '', b.node(name, { ...props, ...item.props })].join('\n'))).join('\n'));
      break;
    }
    case 'KjunSwitch':
      content = b.node(name, { value: b.state('switch', false), onValueChange: b.update('switch'), disabled: s.disabled, label: '자동 갱신',
        ...b.props('size', 'loading'), ...(s.description ? { description: '새 데이터가 있으면 바로 보여줍니다.' } : {}) }); break;
    case 'KjunCheckbox': {
      // The error state comes from an enclosing FormGroup, as in a real form.
      const box = b.node(name, { value: b.state('checked', false), onValueChange: b.update('checked'), label: '알림 받기',
        ...(s.description ? { description: '새 활동이 있으면 이메일로 알려드립니다.' } : {}), ...b.props('size'), disabled: s.disabled });
      content = s.error ? b.node('KjunFormGroup', { label: '알림', error: '알림 받기에 동의해 주세요.' }, box) : box; break;
    }
    case 'KjunRadio': {
      const group = b.node('KjunRadioGroup', { value: b.state('radio', s.error ? null : 'a'), onValueChange: b.update('radio'), ...(s.description ? { direction: 'vertical' } : {}), ...b.props('size') }, [
        b.node(name, { val: 'a', label: '일반 배송', ...(s.description ? { description: '2~3일 · 무료' } : {}), disabled: s.disabled }),
        b.node(name, { val: 'c', label: '빠른 배송', ...(s.description ? { description: '내일 도착 · 3,000원' } : {}) }),
      ].join('\n'));
      content = s.error ? b.node('KjunFormGroup', { label: '배송 방법', error: '배송 방법을 골라 주세요.' }, group) : group; break;
    }
    case 'KjunRadioGroup': {
      const group = b.node(name, { value: b.state('radio', s.error ? null : 'a'), onValueChange: b.update('radio'), options: options(), ...b.props('size', 'disabled'), ...(s.error ? {} : { ariaLabel: '과일 라디오' }) });
      content = s.error ? b.node('KjunFormGroup', { label: '과일', error: '과일을 하나 골라 주세요.' }, group) : group; break;
    }
    case 'KjunTextarea':
      content = b.node(name, { value: b.state('textarea', ''), onValueChange: b.update('textarea'), placeholder: '목록의 목적과 공유할 내용을 입력하세요.', ariaLabel: '목록 설명', rows: 3, maxRows: Number(s.maxRows), ...(s.plain ? { variant: 'plain' } : {}), ...b.props('size', 'disabled', 'error', 'readOnly'),
        ...(s.showCount || s.composer ? { maxLength: 200, showCount: true } : {}),
        ...(s.composer ? { submitLabel: '보내기', onSubmit: b.handler('submit', 'value', b.result('"보내기: " + value')) } : {}) },
        '', s.composer ? { actions: b.button('', b.handler('attach', '', b.result('"파일 첨부 요청"')), { variant: 'ghost', size: 'sm', prefixIcon: 'plus', ariaLabel: '첨부 추가' }) } : undefined); break;
    case 'KjunSelect':
      content = b.node(name, { value: b.state('select', s.multiple ? [] : null), onValueChange: b.update('select'),
        open: b.state('selectOpen', false), onOpenChange: b.update('selectOpen'), options: options(), ariaLabel: '공개 범위',
        ...b.props('multiple', 'size', 'searchable', 'clearable', 'disabled', 'readOnly', 'loading', 'error'), ...(s.multiple && s.multipleDisplay === 'labels' ? { multipleDisplay: 'labels' } : {}) }); break;
    case 'KjunCombobox':
      content = b.node(name, { value: b.state('combo', null), onValueChange: b.update('combo'), options: options(), ariaLabel: '자산 선택', clearable: true, ...b.props('size', 'disabled', 'loading', 'error') }); break;
    case 'KjunDatePicker':
      content = b.node(name, { value: b.state('date', '2026-09-12'), onValueChange: b.update('date'), min: '2026-09-01', max: '2026-09-30', ariaLabel: '시작일', ...b.props('size', 'disabled', 'error') }); break;
    case 'KjunDateRangePicker':
      content = b.node(name, { value: b.state('range', { start: '2026-09-08', end: '2026-09-16' }), onValueChange: b.update('range'), min: '2026-09-01', max: '2026-10-31', ariaLabel: '사용 기간', ...(s.maxDays ? { maxDays: 7 } : {}), ...b.props('size', 'disabled', 'error') }); break;
    case 'KjunButtonGroup': case 'KjunFilterGroup': {
      if (name === 'KjunButtonGroup' && s.iconOnly) {
        content = b.node(name, { value: b.state('view', 'line'), onValueChange: b.update('view'), options: b.data('options', viewOptions), disabled: s.disabled, ariaLabel: '차트 형태', ...b.props('size', 'fullWidth') }); break;
      }
      if (name === 'KjunFilterGroup' && (s.count || s.scroll)) {
        content = b.node(name, { value: b.state('status', ['doing']), onValueChange: b.update('status'), options: b.data('options', statusFilterOptions(!!s.count)), multiple: true, ...(s.scroll ? { scroll: true } : {}), disabled: s.disabled, ariaLabel: '상태 필터' });
        if (s.scroll) content = b.node(b.native ? 'View' : 'div', { style: b.native ? { width: 280 } : { maxWidth: '280px' } }, content);
        break;
      }
      const key = name === 'KjunButtonGroup' ? 'group' : 'filters';
      content = b.node(name, { value: b.state(key, key === 'group' ? 'a' : ['a']), onValueChange: b.update(key), options: options(), multiple: key === 'filters', disabled: s.disabled, ariaLabel: '과일 보기', ...(key === 'group' ? b.props('size', 'fullWidth') : {}) }); break;
    }
    case 'KjunTabs': case 'KjunTabPane':
      content = b.node('KjunTabs', { value: b.state('tab', 'one'), onValueChange: b.update('tab'), ...b.props('variant', 'density') }, [
        b.node('KjunTabPane', { name: 'one', label: '첫 탭' }, b.text('첫 내용')),
        b.node('KjunTabPane', { name: 'two', label: '둘째 탭' }, b.text('둘째 내용')),
        b.node('KjunTabPane', { name: 'blocked', label: '비활성 탭', disabled: true }, b.text('비활성 내용')),
        // Tabs past the width scroll; the edges with more tabs fade and the selected tab stays in view.
        ...(s.many ? [['archive', '보관'], ['trash', '휴지통'], ['shared', '공유됨'], ['starred', '중요']].map(([tab, label]) => b.node('KjunTabPane', { name: tab, label }, b.text(label + ' 내용'))) : []),
      ].join('\n'));
      if (s.many) content = b.node(b.native ? 'View' : 'div', { style: b.native ? { width: 320 } : { maxWidth: '320px' } }, content);
      break;
    case 'KjunIconToggle': return iconToggleExample(input);
    case 'KjunFab':
      content = b.node(name, { icon: 'plus', ...(s.label ? { label: s.label } : { ariaLabel: '일정 추가' }), ...(s.size === 'sm' ? { size: 'sm' } : {}), ...(s.label && s.collapsed ? { collapsed: true } : {}), ...b.props('loading', 'disabled'), [b.native ? 'onPress' : 'onClick']: b.handler('add', '', b.result('"일정 추가"')) }); break;
    case 'KjunCopyButton':
      content = b.node(name, { value: 'KJUN UI', text: '복사', disabled: s.disabled,
        copyText: b.declare('copyText', 'async function copyText(value) {\n  // 프로젝트의 클립보드 연결 지점입니다.\n  console.log("복사 요청:", value);\n}'),
        onCopied: b.handler('copied', '', b.result('"복사 완료"')) }); break;
    case 'KjunRefreshButton':
      // A returned promise keeps the button loading until the list has reloaded.
      content = b.node(name, { targetName: '목록', ...b.props('mode', 'size', 'disabled', 'loading'),
        onRefresh: b.handler('refresh', '', 'await new Promise(resolve => setTimeout(resolve, 1200)); // 목록을 다시 불러오는 지점입니다.\n' + b.result('"갱신 완료"'), true) }); break;
    case 'KjunExternalLink':
      content = b.node(name, { href: 'https://example.com', openUrl: b.declare('openUrl', 'function openUrl(url) {\n  // 프로젝트의 브라우저 또는 Linking 연결 지점입니다.\n  console.log("링크 열기:", url);\n}') }, b.text('외부 페이지')); break;
    case 'KjunProgress':
      content = b.group([b.node(name, { value: b.state('progress', 42), showLabel: true, label: '완료율', ...(s.marker ? { marker: 60, markerLabel: '오늘 기준 60%', subLabel: '오늘 기준 60%' } : {}) }), b.button('진행', b.handler('advance', '', b.set('progress', `(${b.read('progress')} + 10) % 101`)))]); break;
    default: throw Error('기본 사용 코드 생성기 누락: ' + name);
  }
  // [label, hint, error]: the error text replaces the hint so the state never relies on color alone.
  const fieldLabels: Record<string, [string, string, string]> = {
    KjunTextarea: ['목록 설명', '목록의 목적을 간단히 설명해 주세요.', '목록 설명을 입력해 주세요.'],
    KjunSelect: ['공개 범위', '선택한 범위의 사용자만 목록을 볼 수 있습니다.', '공개 범위를 선택해 주세요.'],
    KjunCombobox: ['자산 선택', '자산 이름을 입력해 후보를 찾아보세요.', '목록에 있는 자산을 선택해 주세요.'],
    KjunDatePicker: ['시작일', '목록을 사용하기 시작할 날짜를 선택하세요.', '시작일을 선택해 주세요.'],
    KjunDateRangePicker: ['사용 기간', '목록을 공유할 기간을 선택하세요.', '사용 기간을 선택해 주세요.'],
  };
  if (fieldLabels[name]) content = b.node('KjunFormGroup', { label: fieldLabels[name][0], hint: fieldLabels[name][1], error: s.error ? fieldLabels[name][2] : '' }, content);
  if (['KjunTextarea', 'KjunSelect', 'KjunCombobox', 'KjunDatePicker', 'KjunDateRangePicker', 'KjunFormGroup'].includes(name)) {
    content = b.node(b.native ? 'View' : 'div', { style: { width: b.native ? 360 : '360px', maxWidth: '100%' } }, content);
  }
  return b.finish(content);
}
