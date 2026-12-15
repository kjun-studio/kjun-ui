export function apiAnchor(platform: string, group: string, member: string) {
  return `api-${platform}-${group}-${member.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
}

type MemberGroups = Partial<Record<'props' | 'events' | 'slots' | 'methods' | 'options', { name: string }[]>>;

export function relatedApiAnchor(platform: string, contract: MemberGroups, member: string) {
  const group = (['props', 'events', 'slots', 'methods', 'options'] as const)
    .find(key => contract[key]?.some(entry => entry.name === member));
  return group ? apiAnchor(platform, group, member) : 'api';
}
