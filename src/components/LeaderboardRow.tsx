import { useEffect, useState, useRef } from 'react';
import clsx from 'clsx';
import { getRank } from '../utils/ranks';

interface LeaderboardRowProps {
  rank: number;
  name: string;
  points: number;
  streak: number;
  isCurrentUser: boolean;
  badges?: string[];
}

import { BADGES } from '../config/badges';

export function LeaderboardRow({ rank, name, points, streak, isCurrentUser, badges = [] }: LeaderboardRowProps) {
  const [hasChanged, setHasChanged] = useState(false);
  const prevRank = useRef(rank);
  
  const userRank = getRank(points);

  useEffect(() => {
    if (prevRank.current !== rank) {
      setHasChanged(true);
      const timer = setTimeout(() => setHasChanged(false), 300);
      return () => clearTimeout(timer);
    }
    prevRank.current = rank;
  }, [rank]);

  return (
    <div 
      className={clsx(
        "flex items-center justify-between p-3 mb-3 brutalist-border",
        isCurrentUser ? "bg-surface text-green-neon" : "bg-bg text-text",
        hasChanged ? "glitch-flicker" : "",
        isCurrentUser ? "border-[var(--neon-green)]" : "border-[var(--border)]"
      )}
      style={{
        boxShadow: isCurrentUser ? '4px 4px 0 var(--neon-green)' : '4px 4px 0 var(--border)',
        borderColor: isCurrentUser ? 'var(--neon-green)' : 'var(--border)'
      }}
    >
      <div className="flex items-center gap-4">
        <div className="mono-digits text-xl w-8 text-center font-bold">
          {rank < 10 ? `0${rank}` : rank}
        </div>
        <div>
          <div className="font-display max-w-[120px] uppercase leading-tight flex items-center gap-2">
            <span className="truncate">{name}</span>
            {badges.length > 0 && (
              <div className="flex gap-1 text-sm flex-shrink-0">
                {badges.slice(0, 3).map(badgeId => {
                  const b = BADGES.find(x => x.id === badgeId);
                  return b ? <span key={badgeId} title={b.name}>{b.icon}</span> : null;
                })}
              </div>
            )}
          </div>
          <div className={clsx("text-[10px] uppercase font-bold tracking-widest mt-0.5", userRank.colorClass)}>
            {userRank.name}
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        {streak >= 3 && (
          <div className="flex items-center text-amber text-xs font-bold gap-1">
            <span>🔥</span>
            <span className="mono-digits">{streak}</span>
          </div>
        )}
        <div className="mono-digits text-lg font-bold">
          {points}
        </div>
      </div>
    </div>
  );
}
