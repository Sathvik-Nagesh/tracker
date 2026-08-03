export type TaskFrequency = 'daily' | 'weekdays' | 'weekends';
export type TaskType = 'boolean' | 'metric';

export interface TaskDef {
  id: string;
  label: string;
  description: string;
  points: number;
  type: TaskType;
  frequency: TaskFrequency;
  
  // Only for metric types
  target?: number;
  unit?: string;
}

export const TASKS: TaskDef[] = [
  { 
    id: 'steps', 
    label: '10K Steps', 
    description: 'Hit 10,000 steps minimum',
    points: 2,
    type: 'boolean',
    frequency: 'daily'
  },
  { 
    id: 'workout', 
    label: 'Daily Workout', 
    description: 'Any intentional exercise > 30m',
    points: 3,
    type: 'boolean',
    frequency: 'weekdays' // Example of a flexible frequency
  },
  { 
    id: 'water', 
    label: 'Hydration', 
    description: 'Drink water',
    points: 1,
    type: 'metric',
    target: 8,
    unit: 'glasses',
    frequency: 'daily'
  },
  { 
    id: 'meals', 
    label: 'Clean Eating', 
    description: 'No processed junk food',
    points: 3,
    type: 'boolean',
    frequency: 'daily'
  },
  { 
    id: 'conversations', 
    label: 'Meaningful Convo', 
    description: 'Connect with a friend/stranger',
    points: 2,
    type: 'boolean',
    frequency: 'daily'
  },
  { 
    id: 'skill', 
    label: 'Skill Practice', 
    description: 'Work towards your selected goal',
    points: 4,
    type: 'boolean',
    frequency: 'daily'
  },
  { 
    id: 'meditation', 
    label: 'Meditation', 
    description: '10 minutes of mindfulness',
    points: 2,
    type: 'boolean',
    frequency: 'daily'
  }
];
