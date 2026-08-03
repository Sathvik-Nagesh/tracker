import { useState } from 'react';
import { format, addMonths, subMonths, getDaysInMonth, startOfMonth, addDays } from 'date-fns';
import clsx from 'clsx';
import { TASKS } from '../config/tasks';
import { isTaskCompleted, isTaskRequired, type DailyEntry } from '../utils/points';

interface HeatmapProps {
  entries: DailyEntry[];
}

export function Heatmap({ entries }: HeatmapProps) {
  const [currentMonth, setCurrentMonth] = useState(startOfMonth(new Date()));
  
  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  
  const daysInMonth = getDaysInMonth(currentMonth);
  
  const days = Array.from({ length: daysInMonth }).map((_, i) => {
    const date = addDays(currentMonth, i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const entry = entries.find(e => e.date === dateStr);
    
    let completionLevel = 0; // 0: none, 1: partial, 2: perfect
    
    const requiredTasks = TASKS.filter(t => isTaskRequired(t, dateStr));
    
    if (entry && requiredTasks.length > 0) {
      const completedTasks = requiredTasks.filter(t => isTaskCompleted(t, entry)).length;
      if (completedTasks === requiredTasks.length) {
        completionLevel = 2;
      } else if (completedTasks > 0) {
        completionLevel = 1;
      }
    }
    
    return {
      date: dateStr,
      dayNumber: i + 1,
      completionLevel
    };
  });

  return (
    <div className="brutalist-border p-4 bg-surface mt-6">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400">Consistency</h2>
        
        <div className="flex items-center gap-2">
          <button onClick={handlePrevMonth} className="px-2 bg-bg border border-border hover:border-green-neon text-xs">&lt;</button>
          <span className="text-xs font-bold tracking-widest uppercase w-20 text-center text-green-neon">
            {format(currentMonth, 'MMM yyyy')}
          </span>
          <button onClick={handleNextMonth} className="px-2 bg-bg border border-border hover:border-green-neon text-xs">&gt;</button>
        </div>
      </div>
      
      <div className="flex flex-wrap gap-2 justify-center">
        {days.map(day => (
          <div
            key={day.date}
            className={clsx(
              "w-6 h-6 brutalist-border flex items-center justify-center text-[10px] mono-digits font-bold transition-colors",
              day.completionLevel === 0 ? "bg-bg text-gray-600 border-gray-800" :
              day.completionLevel === 1 ? "bg-[#1f4a22] text-green-500 border-green-800" :
              "bg-green-neon text-bg border-green-neon"
            )}
            title={day.date}
          >
            {day.dayNumber}
          </div>
        ))}
      </div>
    </div>
  );
}
