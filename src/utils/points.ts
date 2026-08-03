import { TASKS, type TaskDef } from '../config/tasks';
import { isSameWeek, parseISO, isWeekend } from 'date-fns';

export type DailyEntry = Record<string, any> & { date: string, notes?: string };

export function isTaskRequired(task: TaskDef, date: string | Date): boolean {
  if (task.frequency === 'daily') return true;
  const d = typeof date === 'string' ? parseISO(date) : date;
  if (task.frequency === 'weekdays') return !isWeekend(d);
  if (task.frequency === 'weekends') return isWeekend(d);
  return true;
}

export function isTaskCompleted(task: TaskDef, entry: DailyEntry | undefined): boolean {
  if (!entry) return false;
  const val = entry[task.id];
  if (task.type === 'boolean') {
    return !!val;
  }
  if (task.type === 'metric') {
    return (Number(val) || 0) >= (task.target || 0);
  }
  return false;
}

export function calculatePoints(
  todayEntry: DailyEntry,
  allEntries: DailyEntry[], // Assumes entries are sorted by date
  currentStreak: number,
  customTasks: TaskDef[] = []
): number {
  let points = 0;
  const allTasks = [...TASKS, ...customTasks];

  // 1. Base Points
  let completedCount = 0;
  const requiredTasks = allTasks.filter(t => isTaskRequired(t, todayEntry.date));
  
  allTasks.forEach(task => {
    if (isTaskCompleted(task, todayEntry)) {
      points += task.points;
      if (requiredTasks.find(t => t.id === task.id)) {
        completedCount++;
      }
    }
  });

  // 2. Perfect Day Bonus
  const isPerfect = completedCount === requiredTasks.length && requiredTasks.length > 0;
  if (isPerfect) {
    points += 15;
  }

  // 3. Streak Bonus (applied to today if it's a perfect day)
  if (isPerfect && currentStreak > 3) {
    points += (currentStreak - 3) * 5;
  }

  // We need to calculate weekly bonuses. 
  const todayDate = parseISO(todayEntry.date);
  const thisWeekEntries = allEntries.filter(entry => 
    isSameWeek(parseISO(entry.date), todayDate, { weekStartsOn: 1 }) // Assuming Monday start
  );

  // 4. Weekly Workout Bonus (+20 if 5/5+)
  const workoutTask = allTasks.find(t => t.id === 'workout');
  if (workoutTask) {
    const workoutsThisWeek = thisWeekEntries
      .filter(e => e.date <= todayEntry.date && isTaskCompleted(workoutTask, e)).length;
    if (workoutsThisWeek === 5 && isTaskCompleted(workoutTask, todayEntry)) {
      points += 20; // Awarded on the exactly 5th workout of the week
    }
  }

  // 5. Weekly Conversation Bonus
  const convoTask = allTasks.find(t => t.id === 'conversations');
  if (convoTask) {
    const convosThisWeek = thisWeekEntries
      .filter(e => e.date <= todayEntry.date && isTaskCompleted(convoTask, e)).length;
    if (convosThisWeek === 3 && isTaskCompleted(convoTask, todayEntry)) {
      points += 10; // Awarded on exactly 3rd convo
    }
    if (convosThisWeek === 7 && isTaskCompleted(convoTask, todayEntry)) {
      points += 15; // Awarded on the 7th convo
    }
  }

  return points;
}
