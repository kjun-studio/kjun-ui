'use client';
import Link from './doc-link';
import { KjunCard as Card } from '@kjun-ui/react';
import { PlatformLoading, useDocsPlatform } from './docs-platform';
import { AccessibilityLoading, useAccessibilityData, type Definition } from './accessibility-data';
import guides from '../../../../shared/component-guides.json';
import { accessibilityAnchor } from './api-reference';
import type { PlatformName } from '../../../../shared/demo-config';

function AccessibilityApi({ definition, platform }: { definition: Definition; platform: PlatformName }) {
  const { component, api } = definition;
  const path = component === 'KjunFeedbackProvider' ? '/feedback' : '/components/' + guides[component as keyof typeof guides].slug;
  return <p className="accessibility-api"><span>관련 API</span>{api.map(member => <Link key={member}
    href={`${path}?platform=${platform}#${accessibilityAnchor(component, platform, member)}`}><code>{member}</code></Link>)}</p>;
}

export function AccessibilityGuide({ name }: { name: string }) {
  const { platform } = useDocsPlatform();
  const accessibility = useAccessibilityData();
  const guide = guides[name as keyof typeof guides];
  const defs = platform && accessibility ? accessibility.definitions.filter(def => def.component === name && def.platform === platform) : [];
  return <section id="accessibility" className="accessibility-guide">
    <h2>접근성·플랫폼 차이</h2>
    <p className="body-copy"><Link href="/accessibility">접근성 공통 가이드</Link>에서 키보드·포커스·이름·글자 확대와 적용 프로젝트의 책임을 확인하세요.</p>
    {guide && <p className="body-copy">{guide.differences}</p>}
    {!platform ? <PlatformLoading /> : !accessibility ? <AccessibilityLoading /> : <>
      <p className="body-copy">{defs[0]?.platformNote}</p>
      <div className="accessibility-items">{defs.map(def => <Card surface="muted" key={def.item} className="accessibility-item" data-accessibility-item={def.item}
        title={def.label} footer={def.api.length ? <AccessibilityApi definition={def} platform={platform} /> : undefined}>
        <div className="accessibility-description">
          <p>{!def.applicable && <strong>해당 없음 사유 · </strong>}{def.behavior}</p>
          <p className="accessibility-responsibility"><strong>적용 프로젝트의 책임</strong>{def.responsibility}</p>
        </div>
      </Card>)}</div>
    </>}
  </section>;
}
