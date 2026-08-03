export interface RankInfo {
  name: string;
  colorClass: string;
  nextThreshold: number | null;
}

export function getRank(points: number): RankInfo {
  if (points < 151) return { name: 'Recruit', colorClass: 'text-gray-400', nextThreshold: 151 };
  if (points < 401) return { name: 'Operative', colorClass: 'text-blue-400', nextThreshold: 401 };
  if (points < 801) return { name: 'Specialist', colorClass: 'text-purple-400', nextThreshold: 801 };
  if (points < 1201) return { name: 'Elite', colorClass: 'text-amber', nextThreshold: 1201 };
  return { name: 'Ghost', colorClass: 'text-green-neon', nextThreshold: null };
}
