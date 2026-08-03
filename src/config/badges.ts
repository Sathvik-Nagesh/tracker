export interface UserStats {
  totalPoints: number;
  streak: number;
  perfectDays: number;
  totalDaysLogged: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  isUnlocked: (stats: UserStats) => boolean;
}

export const BADGES: Badge[] = [
  {
    id: 'first_log',
    name: 'First Blood',
    description: 'Log your first day of data.',
    icon: '🩸',
    isUnlocked: (stats) => stats.totalDaysLogged >= 1,
  },
  {
    id: 'perfect_day_1',
    name: 'Flawless Execution',
    description: 'Achieve your first perfect day.',
    icon: '🎯',
    isUnlocked: (stats) => stats.perfectDays >= 1,
  },
  {
    id: 'streak_3',
    name: 'Momentum',
    description: 'Maintain a 3-day perfect streak.',
    icon: '🔥',
    isUnlocked: (stats) => stats.streak >= 3,
  },
  {
    id: 'streak_7',
    name: 'Unstoppable',
    description: 'Maintain a 7-day perfect streak.',
    icon: '⚡',
    isUnlocked: (stats) => stats.streak >= 7,
  },
  {
    id: 'streak_30',
    name: 'Machine',
    description: 'Maintain a 30-day perfect streak.',
    icon: '🤖',
    isUnlocked: (stats) => stats.streak >= 30,
  },
  {
    id: 'points_100',
    name: 'Century Club',
    description: 'Accumulate 100 total points.',
    icon: '💯',
    isUnlocked: (stats) => stats.totalPoints >= 100,
  },
  {
    id: 'points_500',
    name: 'Elite Operative',
    description: 'Accumulate 500 total points.',
    icon: '👑',
    isUnlocked: (stats) => stats.totalPoints >= 500,
  },
];
