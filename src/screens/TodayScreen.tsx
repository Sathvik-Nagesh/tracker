import { useState } from 'react';
import { format, addDays, isAfter } from 'date-fns';
import { TASKS } from '../config/tasks';
import { TaskCard } from '../components/TaskCard';
import { useAuth } from '../contexts/AuthContext';
import { useEntries } from '../hooks/useEntries';
import { calculatePoints, isTaskRequired, isTaskCompleted } from '../utils/points';
import { playClick, playSuccess } from '../utils/audio';
import clsx from 'clsx';

export function TodayScreen() {
  const { user, profile } = useAuth();
  const { entries, loading, updateEntry } = useEntries(user?.uid);
  
  const customTasks = profile?.customTasks || [];
  const allTasks = [...TASKS, ...customTasks];
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showFlash, setShowFlash] = useState(false);
  const [editingNotes, setEditingNotes] = useState(false);
  
  const canGoForward = !isAfter(addDays(currentDate, 1), new Date());
  
  const handlePrevDay = () => setCurrentDate(prev => addDays(prev, -1));
  const handleNextDay = () => {
    if (canGoForward) setCurrentDate(prev => addDays(prev, 1));
  };

  const dateStr = format(currentDate, 'yyyy-MM-dd');
  
  const todayEntry = entries.find(e => e.date === dateStr) || { date: dateStr } as any;
  const [notesDraft, setNotesDraft] = useState(todayEntry.notes || '');

  const requiredTasks = allTasks.filter(t => isTaskRequired(t, currentDate));
  
  const calculateStreak = () => {
    let streak = 0;
    let checkDate = addDays(new Date(), -1);
    
    while (true) {
      const dStr = format(checkDate, 'yyyy-MM-dd');
      const entry = entries.find(e => e.date === dStr);
      if (!entry) break;
      
      const reqs = allTasks.filter(t => isTaskRequired(t, checkDate));
      const completedCount = reqs.filter(t => isTaskCompleted(t, entry)).length;
      
      if (completedCount === reqs.length && reqs.length > 0) {
        streak++;
        checkDate = addDays(checkDate, -1);
      } else {
        break;
      }
    }
    return streak;
  };

  const streak = calculateStreak();
  const pointsToday = calculatePoints(todayEntry, entries, streak, customTasks);

  const handleUpdate = (taskId: string, value: any) => {
    playClick();
    
    const tempEntry = { ...todayEntry, [taskId]: value };
    const task = allTasks.find(t => t.id === taskId)!;
    
    if (isTaskCompleted(task, tempEntry)) {
      const otherReqsCompleted = requiredTasks
        .filter(t => t.id !== taskId)
        .every(t => isTaskCompleted(t, tempEntry));
        
      if (otherReqsCompleted) {
        playSuccess();
        setShowFlash(true);
        setTimeout(() => setShowFlash(false), 500);
      }
    }
    
    updateEntry(dateStr, { [taskId]: value });
  };

  const handleSaveNotes = () => {
    updateEntry(dateStr, { notes: notesDraft });
    setEditingNotes(false);
  };

  if (loading) {
    return <div className="p-4 text-center mono-digits">LOADING DATA...</div>;
  }

  const isPerfect = requiredTasks.length > 0 && requiredTasks.every(t => isTaskCompleted(t, todayEntry));

  const maxPoints = requiredTasks.reduce((acc, t) => acc + t.points, 0) + (requiredTasks.length > 0 ? 15 : 0);
  const booleanTasks = requiredTasks.filter(t => t.type === 'boolean');
  const metricTasks = requiredTasks.filter(t => t.type === 'metric');

  return (
    <div className="space-y-6 relative">
      <div 
        className={clsx(
          "fixed inset-0 bg-green-neon pointer-events-none transition-opacity duration-500 z-50 mix-blend-screen",
          showFlash ? "opacity-30" : "opacity-0"
        )}
      />

      <header className="flex items-center justify-between brutalist-border p-4 bg-surface brutalist-shadow">
        <button onClick={handlePrevDay} className="px-4 py-2 bg-bg brutalist-border hover:text-green-neon transition-colors font-bold">&lt;</button>
        <div className="text-center">
          <div className="text-xs uppercase text-gray-400 font-bold mb-1 tracking-widest">
            {format(currentDate, 'EEEE')}
          </div>
          <h1 className="text-2xl font-display flex items-center gap-2 justify-center uppercase">
            {format(currentDate, 'MMM dd, yyyy')}
          </h1>
        </div>
        <button 
          onClick={handleNextDay} 
          disabled={!canGoForward}
          className={`px-4 py-2 font-bold brutalist-border transition-colors ${!canGoForward ? 'opacity-30 cursor-not-allowed bg-bg' : 'bg-bg hover:text-green-neon'}`}
        >&gt;</button>
      </header>

      <div className="flex justify-between items-center p-4 bg-surface brutalist-border mb-6">
        <div className="flex flex-col gap-1">
          <div className="text-sm font-bold uppercase tracking-widest text-gray-400">Daily Progress</div>
          <div className="text-xs text-gray-500">Reach max points to secure streak.</div>
        </div>
        <CircularProgress points={pointsToday} total={maxPoints} />
      </div>

      <div className="space-y-4">
        {booleanTasks.length > 0 && (
          <div className="grid grid-cols-2 gap-3">
            {booleanTasks.map(task => (
              <TaskCard key={task.id} task={task} value={todayEntry[task.id]} onUpdate={handleUpdate} />
            ))}
          </div>
        )}
        
        {metricTasks.length > 0 && (
          <div className="space-y-3">
            {metricTasks.map(task => (
              <TaskCard key={task.id} task={task} value={todayEntry[task.id]} onUpdate={handleUpdate} />
            ))}
          </div>
        )}
        {requiredTasks.length === 0 && (
          <div className="text-center text-gray-400 p-8 brutalist-border border-dashed">
            NO REQUIRED TASKS TODAY. REST UP.
          </div>
        )}
      </div>
      
      {isPerfect && (
        <div className="bg-amber text-bg p-4 brutalist-border font-display text-center uppercase text-xl animate-in slide-in-from-bottom-5 duration-300 shadow-[0_0_20px_rgba(255,191,0,0.5)]">
          Perfect Day Achieved! +15 Pts
        </div>
      )}

      {/* Daily Notes Section */}
      <div className="brutalist-border p-4 bg-surface mt-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400">Daily Log</h2>
          {!editingNotes ? (
            <button onClick={() => { setEditingNotes(true); setNotesDraft(todayEntry.notes || ''); }} className="text-xs text-green-neon uppercase hover:underline">Edit</button>
          ) : (
            <button onClick={handleSaveNotes} className="text-xs text-bg bg-green-neon px-2 py-1 uppercase font-bold">Save</button>
          )}
        </div>
        
        {!editingNotes ? (
          <div className="text-sm font-display text-text whitespace-pre-wrap leading-relaxed opacity-80 pl-2 border-l-2 border-border min-h-[40px]">
            {todayEntry.notes || 'No notes for today.'}
          </div>
        ) : (
          <textarea
            className="w-full bg-bg border-2 border-border p-3 text-text focus:outline-none focus:border-green-neon transition-colors font-display text-sm resize-y min-h-[100px]"
            value={notesDraft}
            onChange={(e) => setNotesDraft(e.target.value)}
            placeholder="Log your thoughts, excuses, or victories..."
            autoFocus
          />
        )}
      </div>
    </div>
  );
}

function CircularProgress({ points, total }: { points: number, total: number }) {
  const percentage = Math.min(100, Math.max(0, (points / (total || 1)) * 100));
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex items-center justify-center relative w-20 h-20">
      <svg className="transform -rotate-90 w-full h-full">
        <circle cx="40" cy="40" r={radius} stroke="var(--bg)" strokeWidth="6" fill="transparent" />
        <circle 
          cx="40" 
          cy="40" 
          r={radius} 
          stroke="var(--neon-green)" 
          strokeWidth="6" 
          fill="transparent" 
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center mt-1">
        <div className="font-display text-xl text-amber leading-none">{points}</div>
      </div>
    </div>
  );
}
