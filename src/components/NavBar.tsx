
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Trophy, User } from 'lucide-react';

export function NavBar() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[var(--bg)] brutalist-border-t border-t-4 border-[var(--border)] z-[60] p-2 pb-safe">
      <div className="max-w-md mx-auto flex justify-around">
        <NavLink 
          to="/" 
          end
          className={({ isActive }) => 
            `flex flex-col items-center p-2 flex-1 transition-colors ${isActive ? 'text-green-neon' : 'text-gray-500 hover:text-text'}`
          }
        >
          <LayoutDashboard className="w-6 h-6 mb-1" />
          <span className="text-[10px] uppercase font-bold tracking-widest">Today</span>
        </NavLink>
        <NavLink 
          to="/leaderboard" 
          className={({ isActive }) => 
            `flex flex-col items-center p-2 flex-1 transition-colors ${isActive ? 'text-green-neon' : 'text-gray-500 hover:text-text'}`
          }
        >
          <Trophy className="w-6 h-6 mb-1" />
          <span className="text-[10px] uppercase font-bold tracking-widest">Rank</span>
        </NavLink>
        <NavLink 
          to="/profile" 
          className={({ isActive }) => 
            `flex flex-col items-center p-2 flex-1 transition-colors ${isActive ? 'text-green-neon' : 'text-gray-500 hover:text-text'}`
          }
        >
          <User className="w-6 h-6 mb-1" />
          <span className="text-[10px] uppercase font-bold tracking-widest">Profile</span>
        </NavLink>
      </div>
    </nav>
  );
}
