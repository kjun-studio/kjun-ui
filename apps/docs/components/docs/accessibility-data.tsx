'use client';
import { useEffect, useState } from 'react';

type AccessibilityData = typeof import('@/lib/generated/accessibility.json');
export type Definition = AccessibilityData['definitions'][number];

// Load component guidance only on pages that display it.
let loaded: AccessibilityData | null = null;
let pending: Promise<AccessibilityData> | undefined;
function loadAccessibility() {
  return pending ||= import('@/lib/generated/accessibility.json').then(module => {
    loaded = module.default;
    return loaded;
  });
}

export function useAccessibilityData() {
  const [data, setData] = useState(loaded);
  useEffect(() => {
    if (data) return;
    let live = true;
    loadAccessibility().then(next => { if (live) setData(next); });
    return () => { live = false; };
  }, [data]);
  return data;
}

export function AccessibilityLoading() {
  return <p className="platform-loading" role="status">접근성 안내를 불러오는 중…</p>;
}
