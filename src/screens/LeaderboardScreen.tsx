
import { useLeaderboard } from '../hooks/useLeaderboard';
import { LeaderboardRow } from '../components/LeaderboardRow';
import { useAuth } from '../contexts/AuthContext';

export function LeaderboardScreen() {
  const { leaderboard, loading } = useLeaderboard();
  const { user } = useAuth();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <div className="text-xl font-display uppercase tracking-widest animate-pulse">
          Syncing Leaderboard...
        </div>
      </div>
    );
  }

  if (leaderboard.length === 0) {
    return (
      <div className="p-8 text-center brutalist-border bg-surface brutalist-shadow mt-10">
        <h2 className="text-xl font-display mb-2 text-magenta-neon">NO DATA YET</h2>
        <p className="text-gray-400">The leaderboard is empty. Start logging to claim rank 01.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="brutalist-border p-4 bg-surface brutalist-shadow text-center">
        <h1 className="text-2xl font-display uppercase tracking-wider">
          Leaderboard
        </h1>
        <div className="text-xs text-green-neon mono-digits mt-1">
          LIVE FEED ACTIVE <span className="inline-block w-2 h-2 bg-green-neon rounded-full animate-pulse"></span>
        </div>
      </header>

      <div className="space-y-3 mt-8">
        {leaderboard.map((u, index) => (
          <LeaderboardRow 
            key={u.uid}
            rank={index + 1}
            name={u.name}
            points={u.points}
            streak={u.streak}
            badges={u.badges}
            isCurrentUser={u.uid === user?.uid}
          />
        ))}
      </div>
    </div>
  );
}
