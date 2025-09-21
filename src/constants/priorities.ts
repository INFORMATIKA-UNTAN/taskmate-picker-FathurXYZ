export const PRIORITY_META = [
  { key: 'High', color: '#fecaca', weight: 3 },
  { key: 'Medium', color: '#fef08a', weight: 2 },
  { key: 'Low', color: '#f1f5f9', weight: 1 },
] as const;

export const PRIORITIES = PRIORITY_META.map(p => p.key);

export const colorOfPriority = (name?: string) =>
  PRIORITY_META.find(p => p.key === name)?.color ?? '#f1f5f9';

export const weightOfPriority = (name?: string) =>
  PRIORITY_META.find(p => p.key === name)?.weight ?? 1;
