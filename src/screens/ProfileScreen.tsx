import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { StatCard } from '../components/StatCard';
import { auth, db } from '../firebase';
import { signOut, sendPasswordResetEmail } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { useToast } from '../contexts/ToastContext';
import { useEntries } from '../hooks/useEntries';
import { Heatmap } from '../components/Heatmap';
import { getRank } from '../utils/ranks';
import { calculatePoints, isTaskRequired, isTaskCompleted } from '../utils/points';
import { addDays, format } from 'date-fns';
import { TASKS } from '../config/tasks';
import clsx from 'clsx';

export function ProfileScreen() {
  const { user, profile, refreshProfile } = useAuth();
  const { entries } = useEntries(user?.uid);
  const { addToast } = useToast();
  
  const [editingGoal, setEditingGoal] = useState(false);
  const [editingName, setEditingName] = useState(false);
  
  const [skillGoal, setSkillGoal] = useState(profile?.skillGoal || '');
  const [displayName, setDisplayName] = useState(profile?.displayName || '');

  const handleSignOut = () => {
    signOut(auth).catch((err) => {
      addToast(err.message, 'error');
    });
  };

  const handlePasswordReset = async () => {
    if (!user || !user.email) return;
    try {
      await sendPasswordResetEmail(auth, user.email);
      addToast('Password reset email sent!', 'success');
    } catch (err: any) {
      addToast(err.message, 'error');
    }
  };

  const saveGoal = async () => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), { skillGoal });
      await refreshProfile();
      setEditingGoal(false);
      addToast('Skill goal updated', 'success');
    } catch (err: any) {
      addToast(err.message, 'error');
    }
  };

  const saveName = async () => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), { displayName });
      await refreshProfile();
      setEditingName(false);
      addToast('Display name updated', 'success');
    } catch (err: any) {
      addToast(err.message, 'error');
    }
  };

  // Calculate stats
  let streak = 0;
  let perfectDays = 0;
  let totalPoints = 0;
  
  // Calculate perfect days and points
  entries.forEach(entry => {
    const requiredTasks = TASKS.filter(t => isTaskRequired(t, entry.date));
    const completedTasks = requiredTasks.filter(t => isTaskCompleted(t, entry)).length;
    
    if (requiredTasks.length > 0 && completedTasks === requiredTasks.length) {
      perfectDays++;
    }
    
    // For a highly accurate point count we'd need running streak up to that day, 
    // but for the profile summary, we can do a quick approximation or just use the same logic
    let runningStreak = 0;
    let currentCheckDate = parseAndSubtract(entry.date, 1);
    while(true) {
      const dStr = currentCheckDate;
      const prevEntry = entries.find(e => e.date === dStr);
      if (!prevEntry) break;
      const prevReqs = TASKS.filter(t => isTaskRequired(t, dStr));
      const prevCompleted = prevReqs.filter(t => isTaskCompleted(t, prevEntry)).length;
      
      if (prevReqs.length > 0 && prevCompleted === prevReqs.length) {
        runningStreak++;
        currentCheckDate = parseAndSubtract(dStr, 1);
      } else {
        break;
      }
    }
    totalPoints += calculatePoints(entry, entries, runningStreak);
  });

  // Calculate current streak
  let checkDate = addDays(new Date(), -1);
  while (true) {
    const dStr = format(checkDate, 'yyyy-MM-dd');
    const entry = entries.find(e => e.date === dStr);
    if (!entry) break;
    
    const reqs = TASKS.filter(t => isTaskRequired(t, checkDate));
    const completedCount = reqs.filter(t => isTaskCompleted(t, entry)).length;
    
    if (reqs.length > 0 && completedCount === reqs.length) {
      streak++;
      checkDate = addDays(checkDate, -1);
    } else {
      break;
    }
  }
  
  // Check if today is perfect too
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todayEntry = entries.find(e => e.date === todayStr);
  if (todayEntry) {
    const reqs = TASKS.filter(t => isTaskRequired(t, new Date()));
    const completedCount = reqs.filter(t => isTaskCompleted(t, todayEntry)).length;
    if (reqs.length > 0 && completedCount === reqs.length) {
      streak++;
    }
  }

  const userRank = getRank(totalPoints);

  return (
    <div className="space-y-6">
      <header className="brutalist-border p-6 bg-surface brutalist-shadow relative overflow-hidden">
        {/* Decorative background lines */}
        <div className="absolute top-0 right-0 w-32 h-32 border-l-2 border-b-2 border-border opacity-20 -mr-10 -mt-10 transform rotate-45 pointer-events-none"></div>
        
        <div className="flex gap-4 items-start relative z-10">
          {/* Brutalist Avatar block */}
          <div className="w-16 h-16 bg-green-neon text-bg flex items-center justify-center font-display text-4xl border-2 border-border flex-shrink-0 mt-1">
            {displayName ? displayName.charAt(0).toUpperCase() : 'O'}
          </div>
          
          <div className="w-full">
            {!editingName ? (
              <div className="flex items-center gap-4 mb-1">
                <h1 className="text-2xl font-display uppercase tracking-wider truncate">
                  {profile?.displayName || 'Operative'}
                </h1>
                <button onClick={() => setEditingName(true)} className="text-xs text-green-neon uppercase hover:underline flex-shrink-0 border border-green-neon px-2 py-0.5">Edit</button>
              </div>
            ) : (
              <div className="flex gap-2 mb-2 w-full">
                <input 
                  type="text" 
                  className="flex-1 bg-bg border-2 border-border p-2 text-text focus:outline-none focus:border-green-neon transition-colors font-display w-full"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  autoFocus
                />
                <button onClick={saveName} className="bg-green-neon text-bg px-3 uppercase font-bold text-xs flex-shrink-0 border-2 border-border">Save</button>
                <button onClick={() => setEditingName(false)} className="bg-border text-text px-3 uppercase font-bold text-xs hover:bg-opacity-80 flex-shrink-0">Cancel</button>
              </div>
            )}
            
            <div className="text-xs font-bold flex items-center gap-3 mt-2">
              <div className="flex items-center gap-1 text-gray-400">
                <span className="inline-block w-2 h-2 bg-green-neon rounded-sm animate-pulse"></span>
                <span>STATUS: ONLINE</span>
              </div>
              <span className="text-gray-600">|</span>
              <span className={clsx("uppercase tracking-widest", userRank.colorClass)}>
                RANK: {userRank.name}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="brutalist-border p-4 bg-bg relative">
        {/* Terminal prompt styling */}
        <div className="flex justify-between items-center mb-4 border-b-2 border-border pb-2">
          <h2 className="text-sm font-bold uppercase tracking-widest text-green-neon flex items-center gap-2">
            <span className="text-text">&gt;</span> CURRENT DIRECTIVE
          </h2>
          {!editingGoal ? (
            <button onClick={() => setEditingGoal(true)} className="text-xs text-gray-400 hover:text-green-neon uppercase transition-colors">Edit</button>
          ) : (
            <button onClick={saveGoal} className="text-xs text-bg bg-green-neon px-2 py-1 uppercase font-bold">Save</button>
          )}
        </div>
        
        {!editingGoal ? (
          <div className="text-lg font-display text-text pl-4 border-l-2 border-gray-800 py-1">
            {profile?.skillGoal || 'NO DIRECTIVE ASSIGNED.'}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-green-neon animate-pulse">_</span>
            <input 
              type="text" 
              className="w-full bg-surface border-2 border-border p-2 text-text focus:outline-none focus:border-green-neon transition-colors font-display"
              value={skillGoal}
              onChange={(e) => setSkillGoal(e.target.value)}
              autoFocus
            />
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <StatCard label="Total Points" value={totalPoints.toString()} highlight />
        <StatCard label="Perfect Days" value={perfectDays.toString()} />
        <StatCard label="Current Streak" value={streak.toString()} />
        <StatCard label="Total Days Logged" value={entries.length.toString()} />
      </div>

      <Heatmap entries={entries} />

      <div className="space-y-4 mt-6">
        <button 
          onClick={handlePasswordReset}
          className="w-full brutalist-border p-4 bg-bg text-text font-display uppercase tracking-wider hover:border-green-neon hover:text-green-neon transition-colors"
        >
          Reset Password
        </button>

        <button 
          onClick={handleSignOut}
          className="w-full brutalist-border p-4 bg-surface text-magenta-neon font-display uppercase tracking-wider hover:bg-magenta-neon hover:text-bg transition-colors"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}

function parseAndSubtract(dateStr: string, days: number) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
}
