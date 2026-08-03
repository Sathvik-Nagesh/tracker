import clsx from 'clsx';
import type { TaskDef } from '../config/tasks';

interface TaskCardProps {
  task: TaskDef;
  value: any;
  onUpdate: (id: string, value: any) => void;
}

export function TaskCard({ task, value, onUpdate }: TaskCardProps) {
  const isCompleted = task.type === 'boolean' ? !!value : (Number(value) || 0) >= (task.target || 0);

  if (task.type === 'metric') {
    const currentVal = Number(value) || 0;
    return (
      <div
        className={clsx(
          "w-full flex flex-col p-4 brutalist-border transition-all duration-100 ease-in-out",
          isCompleted 
            ? "bg-green-neon text-bg brutalist-shadow" 
            : "bg-surface text-text brutalist-shadow-magenta"
        )}
        style={{
          boxShadow: isCompleted ? '6px 6px 0 var(--neon-green)' : '6px 6px 0 var(--neon-magenta)',
          borderColor: 'var(--border)'
        }}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex flex-col">
            <span className="font-display text-lg tracking-wide">{task.label}</span>
            <span className={clsx("text-xs font-bold uppercase", isCompleted ? "text-bg" : "text-gray-400")}>
              Target: {task.target} {task.unit}
            </span>
          </div>
          <div className="mono-digits font-bold">
            +{task.points}
          </div>
        </div>
        
        <div className="flex items-center justify-between gap-4 mt-2">
          <button 
            onClick={() => onUpdate(task.id, Math.max(0, currentVal - 1))}
            className={clsx("px-4 py-2 brutalist-border font-bold text-xl", isCompleted ? "bg-bg text-green-neon border-bg" : "bg-bg text-text")}
          >-</button>
          
          <div className="font-display text-2xl mono-digits">{currentVal}</div>
          
          <button 
            onClick={() => onUpdate(task.id, currentVal + 1)}
            className={clsx("px-4 py-2 brutalist-border font-bold text-xl", isCompleted ? "bg-bg text-green-neon border-bg" : "bg-bg text-text")}
          >+</button>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => onUpdate(task.id, !isCompleted)}
      className={clsx(
        "w-full h-full min-h-[100px] flex flex-col items-center justify-center gap-2 p-3 brutalist-border transition-all duration-100 ease-in-out transform active:scale-95",
        isCompleted 
          ? "bg-green-neon text-bg brutalist-shadow" 
          : "bg-surface text-text brutalist-shadow-magenta"
      )}
      style={{
        boxShadow: isCompleted ? '4px 4px 0 var(--neon-green)' : '4px 4px 0 var(--neon-magenta)',
        borderColor: 'var(--border)'
      }}
    >
      <div className="font-display text-sm text-center leading-tight uppercase">{task.label}</div>
      <div className="mono-digits font-bold text-xs bg-bg text-text px-2 py-1 brutalist-border mt-1">
        +{task.points}
      </div>
    </button>
  );
}
