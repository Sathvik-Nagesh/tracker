import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { StatCard } from '../components/StatCard';
import { auth, db } from '../firebase';
import { signOut, sendPasswordResetEmail } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { useToast } from '../contexts/ToastContext';
import { useEntries } from '../hooks/useEntries';
import { Heatmap } from '../components/Heatmap';
import { getRank } from '../utils/ranks';
import { calculatePoints, isTaskRequired, isTaskCompleted } from '../utils/points';
import { addDays, format } from 'date-fns';
import { TASKS } from '../config/tasks';
import { BADGES } from '../config/badges';
import { AnalyticsChart } from '../components/AnalyticsChart';
import { useTheme, type Theme } from '../contexts/ThemeContext';
import clsx from 'clsx';

export function ProfileScreen() {
  const { user, profile, refreshProfile } = useAuth();
  const { entries } = useEntries(user?.uid);
  const { addToast } = useToast();
  const { theme, setTheme } = useTheme();
  
  const [editingGoal, setEditingGoal] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'records' | 'config'>('overview');
  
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
      await setDoc(doc(db, 'users', user.uid), { skillGoal }, { merge: true });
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
      await setDoc(doc(db, 'users', user.uid), { displayName }, { merge: true });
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

  const stats = {
    totalPoints,
    streak,
    perfectDays,
    totalDaysLogged: entries.length
  };
  const unlockedBadges = BADGES.filter(b => b.isUnlocked(stats));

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
              <div className="flex items-center gap-4 mb-1 min-w-0 w-full">
                <h1 className="text-2xl font-display uppercase tracking-wider truncate flex-1">
                  {profile?.displayName || 'User'}
                </h1>
                <button onClick={() => setEditingName(true)} className="text-xs text-green-neon uppercase hover:underline flex-shrink-0 border border-green-neon px-2 py-0.5 ml-auto">Edit</button>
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
                <span>ACTIVE</span>
              </div>
              <span className="text-gray-600">|</span>
              <span className={clsx("uppercase tracking-widest", userRank.colorClass)}>
                RANK: {userRank.name}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex border-b-2 border-border mb-6">
        <button 
          onClick={() => setActiveTab('overview')} 
          className={clsx("flex-1 p-3 text-sm font-bold uppercase tracking-widest transition-colors border-r-2 border-border", activeTab === 'overview' ? "bg-green-neon text-bg" : "bg-surface text-gray-500 hover:bg-bg")}
        >Overview</button>
        <button 
          onClick={() => setActiveTab('records')} 
          className={clsx("flex-1 p-3 text-sm font-bold uppercase tracking-widest transition-colors border-r-2 border-border", activeTab === 'records' ? "bg-green-neon text-bg" : "bg-surface text-gray-500 hover:bg-bg")}
        >Records</button>
        <button 
          onClick={() => setActiveTab('config')} 
          className={clsx("flex-1 p-3 text-sm font-bold uppercase tracking-widest transition-colors", activeTab === 'config' ? "bg-green-neon text-bg" : "bg-surface text-gray-500 hover:bg-bg")}
        >Config</button>
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="brutalist-border p-4 bg-bg relative">
            <div className="flex justify-between items-center mb-4 border-b-2 border-border pb-2">
              <h2 className="text-sm font-bold uppercase tracking-widest text-green-neon flex items-center gap-2">
                <span className="text-text">&gt;</span> CURRENT GOAL
              </h2>
              {!editingGoal ? (
                <button onClick={() => setEditingGoal(true)} className="text-xs text-gray-400 hover:text-green-neon uppercase transition-colors">Edit</button>
              ) : (
                <button onClick={saveGoal} className="text-xs text-bg bg-green-neon px-2 py-1 uppercase font-bold">Save</button>
              )}
            </div>
            
            {!editingGoal ? (
              <div className="text-lg font-display text-text pl-4 border-l-2 border-gray-800 py-1">
                {profile?.skillGoal || 'NO GOAL ASSIGNED.'}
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

          <AnalyticsChart entries={entries} customTasks={profile?.customTasks || []} />
        </div>
      )}

      {activeTab === 'records' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <Heatmap entries={entries} />

          <div className="brutalist-border p-4 bg-surface mt-6">
            <h2 className="text-sm font-bold uppercase tracking-widest text-green-neon mb-4">Achievements</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {BADGES.map(b => {
                const unlocked = unlockedBadges.includes(b);
                return (
                  <div key={b.id} className={clsx("p-3 border-2 flex flex-col items-center text-center gap-2 transition-all", unlocked ? "border-green-neon bg-bg text-text" : "border-border opacity-50 grayscale bg-bg")}>
                    <div className="text-3xl">{b.icon}</div>
                    <div className="font-display text-sm uppercase">{b.name}</div>
                    <div className="text-[10px] text-gray-400 leading-tight">{b.description}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'config' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <CustomTasksSection profile={profile} user={user} refreshProfile={refreshProfile} addToast={addToast} />

          <div className="brutalist-border p-4 bg-surface mt-6">
            <h2 className="text-sm font-bold uppercase tracking-widest text-green-neon mb-4">Terminal Theme</h2>
            <div className="grid grid-cols-2 gap-3">
              {(['green', 'amber', 'cyan', 'magenta'] as Theme[]).map(t => (
                <button 
                  key={t}
                  onClick={() => setTheme(t)}
                  className={clsx(
                    "p-3 border-2 uppercase font-display text-sm transition-all",
                    theme === t ? "border-green-neon bg-bg text-green-neon" : "border-border bg-bg text-gray-500 hover:border-gray-500"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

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
      )}
    </div>
  );
}

function parseAndSubtract(dateStr: string, days: number) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
}

function CustomTasksSection({ profile, user, refreshProfile, addToast }: any) {
  const [newLabel, setNewLabel] = useState('');
  const [newPoints, setNewPoints] = useState(1);
  const [loading, setLoading] = useState(false);

  const customTasks = profile?.customTasks || [];

  const handleAdd = async () => {
    if (!newLabel.trim()) return;
    setLoading(true);
    const newTask = {
      id: 'custom_' + Date.now(),
      label: newLabel,
      description: 'Custom Task',
      points: newPoints,
      type: 'boolean',
      frequency: 'daily'
    };
    
    try {
      await setDoc(doc(db, 'users', user.uid), { 
        customTasks: [...customTasks, newTask] 
      }, { merge: true });
      await refreshProfile();
      setNewLabel('');
      setNewPoints(1);
      addToast('Custom task added', 'success');
    } catch (err: any) {
      addToast(err.message, 'error');
    }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    setLoading(true);
    try {
      const updated = customTasks.filter((t: any) => t.id !== id);
      await setDoc(doc(db, 'users', user.uid), { 
        customTasks: updated 
      }, { merge: true });
      await refreshProfile();
      addToast('Task deleted', 'success');
    } catch (err: any) {
      addToast(err.message, 'error');
    }
    setLoading(false);
  };

  return (
    <div className="brutalist-border p-4 bg-surface mt-6">
      <h2 className="text-sm font-bold uppercase tracking-widest text-green-neon mb-4">Personal Tasks</h2>
      <div className="space-y-3 mb-4">
        {customTasks.map((t: any) => (
          <div key={t.id} className="flex justify-between items-center p-3 border-2 border-border bg-bg">
            <div>
              <div className="font-display uppercase text-sm">{t.label}</div>
              <div className="text-xs text-amber font-bold">{t.points} PTS</div>
            </div>
            <button disabled={loading} onClick={() => handleDelete(t.id)} className="text-red-500 hover:text-red-400 font-bold px-2">X</button>
          </div>
        ))}
        {customTasks.length === 0 && <div className="text-xs text-gray-400">No custom tasks defined.</div>}
      </div>
      <div className="flex gap-2">
        <input 
          type="text" 
          placeholder="TASK NAME" 
          value={newLabel} 
          onChange={e => setNewLabel(e.target.value)}
          className="flex-1 bg-bg border-2 border-border p-2 text-sm text-text focus:border-green-neon outline-none uppercase font-display"
        />
        <input 
          type="number" 
          min="1" 
          max="5"
          value={newPoints}
          onChange={e => setNewPoints(Number(e.target.value))}
          className="w-16 bg-bg border-2 border-border p-2 text-sm text-center text-text focus:border-green-neon outline-none"
        />
        <button disabled={loading} onClick={handleAdd} className="bg-green-neon text-bg px-4 font-bold uppercase">+</button>
      </div>
    </div>
  );
}
